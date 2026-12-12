import { useEffect, useState } from 'react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { todayISO, DOCTOR_NAME } from '../../lib/format'
import PageHeader from '../ui/PageHeader'
import Badge from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

export default function WaitingRoom() {
  const { state, update, getDentist } = useStore()
  const { session } = useAuth()
  const actor = `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()
  const [, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 30000)
    return () => clearInterval(t)
  }, [])

  const today = todayISO()
  const appts = state.appointments
    .filter((a) => a.date === today && a.status !== 'Annulé')
    .sort((a, b) => a.time.localeCompare(b.time))

  function markArrived(a) {
    update('appointments', a.id, { status: 'Arrivé', arrivalTime: new Date().toISOString() }, actor, `Patient arrivé — ${a.patientName}`)
  }
  function markInConsultation(a) {
    update('appointments', a.id, { status: 'En consultation' }, actor, `Patient en consultation — ${a.patientName}`)
  }
  function markDone(a) {
    update('appointments', a.id, { status: 'Terminé' }, actor, `Consultation terminée — ${a.patientName}`)
  }

  function waitMinutes(a) {
    if (!a.arrivalTime) return null
    const start = new Date(a.arrivalTime).getTime()
    const end = a.status === 'Arrivé' || a.status === 'En attente' ? Date.now() : start
    return Math.max(0, Math.round((end - start) / 60000))
  }

  return (
    <div>
      <PageHeader title="Salle d'attente" subtitle="Suivi des arrivées et du temps d'attente en temps réel." />
      {appts.length === 0 ? (
        <EmptyState label="Aucun rendez-vous aujourd'hui." />
      ) : (
        <div className="glass rounded-2xl overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Patient</th><th>Heure RDV</th><th>Dentiste</th><th>Arrivée</th><th>Temps d'attente</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {appts.map((a) => (
                <tr key={a.id}>
                  <td className="font-semibold">{a.patientName}</td>
                  <td>{a.time}</td>
                  <td>{DOCTOR_NAME}</td>
                  <td>{a.arrivalTime ? new Date(a.arrivalTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td>{waitMinutes(a) !== null ? `${waitMinutes(a)} min` : '—'}</td>
                  <td><Badge>{a.status}</Badge></td>
                  <td>
                    <div className="flex gap-1.5 justify-end">
                      {(a.status === 'Confirmé' || a.status === 'Demandé') && (
                        <button onClick={() => markArrived(a)} className="text-[11px] px-2.5 py-1.5 rounded-full bg-turquoise/10 text-turquoise-deep font-medium">Marquer arrivé</button>
                      )}
                      {a.status === 'Arrivé' && (
                        <button onClick={() => markInConsultation(a)} className="text-[11px] px-2.5 py-1.5 rounded-full bg-blue-500/10 text-blue-700 font-medium">En consultation</button>
                      )}
                      {a.status === 'En consultation' && (
                        <button onClick={() => markDone(a)} className="text-[11px] px-2.5 py-1.5 rounded-full bg-green-500/10 text-green-700 font-medium">Terminer</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
