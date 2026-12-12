import './env.js'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import * as seed from './seed.js'

/**
 * Base de données : libSQL (compatible SQLite).
 *  - En ligne (Vercel, hébergement) : DATABASE_URL=libsql://xxx.turso.io + DATABASE_AUTH_TOKEN
 *  - En local / sur l'ordinateur du cabinet : fichier SQLite (par défaut ./data/smilecare.db)
 */
const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || ''
const isRemote = /^(libsql|https?|wss?):/i.test(url)

let db
async function connect() {
  if (db) return db
  if (isRemote) {
    const { createClient } = await import('@libsql/client/web')
    db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN })
  } else {
    const file = path.resolve(process.env.DB_PATH || './data/smilecare.db')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const { createClient } = await import('@libsql/client')
    db = createClient({ url: `file:${file}` })
  }
  return db
}

const run = async (sql, args = []) => (await connect()).execute({ sql, args })
const batch = async (stmts) => (await connect()).batch(stmts, 'write')
const one = async (sql, args) => (await run(sql, args)).rows[0] || null

/** Collections stockées dans la table générique `records`. */
export const ENTITIES = [
  'dentists', 'treatments', 'patients', 'appointments', 'payments', 'procedures', 'treatmentPlans',
  'invoices', 'quotes', 'expenses', 'products', 'suppliers', 'smsMessages', 'tasks', 'notes',
  'documents', 'prosthetics', 'imaging', 'prescriptions', 'careSheets', 'activityLog', 'chat',
]

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS records (
     seq INTEGER PRIMARY KEY AUTOINCREMENT, entity TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL,
     created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT, UNIQUE (entity, id))`,
  'CREATE INDEX IF NOT EXISTS idx_records_entity ON records (entity, seq DESC)',
  `CREATE TABLE IF NOT EXISTS odontogram (
     patient_id TEXT NOT NULL, tooth TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (patient_id, tooth))`,
  'CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
  `CREATE TABLE IF NOT EXISTS staff (
     id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL,
     role TEXT NOT NULL CHECK (role IN ('admin','assistant')), nom TEXT NOT NULL DEFAULT '',
     prenom TEXT NOT NULL DEFAULT '', permissions TEXT)`,
]

// ---------- secret JWT ----------
let jwtSecret = null
export const getJwtSecret = () => jwtSecret
async function loadJwtSecret() {
  if (process.env.JWT_SECRET) return (jwtSecret = process.env.JWT_SECRET)
  const row = await one('SELECT value FROM kv WHERE key = ?', ['jwt_secret'])
  if (row) return (jwtSecret = row.value)
  const secret = crypto.randomBytes(48).toString('hex')
  await run('INSERT OR IGNORE INTO kv (key, value) VALUES (?, ?)', ['jwt_secret', secret])
  jwtSecret = (await one('SELECT value FROM kv WHERE key = ?', ['jwt_secret'])).value
}

// ---------- enregistrements ----------
const parse = (r) => JSON.parse(r.data)

/** Toutes les collections demandées en UNE requête (important quand la base est distante). */
export async function listAll(entities) {
  const out = Object.fromEntries(entities.map((e) => [e, []]))
  const res = await run('SELECT entity, data FROM records ORDER BY seq DESC')
  for (const r of res.rows) if (out[r.entity]) out[r.entity].push(parse(r))
  return out
}
export const listRecords = async (entity) => (await run('SELECT data FROM records WHERE entity = ? ORDER BY seq DESC', [entity])).rows.map(parse)
export async function getRecord(entity, id) {
  const r = await one('SELECT data FROM records WHERE entity = ? AND id = ?', [entity, id])
  return r ? parse(r) : null
}
export const insertRecord = (entity, record) => run('INSERT INTO records (entity, id, data) VALUES (?, ?, ?)', [entity, record.id, JSON.stringify(record)])
export const updateRecord = (entity, id, record) =>
  run("UPDATE records SET data = ?, updated_at = datetime('now') WHERE entity = ? AND id = ?", [JSON.stringify(record), entity, id])
export const deleteRecord = async (entity, id) => (await run('DELETE FROM records WHERE entity = ? AND id = ?', [entity, id])).rowsAffected > 0

export async function deletePatientCascade(id) {
  const linked = (await run("SELECT entity, id FROM records WHERE entity NOT IN ('patients','activityLog') AND json_extract(data, '$.patientId') = ?", [id])).rows
  await batch([
    ...linked.map((r) => ({ sql: 'DELETE FROM records WHERE entity = ? AND id = ?', args: [r.entity, r.id] })),
    { sql: 'DELETE FROM odontogram WHERE patient_id = ?', args: [id] },
    { sql: "DELETE FROM records WHERE entity = 'patients' AND id = ?", args: [id] },
  ])
}

export async function getOdontogram() {
  const out = {}
  for (const r of (await run('SELECT patient_id, tooth, data FROM odontogram')).rows) {
    ;(out[r.patient_id] ||= {})[r.tooth] = JSON.parse(r.data)
  }
  return out
}
export const setTooth = (patientId, tooth, data) =>
  run('INSERT INTO odontogram (patient_id, tooth, data) VALUES (?, ?, ?) ON CONFLICT(patient_id, tooth) DO UPDATE SET data = excluded.data', [patientId, tooth, JSON.stringify(data)])

export async function getSettings() {
  const row = await one('SELECT value FROM kv WHERE key = ?', ['clinic_settings'])
  return { ...seed.seedClinicSettings, ...(row ? JSON.parse(row.value) : {}) }
}
export const saveSettings = (settings) =>
  run('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', ['clinic_settings', JSON.stringify(settings)])

// ---------- personnel ----------
export const toPublicStaff = (s) => ({
  id: s.id, role: s.role, username: s.username, nom: s.nom, prenom: s.prenom,
  ...(s.permissions ? { permissions: JSON.parse(s.permissions) } : {}),
})
export const listStaff = async () => (await run('SELECT * FROM staff ORDER BY rowid')).rows.map(toPublicStaff)
export const findStaffByUsername = (u) => one('SELECT * FROM staff WHERE username = ?', [u])
export const findStaffById = (id) => one('SELECT * FROM staff WHERE id = ?', [id])
export const createStaff = (s) =>
  run('INSERT INTO staff (id, username, password_hash, role, nom, prenom, permissions) VALUES (?,?,?,?,?,?,?)',
    [s.id, s.username, s.password_hash, s.role, s.nom, s.prenom, s.permissions || null])
export const updateStaff = (id, s) => run('UPDATE staff SET nom = ?, prenom = ?, permissions = ? WHERE id = ?', [s.nom, s.prenom, s.permissions || null, id])
export const setPasswordHash = (id, hash) => run('UPDATE staff SET password_hash = ? WHERE id = ?', [hash, id])
export const deleteStaff = (id) => run('DELETE FROM staff WHERE id = ?', [id])

// ---------- données de départ ----------
const BASE_MAP = { dentists: seed.seedDentists, treatments: seed.seedTreatments }
const DEMO_MAP = {
  patients: seed.seedPatients, appointments: seed.seedAppointments, payments: seed.seedPayments,
  procedures: seed.seedProcedures, treatmentPlans: seed.seedTreatmentPlans, invoices: seed.seedInvoices,
  quotes: seed.seedQuotes, expenses: seed.seedExpenses, products: seed.seedProducts, suppliers: seed.seedSuppliers,
  smsMessages: seed.seedSms, tasks: seed.seedTasks, notes: seed.seedNotes, documents: seed.seedDocuments,
  prosthetics: seed.seedProsthetics, imaging: seed.seedImaging, prescriptions: seed.seedPrescriptions,
  careSheets: seed.seedCareSheets, activityLog: seed.seedActivityLog, chat: seed.seedChat,
}
const ins = (entity, row) => ({ sql: 'INSERT INTO records (entity, id, data) VALUES (?, ?, ?)', args: [entity, row.id, JSON.stringify(row)] })

export async function seedData(demo = process.env.SEED_DEMO === 'true') {
  const stmts = []
  // insertion à l'envers : l'ordre d'affichage (seq DESC) reste celui du seed
  for (const [entity, rows] of Object.entries(BASE_MAP)) for (const row of [...rows].reverse()) stmts.push(ins(entity, row))
  if (demo) {
    for (const [entity, rows] of Object.entries(DEMO_MAP)) for (const row of [...rows].reverse()) stmts.push(ins(entity, row))
    for (const [pid, teeth] of Object.entries(seed.seedOdontogram))
      for (const [tooth, data] of Object.entries(teeth))
        stmts.push({ sql: 'INSERT OR REPLACE INTO odontogram (patient_id, tooth, data) VALUES (?, ?, ?)', args: [pid, tooth, JSON.stringify(data)] })
  }
  stmts.push({ sql: 'INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', args: ['clinic_settings', JSON.stringify(seed.seedClinicSettings)] })
  await batch(stmts)
}

export async function wipeData() {
  await batch([{ sql: 'DELETE FROM records' }, { sql: 'DELETE FROM odontogram' }, { sql: "DELETE FROM kv WHERE key = 'clinic_settings'" }])
}

/** Initialisation (une seule fois par instance) : tables, comptes de départ, données de base. */
let ready = null
export function init() {
  if (!ready) {
    ready = (async () => {
      await batch(SCHEMA.map((sql) => ({ sql })))
      await loadJwtSecret()
      if ((await one('SELECT COUNT(*) AS n FROM staff')).n === 0) {
        const stmts = seed.seedStaff.map((s) => {
          const pwd = s.role === 'admin' && process.env.ADMIN_PASSWORD ? process.env.ADMIN_PASSWORD : s.password
          return {
            sql: 'INSERT OR IGNORE INTO staff (id, username, password_hash, role, nom, prenom, permissions) VALUES (?,?,?,?,?,?,?)',
            args: [s.id, s.username, bcrypt.hashSync(pwd, 10), s.role, s.nom, s.prenom, s.permissions ? JSON.stringify(s.permissions) : null],
          }
        })
        await batch(stmts)
        console.log('✔ Comptes créés : admin et assistante (mot de passe initial : ADMIN_PASSWORD ou 1234).')
      }
      if ((await one('SELECT COUNT(*) AS n FROM records')).n === 0) {
        await seedData()
        console.log('✔ Base prête.')
      }
    })().catch((e) => {
      ready = null // permet de réessayer à la requête suivante
      throw e
    })
  }
  return ready
}
