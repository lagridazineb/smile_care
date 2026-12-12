const COLORS = {
  // appointment / general statuses
  'Demandé': { bg: 'rgba(245,158,11,0.14)', fg: '#B45309' },
  'Confirmé': { bg: 'rgba(20,184,166,0.14)', fg: '#0F766E' },
  'En attente': { bg: 'rgba(148,163,184,0.18)', fg: '#475569' },
  'Arrivé': { bg: 'rgba(139,92,246,0.14)', fg: '#6D28D9' },
  'En consultation': { bg: 'rgba(59,130,246,0.14)', fg: '#1D4ED8' },
  'Terminé': { bg: 'rgba(34,197,94,0.14)', fg: '#15803D' },
  'Annulé': { bg: 'rgba(220,38,38,0.12)', fg: '#B91C1C' },
  'Absent': { bg: 'rgba(220,38,38,0.10)', fg: '#991B1B' },
  // patient status
  actif: { bg: 'rgba(34,197,94,0.14)', fg: '#15803D' },
  inactif: { bg: 'rgba(148,163,184,0.18)', fg: '#475569' },
  // treatment plan / quote / task statuses
  'À faire': { bg: 'rgba(148,163,184,0.18)', fg: '#475569' },
  'En cours': { bg: 'rgba(59,130,246,0.14)', fg: '#1D4ED8' },
  'Brouillon': { bg: 'rgba(148,163,184,0.18)', fg: '#475569' },
  'Envoyé': { bg: 'rgba(59,130,246,0.14)', fg: '#1D4ED8' },
  'Accepté': { bg: 'rgba(34,197,94,0.14)', fg: '#15803D' },
  'Refusé': { bg: 'rgba(220,38,38,0.12)', fg: '#B91C1C' },
  'Expiré': { bg: 'rgba(148,163,184,0.18)', fg: '#475569' },
  // prosthetics
  'À envoyer': { bg: 'rgba(245,158,11,0.14)', fg: '#B45309' },
  'Chez le laboratoire': { bg: 'rgba(59,130,246,0.14)', fg: '#1D4ED8' },
  'Reçue': { bg: 'rgba(34,197,94,0.14)', fg: '#15803D' },
  'Livrée': { bg: 'rgba(34,197,94,0.14)', fg: '#15803D' },
  // stock alerts
  ok: { bg: 'rgba(34,197,94,0.14)', fg: '#15803D' },
  low: { bg: 'rgba(245,158,11,0.14)', fg: '#B45309' },
  out: { bg: 'rgba(220,38,38,0.12)', fg: '#B91C1C' },
}

export default function Badge({ children, tone }) {
  const toneMap = {
    ok: { bg: 'rgba(34,197,94,0.14)', fg: '#15803D' },
    low: { bg: 'rgba(245,158,11,0.14)', fg: '#B45309' },
    out: { bg: 'rgba(220,38,38,0.12)', fg: '#B91C1C' },
  }
  const c = tone ? toneMap[tone] : COLORS[children] || { bg: 'rgba(148,163,184,0.18)', fg: '#475569' }
  return (
    <span className="badge" style={{ background: c.bg, color: c.fg }}>
      {children}
    </span>
  )
}
