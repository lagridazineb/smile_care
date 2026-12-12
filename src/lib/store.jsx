import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { uid, setDoctorName } from './format'
import * as seed from './seed'
import { request, getToken, setToken } from './api'

const STORAGE_KEY = 'smilecare_db_v1'

// VITE_DEMO_DATA=true charge des patients/rendez-vous fictifs pour une démonstration. Par défaut : cabinet vierge.
const DEMO = import.meta.env.VITE_DEMO_DATA === 'true'

function seedState() {
  return {
    dentists: seed.seedDentists,
    treatments: seed.seedTreatments,
    patients: DEMO ? seed.seedPatients : [],
    appointments: DEMO ? seed.seedAppointments : [],
    payments: DEMO ? seed.seedPayments : [],
    procedures: DEMO ? seed.seedProcedures : [],
    odontogram: DEMO ? seed.seedOdontogram : {},
    treatmentPlans: DEMO ? seed.seedTreatmentPlans : [],
    invoices: [],
    quotes: [],
    expenses: DEMO ? seed.seedExpenses : [],
    products: DEMO ? seed.seedProducts : [],
    suppliers: DEMO ? seed.seedSuppliers : [],
    smsMessages: [],
    tasks: DEMO ? seed.seedTasks : [],
    notes: [],
    documents: [],
    prosthetics: [],
    imaging: [],
    prescriptions: [],
    careSheets: [],
    activityLog: DEMO ? seed.seedActivityLog : [],
    staff: seed.seedStaff,
    chat: [],
    clinicSettings: seed.seedClinicSettings,
  }
}

/** Même forme que seedState() mais vide : sert de base quand le serveur ne renvoie qu'une partie des données. */
function emptyState() {
  const base = seedState()
  const out = {}
  for (const k of Object.keys(base)) out[k] = Array.isArray(base[k]) ? [] : {}
  out.clinicSettings = base.clinicSettings
  return out
}

const DOCTOR_ID = 'dent_1'

/** Le cabinet n'a qu'un seul docteur : on ramène aussi les anciennes données locales à ce docteur. */
function migrate(state) {
  const fix = (r) => (r.dentistId && r.dentistId !== DOCTOR_ID ? { ...r, dentistId: DOCTOR_ID } : r)
  return {
    ...state,
    clinicSettings: { ...seed.seedClinicSettings, ...(state.clinicSettings || {}) },
    dentists: seed.seedDentists,
    appointments: (state.appointments || []).map(fix),
    procedures: (state.procedures || []).map(fix),
  }
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return migrate({ ...seedState(), ...JSON.parse(raw) })
  } catch (e) {
    console.warn('Could not read local database, reseeding.', e)
  }
  return seedState()
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const record = { id: action.payload.id || uid(action.entity.slice(0, 4)), ...action.payload }
      return { ...state, [action.entity]: [record, ...(state[action.entity] || [])] }
    }
    case 'UPDATE': {
      return {
        ...state,
        [action.entity]: (state[action.entity] || []).map((r) =>
          r.id === action.id ? { ...r, ...action.payload } : r
        ),
      }
    }
    case 'DELETE': {
      return { ...state, [action.entity]: (state[action.entity] || []).filter((r) => r.id !== action.id) }
    }
    case 'DELETE_PATIENT': {
      // supprime le patient ET tout ce qui lui est rattaché (rendez-vous, paiements, actes, factures, odontogramme...)
      const next = { ...state, patients: state.patients.filter((p) => p.id !== action.id) }
      for (const [key, value] of Object.entries(state)) {
        if (Array.isArray(value) && key !== 'patients' && key !== 'activityLog') {
          next[key] = value.filter((r) => r.patientId !== action.id)
        }
      }
      const { [action.id]: _removed, ...chart } = state.odontogram || {}
      next.odontogram = chart
      return next
    }
    case 'SET_ODONTOGRAM_TOOTH': {
      const patientChart = { ...(state.odontogram[action.patientId] || {}) }
      patientChart[action.tooth] = action.data
      return { ...state, odontogram: { ...state.odontogram, [action.patientId]: patientChart } }
    }
    case 'UPDATE_SETTINGS': {
      return { ...state, clinicSettings: { ...state.clinicSettings, ...action.payload } }
    }
    case 'REPLACE': {
      return migrate({ ...emptyState(), ...action.state })
    }
    case 'RESET_DEMO': {
      localStorage.removeItem(STORAGE_KEY)
      return seedState()
    }
    default:
      return state
  }
}

const StoreContext = createContext(null)

/** Convertit une action du reducer en appel HTTP (le serveur est la source de vérité quand il est joignable). */
function remoteCall(action) {
  switch (action.type) {
    case 'ADD':
      return ['POST', `/records/${action.entity}`, action.payload]
    case 'UPDATE':
      return ['PATCH', `/records/${action.entity}/${action.id}`, action.payload]
    case 'DELETE':
      return ['DELETE', `/records/${action.entity}/${action.id}`]
    case 'DELETE_PATIENT':
      return ['DELETE', `/patients/${action.id}`]
    case 'SET_ODONTOGRAM_TOOTH':
      return ['PUT', `/odontogram/${action.patientId}/${action.tooth}`, action.data]
    case 'UPDATE_SETTINGS':
      return ['PUT', '/settings', action.payload]
    default:
      return null
  }
}

export function StoreProvider({ children }) {
  const [state, rawDispatch] = useReducer(reducer, undefined, loadInitialState)
  // 'checking' | 'online' | 'offline'
  const [backend, setBackend] = useState('checking')
  const onlineRef = useRef(false)

  // Le nom du docteur vient des réglages du cabinet (lu pendant le rendu pour que tous les écrans soient à jour)
  setDoctorName(state.clinicSettings?.doctorName)
  useEffect(() => {
    document.title = `${state.clinicSettings?.nom || 'SmileCare'} — Cabinet dentaire`
  }, [state.clinicSettings?.nom])

  const sync = useCallback(async () => {
    try {
      const data = await request(getToken() ? '/state' : '/public/state')
      rawDispatch({ type: 'REPLACE', state: data })
      onlineRef.current = true
      setBackend('online')
      return true
    } catch (e) {
      if (e.status === 401) {
        setToken(null)
        return sync()
      }
      onlineRef.current = false
      setBackend('offline')
      return false
    }
  }, [])

  useEffect(() => {
    sync()
  }, [sync])

  // dispatch "intelligent" : applique localement tout de suite, puis envoie au serveur.
  const dispatch = useCallback(
    (action) => {
      if (action.type === 'RESET_DEMO' && onlineRef.current) {
        request('/admin/reset', { method: 'POST' }).then(sync).catch(() => sync())
        return
      }
      // Les mots de passe ne restent jamais dans le navigateur quand le serveur les gère (il les hashe).
      if (action.type === 'ADD' && action.entity === 'staff' && onlineRef.current) {
        const { password, ...safe } = action.payload
        rawDispatch({ ...action, payload: safe })
      } else {
        rawDispatch(action)
      }
      const call = remoteCall(action)
      if (!call || !onlineRef.current) return
      const [method, path, body] = call
      request(path, { method, body }).catch((err) => {
        if (err.network) {
          onlineRef.current = false
          setBackend('offline')
        } else {
          console.warn('Refusé par le serveur :', err.message)
          sync() // on revient à l'état réel du serveur
        }
      })
    },
    [sync]
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const api = useMemo(() => ({ ...makeApi(state, dispatch, onlineRef, rawDispatch), backend, sync }), [state, dispatch, backend, sync])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within a StoreProvider')
  return ctx
}

function makeApi(state, dispatch, onlineRef, rawDispatch) {
  function log(actor, action) {
    dispatch({ type: 'ADD', entity: 'activityLog', payload: { date: new Date().toISOString(), actor, action } })
  }

  function add(entity, payload, actor, actionLabel) {
    const id = uid(entity.slice(0, 4))
    const local = { ...payload, id }
    dispatch({ type: 'ADD', entity, payload: local })
    if (actor && actionLabel) log(actor, actionLabel)
    return id
  }
  function update(entity, id, payload, actor, actionLabel) {
    dispatch({ type: 'UPDATE', entity, id, payload })
    if (actor && actionLabel) log(actor, actionLabel)
  }
  function remove(entity, id, actor, actionLabel) {
    dispatch({ type: 'DELETE', entity, id })
    if (actor && actionLabel) log(actor, actionLabel)
  }

  /** Supprime un patient et toutes ses données liées (réservé à l'administrateur côté serveur). */
  function removePatient(id, actor, actionLabel) {
    dispatch({ type: 'DELETE_PATIENT', id })
    if (actor && actionLabel) log(actor, actionLabel)
  }

  // ---------- selectors / computed values ----------
  function getDentist(id) {
    return state.dentists.find((d) => d.id === id)
  }
  function getTreatment(id) {
    return state.treatments.find((t) => t.id === id)
  }
  function getPatient(id) {
    return state.patients.find((p) => p.id === id)
  }

  function patientProcedures(patientId) {
    return state.procedures.filter((p) => p.patientId === patientId)
  }
  function patientPayments(patientId) {
    return state.payments.filter((p) => p.patientId === patientId)
  }
  function patientAppointments(patientId) {
    return state.appointments.filter((a) => a.patientId === patientId)
  }

  function patientTotals(patientId) {
    const procs = patientProcedures(patientId)
    const total = procs.reduce((sum, p) => sum + (Number(p.price) || 0) - (Number(p.remise) || 0), 0)
    const paid = patientPayments(patientId).reduce((sum, p) => sum + (Number(p.montant) || 0), 0)
    return { total, paid, remaining: Math.max(total - paid, 0) }
  }

  function todayRange() {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d.toISOString().slice(0, 10)
  }

  function revenueBetween(startISO, endISO) {
    return state.payments
      .filter((p) => p.date >= startISO && p.date <= endISO)
      .reduce((sum, p) => sum + (Number(p.montant) || 0), 0)
  }

  function expensesBetween(startISO, endISO) {
    return state.expenses
      .filter((e) => e.date >= startISO && e.date <= endISO)
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
  }

  function dashboardStats() {
    const today = todayRange()
    const now = new Date()
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    const yearStart = `${now.getFullYear()}-01-01`
    const weekAgo = new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10)

    const apptsToday = state.appointments.filter((a) => a.date === today)
    const patientsToday = new Set(apptsToday.map((a) => a.patientId || a.patientName)).size

    return {
      apptsToday: apptsToday.length,
      patientsToday,
      confirmed: apptsToday.filter((a) => a.status === 'Confirmé').length,
      completed: apptsToday.filter((a) => a.status === 'Terminé').length,
      cancelled: apptsToday.filter((a) => a.status === 'Annulé').length,
      waiting: apptsToday.filter((a) => a.status === 'En attente' || a.status === 'Arrivé').length,
      revenueToday: revenueBetween(today, today),
      revenueWeek: revenueBetween(weekAgo, today),
      revenueMonth: revenueBetween(monthStart, today),
      revenueYear: revenueBetween(yearStart, today),
      expensesTotal: expensesBetween(yearStart, today),
      pendingPayments: state.appointments
        .filter((a) => a.status !== 'Annulé')
        .reduce((sum, a) => {
          if (!a.patientId) return sum
          return sum
        }, 0),
    }
  }

  function isDoubleBooked({ dentistId, date, time, excludeId }) {
    return state.appointments.some(
      (a) => a.dentistId === dentistId && a.date === date && a.time === time && a.id !== excludeId && a.status !== 'Annulé'
    )
  }

  /** Prise de rendez-vous depuis le site public (sans compte). Le serveur revalide le créneau. */
  async function bookPublic(payload) {
    if (!onlineRef.current || getToken()) {
      add('appointments', payload, 'Site public', `Nouvelle demande de rendez-vous en ligne : ${payload.patientName}`)
      return { ok: true }
    }
    try {
      const record = await request('/public/appointments', { method: 'POST', body: payload, auth: false })
      rawDispatch({ type: 'ADD', entity: 'appointments', payload: record })
      return { ok: true }
    } catch (e) {
      if (e.network) {
        add('appointments', payload, 'Site public', `Nouvelle demande de rendez-vous en ligne : ${payload.patientName}`)
        return { ok: true }
      }
      return { ok: false, error: e.message }
    }
  }

  return {
    state,
    dispatch,
    bookPublic,
    removePatient,
    log,
    add,
    update,
    remove,
    getDentist,
    getTreatment,
    getPatient,
    patientProcedures,
    patientPayments,
    patientAppointments,
    patientTotals,
    revenueBetween,
    expensesBetween,
    dashboardStats,
    isDoubleBooked,
    resetDemo: () => dispatch({ type: 'RESET_DEMO' }),
  }
}
