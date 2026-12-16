import './env.js'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { uid, todayISO } from './util.js'
import {
  ENTITIES, init, getJwtSecret, listAll, listRecords, getRecord, insertRecord, updateRecord, deleteRecord,
  deletePatientCascade, getOdontogram, setTooth, getSettings, saveSettings, listStaff, findStaffByUsername,
  findStaffById, toPublicStaff, createStaff, updateStaff, setPasswordHash, deleteStaff, wipeData, seedData,
} from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1) // derrière Vercel / un proxy : vraie IP pour la limitation de débit
app.use(helmet({ contentSecurityPolicy: false }))
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
    credentials: false,
  })
)
app.use(express.json({ limit: '1mb' }))

/** Les routes async transmettent leurs erreurs au gestionnaire d'erreurs. */
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

// ---------------------------------------------------------------------------
// Permissions
// ---------------------------------------------------------------------------
const ASSISTANT_READ = new Set([
  'dentists', 'treatments', 'patients', 'appointments', 'payments', 'procedures', 'treatmentPlans',
  'invoices', 'smsMessages', 'tasks', 'documents', 'chat',
])
const ASSISTANT_WRITE = new Set([
  'patients', 'appointments', 'payments', 'procedures', 'treatmentPlans', 'invoices', 'smsMessages',
  'tasks', 'documents', 'chat', 'activityLog',
])
const ASSISTANT_NO_DELETE = new Set(['payments', 'invoices'])
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function can(user, entity, action) {
  if (user.role === 'admin') return true
  if (action === 'read') return ASSISTANT_READ.has(entity)
  if (action === 'delete') return ASSISTANT_WRITE.has(entity) && !ASSISTANT_NO_DELETE.has(entity)
  return ASSISTANT_WRITE.has(entity)
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
const requireAuth = ah(async (req, res, next) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Authentification requise.' })
  let payload
  try {
    payload = jwt.verify(token, getJwtSecret())
  } catch {
    return res.status(401).json({ error: 'Session expirée, reconnectez-vous.' })
  }
  const staff = await findStaffById(payload.sub)
  if (!staff) return res.status(401).json({ error: 'Compte introuvable.' })
  req.user = toPublicStaff(staff)
  next()
})
const requireAdmin = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Réservé à l’administrateur.' })

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Trop de tentatives. Réessayez dans quelques minutes.' },
})
const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Trop de demandes. Réessayez plus tard.' },
})

const api = express.Router()

// Initialise la base (tables, comptes, données de base) avant toute route
api.use(ah(async (_req, _res, next) => {
  await init()
  next()
}))

api.get('/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }))

api.post('/auth/login', loginLimiter, ah(async (req, res) => {
  const { username, password, role } = req.body || {}
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Identifiants requis.' })
  }
  const staff = await findStaffByUsername(username.trim())
  const hash = staff?.password_hash || '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali'
  const ok = bcrypt.compareSync(password, hash) && staff && (!role || staff.role === role)
  if (!ok) return res.status(401).json({ error: 'Identifiants incorrects.' })

  const token = jwt.sign({ sub: staff.id, role: staff.role }, getJwtSecret(), { expiresIn: '12h' })
  const user = toPublicStaff(staff)
  await insertRecord('activityLog', { id: uid('log'), date: new Date().toISOString(), actor: `${user.prenom} ${user.nom}`.trim(), action: 'Connexion' })
  res.json({ token, user })
}))

api.get('/auth/me', requireAuth, (req, res) => res.json({ user: req.user }))

api.post('/auth/change-password', requireAuth, ah(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {}
  if (typeof newPassword !== 'string' || newPassword.length < 4) {
    return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 4 caractères.' })
  }
  const staff = await findStaffById(req.user.id)
  if (!bcrypt.compareSync(String(currentPassword || ''), staff.password_hash)) {
    return res.status(401).json({ error: 'Mot de passe actuel incorrect.' })
  }
  await setPasswordHash(staff.id, bcrypt.hashSync(newPassword, 10))
  res.json({ ok: true })
}))

// ---------------------------------------------------------------------------
// Site public (sans compte)
// ---------------------------------------------------------------------------
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']

api.get('/public/state', ah(async (_req, res) => {
  const all = await listAll(['dentists', 'treatments', 'appointments'])
  res.json({
    dentists: all.dentists,
    treatments: all.treatments,
    clinicSettings: await getSettings(),
    appointments: all.appointments.map((a) => ({
      id: a.id, dentistId: a.dentistId, date: a.date, time: a.time, status: a.status, duration: a.duration,
    })),
  })
}))

const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max)

async function slotTaken({ dentistId, date, time, excludeId }) {
  return (await listRecords('appointments')).some(
    (a) => a.dentistId === dentistId && a.date === date && a.time === time && a.id !== excludeId && a.status !== 'Annulé'
  )
}

api.post('/public/appointments', bookingLimiter, ah(async (req, res) => {
  const b = req.body || {}
  const patientName = clean(b.patientName, 120)
  const telephone = clean(b.telephone, 30)
  const dentist = await getRecord('dentists', clean(b.dentistId, 64))
  const treatment = await getRecord('treatments', clean(b.treatmentId, 64))
  const date = clean(b.date, 10)
  const time = clean(b.time, 5)

  if (!patientName || !telephone) return res.status(400).json({ error: 'Nom et téléphone requis.' })
  if (!dentist || !treatment) return res.status(400).json({ error: 'Soin ou dentiste invalide.' })
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayISO()) return res.status(400).json({ error: 'Date invalide.' })
  if (!SLOTS.includes(time)) return res.status(400).json({ error: 'Horaire invalide.' })
  if (await slotTaken({ dentistId: dentist.id, date, time })) {
    return res.status(409).json({ error: 'Ce créneau vient d’être pris, choisissez-en un autre.' })
  }

  const record = {
    id: uid('apt'), patientId: null, patientName, telephone, email: clean(b.email, 120),
    dentistId: dentist.id, treatmentId: treatment.id, date, time,
    duration: treatment.duration || 30, price: treatment.price || 0,
    status: 'Demandé', source: 'online', notes: clean(b.notes, 1000),
  }
  await insertRecord('appointments', record)
  await insertRecord('activityLog', { id: uid('log'), date: new Date().toISOString(), actor: 'Site public', action: `Nouvelle demande de rendez-vous en ligne : ${patientName}` })
  res.status(201).json(record)
}))

// ---------------------------------------------------------------------------
// API authentifiée
// ---------------------------------------------------------------------------
api.use(requireAuth)

api.get('/state', ah(async (req, res) => {
  const readable = ENTITIES.filter((e) => can(req.user, e, 'read'))
  const out = await listAll(req.user.role === 'admin' ? ENTITIES : readable)
  if (req.user.role === 'admin') {
    out.activityLog = out.activityLog.slice(0, 500)
    out.staff = await listStaff()
  } else {
    delete out.activityLog
    out.staff = (await listStaff()).filter((s) => s.id === req.user.id)
  }
  out.odontogram = await getOdontogram()
  out.clinicSettings = await getSettings()
  res.json(out)
}))

function sanitizeBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const out = {}
  for (const [k, v] of Object.entries(body)) if (!BLOCKED_KEYS.has(k)) out[k] = v
  return out
}
const validId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id)

async function guardAppointment(record, excludeId) {
  if (record.status === 'Annulé' || !record.dentistId || !record.date || !record.time) return null
  return (await slotTaken({ dentistId: record.dentistId, date: record.date, time: record.time, excludeId }))
    ? 'Ce créneau est déjà réservé pour ce dentiste.'
    : null
}

// ---- Personnel (admin) : mots de passe hashés ----
api.post('/records/staff', requireAdmin, ah(async (req, res) => {
  const b = sanitizeBody(req.body)
  if (!b || !validId(b.id)) return res.status(400).json({ error: 'Données invalides.' })
  const username = clean(b.username, 40)
  const password = String(b.password || '')
  if (!username || password.length < 4) return res.status(400).json({ error: 'Identifiant et mot de passe (4 caractères min.) requis.' })
  if (await findStaffByUsername(username)) return res.status(409).json({ error: 'Ce nom d’utilisateur existe déjà.' })
  const role = b.role === 'admin' ? 'admin' : 'assistant'
  await createStaff({
    id: b.id, username, password_hash: bcrypt.hashSync(password, 10), role,
    nom: clean(b.nom, 60), prenom: clean(b.prenom, 60),
    permissions: role === 'assistant' && b.permissions ? JSON.stringify(b.permissions) : null,
  })
  res.status(201).json(toPublicStaff(await findStaffById(b.id)))
}))
api.patch('/records/staff/:id', requireAdmin, ah(async (req, res) => {
  const staff = await findStaffById(req.params.id)
  if (!staff) return res.status(404).json({ error: 'Compte introuvable.' })
  const b = sanitizeBody(req.body) || {}
  if (b.password) await setPasswordHash(staff.id, bcrypt.hashSync(String(b.password), 10))
  await updateStaff(staff.id, {
    nom: clean(b.nom ?? staff.nom, 60), prenom: clean(b.prenom ?? staff.prenom, 60),
    permissions: b.permissions ? JSON.stringify(b.permissions) : staff.permissions,
  })
  res.json(toPublicStaff(await findStaffById(staff.id)))
}))
api.delete('/records/staff/:id', requireAdmin, ah(async (req, res) => {
  if (req.params.id === 'staff_admin' || req.params.id === req.user.id) {
    return res.status(400).json({ error: 'Ce compte ne peut pas être supprimé.' })
  }
  await deleteStaff(req.params.id)
  res.json({ ok: true })
}))

// ---- Collections génériques ----
const entityGuard = (action) => (req, res, next) => {
  const { entity } = req.params
  if (!ENTITIES.includes(entity)) return res.status(404).json({ error: 'Collection inconnue.' })
  if (!can(req.user, entity, action)) return res.status(403).json({ error: 'Accès refusé.' })
  next()
}

api.get('/records/:entity', entityGuard('read'), ah(async (req, res) => res.json(await listRecords(req.params.entity))))

api.post('/records/:entity', entityGuard('write'), ah(async (req, res) => {
  const { entity } = req.params
  const record = sanitizeBody(req.body)
  if (!record) return res.status(400).json({ error: 'Corps invalide.' })
  if (!validId(record.id)) record.id = uid(entity.slice(0, 4))
  if (await getRecord(entity, record.id)) return res.status(409).json({ error: 'Identifiant déjà utilisé.' })
  if (entity === 'appointments') {
    const problem = await guardAppointment(record)
    if (problem) return res.status(409).json({ error: problem })
  }
  await insertRecord(entity, record)
  res.status(201).json(record)
}))

api.patch('/records/:entity/:id', entityGuard('write'), ah(async (req, res) => {
  const { entity, id } = req.params
  const current = await getRecord(entity, id)
  if (!current) return res.status(404).json({ error: 'Introuvable.' })
  const patch = sanitizeBody(req.body)
  if (!patch) return res.status(400).json({ error: 'Corps invalide.' })
  delete patch.id
  const next = { ...current, ...patch }
  if (entity === 'appointments') {
    const problem = await guardAppointment(next, id)
    if (problem) return res.status(409).json({ error: problem })
  }
  await updateRecord(entity, id, next)
  res.json(next)
}))

api.delete('/records/:entity/:id', entityGuard('delete'), ah(async (req, res) => {
  const ok = await deleteRecord(req.params.entity, req.params.id)
  if (!ok) return res.status(404).json({ error: 'Introuvable.' })
  res.json({ ok: true })
}))

// ---- Suppression d'un patient + toutes ses données liées (admin) ----
api.delete('/patients/:id', requireAdmin, ah(async (req, res) => {
  const { id } = req.params
  if (!(await getRecord('patients', id))) return res.status(404).json({ error: 'Patient introuvable.' })
  await deletePatientCascade(id)
  res.json({ ok: true })
}))

// ---- Odontogramme & paramètres ----
api.put('/odontogram/:patientId/:tooth', ah(async (req, res) => {
  if (!can(req.user, 'patients', 'write')) return res.status(403).json({ error: 'Accès refusé.' })
  const { patientId, tooth } = req.params
  if (!validId(patientId) || !/^[0-9]{1,3}$/.test(tooth)) return res.status(400).json({ error: 'Dent invalide.' })
  const data = sanitizeBody(req.body)
  if (!data) return res.status(400).json({ error: 'Corps invalide.' })
  await setTooth(patientId, tooth, data)
  res.json(data)
}))

api.put('/settings', requireAdmin, ah(async (req, res) => {
  const b = sanitizeBody(req.body)
  if (!b) return res.status(400).json({ error: 'Corps invalide.' })
  for (const k of ['doctorName', 'nom', 'adresse', 'telephone', 'email', 'horaires']) if (k in b) b[k] = clean(b[k], 160)
  const next = { ...(await getSettings()), ...b, devise: 'MAD' }
  await saveSettings(next)
  res.json(next)
}))

api.post('/admin/reset', requireAdmin, ah(async (_req, res) => {
  await wipeData()
  await seedData()
  res.json({ ok: true })
}))

api.use((_req, res) => res.status(404).json({ error: 'Route inconnue.' }))
app.use('/api', api)

// Hors Vercel : le serveur sert aussi le front compilé (npm run build à la racine)
const dist = path.resolve(__dirname, '..', '..', 'dist')
if (!process.env.VERCEL && fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.status === 400 ? 'Requête invalide.' : 'Erreur serveur.' })
})

export default app
