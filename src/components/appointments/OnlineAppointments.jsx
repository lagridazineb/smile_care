import { Phone } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDate, DOCTOR_NAME } from '../../lib/format'
import PageHeader from '../ui/PageHeader'
import DataTable from '../ui/DataTable'
import Badge from '../ui/Badge'
import EmptyState from '../ui/EmptyState'

export default function OnlineAppointments() {
  const { state, update, getDentist, getTreatment } = useStore()
  const { session } = useAuth()
  const actor = `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()

  const requests = state.appointments.filter((a) => a.source === 'online').sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))

  function respond(a, status) {
    update('appointments', a.id, { status }, actor, `Demande en ligne ${status.toLowerCase()} — ${a.patientName}`)
  }

  return (
    <div>
      <PageHeader title="Rendez-vous en ligne" subtitle="Demandes reçues depuis le site public, à confirmer par l'équipe." />
      {requests.length === 0 ? (
        <EmptyState label="Aucune demande en ligne pour le moment." />
      ) : (
        <DataTable
          columns={[
            { key: 'patient', label: 'Patient', render: (a) => <span className="font-semibold">{a.patientName}</span> },
            { key: 'phone', label: 'Téléphone', render: (a) => a.telephone },
            { key: 'acte', label: 'Traitement souhaité', render: (a) => getTreatment(a.treatmentId)?.name || '—' },
            { key: 'dentist', label: 'Dentiste préféré', render: (a) => DOCTOR_NAME },
            { key: 'date', label: 'Date demandée', render: (a) => formatDate(a.date) },
            { key: 'time', label: 'Heure' },
            { key: 'status', label: 'Statut', render: (a) => <Badge>{a.status}</Badge> },
            {
              key: 'actions', label: '', render: (a) => (
                <div className="flex gap-1.5 justify-end flex-wrap">
                  <a href={`tel:${a.telephone}`} className="w-7 h-7 rounded-full flex items-center justify-center bg-turquoise/10"><Phone size={13} /></a>
                  {a.status === 'Demandé' && <button onClick={() => respond(a, 'Confirmé')} className="text-[11px] px-2.5 py-1.5 rounded-full bg-turquoise/10 text-turquoise-deep font-medium">Confirmer</button>}
                  {a.status === 'Demandé' && <button onClick={() => respond(a, 'Annulé')} className="text-[11px] px-2.5 py-1.5 rounded-full bg-red-500/10 text-red-700 font-medium">Refuser</button>}
                </div>
              ),
            },
          ]}
          rows={requests}
        />
      )}
    </div>
  )
}
