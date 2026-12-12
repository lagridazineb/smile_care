/**
 * Le cabinet n'a qu'un seul docteur. Son nom est un réglage (Paramétrage > Nom du docteur) :
 * ces deux valeurs sont mises à jour par le store dès que le réglage change.
 */
export let DOCTOR_NAME = 'Dr. VOTRE NOM'
export let DOCTOR_INITIALS = 'VN'

export function setDoctorName(raw) {
  const name = String(raw || '').trim() || 'Dr. VOTRE NOM'
  DOCTOR_NAME = name
  const words = name.replace(/^(dr|dre|pr|docteur|docteure)\b\.?\s*/i, '').split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] || 'D').slice(0, 2)
  DOCTOR_INITIALS = letters.toUpperCase()
}

export function formatDH(amount) {
  const n = Number(amount) || 0
  return `${n.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} DH`
}

export function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${formatDate(iso)} ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
}
