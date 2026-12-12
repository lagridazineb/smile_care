import { useStore } from '../../lib/store'
import { formatDH } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'
import Badge from '../../components/ui/Badge'

export default function Prosthetics() {
  const { state, getPatient } = useStore()

  return (
    <SimpleCrudPage
      entity="prosthetics"
      title="Prothèses"
      subtitle="Suivi du travail de laboratoire pour chaque prothèse."
      emptyValues={{ patientId: '', dent: '', type: '', laboratoire: '', dateEnvoi: '', datePrevue: '', dateRecue: '', prixLabo: '', prixPatient: '', status: 'À envoyer' }}
      fields={[
        { key: 'patientId', label: 'Patient', type: 'select', required: true, options: state.patients.map((p) => ({ value: p.id, label: `${p.prenom} ${p.nom}` })) },
        { key: 'dent', label: 'Dent', type: 'text' },
        { key: 'type', label: 'Type de prothèse', type: 'text', required: true },
        { key: 'laboratoire', label: 'Laboratoire', type: 'text' },
        { key: 'dateEnvoi', label: "Date d'envoi", type: 'date' },
        { key: 'datePrevue', label: 'Date prévue', type: 'date' },
        { key: 'dateRecue', label: 'Date reçue', type: 'date' },
        { key: 'prixLabo', label: 'Prix laboratoire (DH)', type: 'number' },
        { key: 'prixPatient', label: 'Prix patient (DH)', type: 'number' },
        { key: 'status', label: 'Statut', type: 'select', options: ['À envoyer', 'Chez le laboratoire', 'En cours', 'Reçue', 'Livrée'].map((s) => ({ value: s, label: s })) },
      ]}
      columns={[
        { key: 'patient', label: 'Patient', render: (p) => { const pt = getPatient(p.patientId); return pt ? `${pt.prenom} ${pt.nom}` : '—' } },
        { key: 'type', label: 'Type' },
        { key: 'laboratoire', label: 'Laboratoire' },
        { key: 'prixPatient', label: 'Prix patient', render: (p) => formatDH(p.prixPatient) },
        { key: 'status', label: 'Statut', render: (p) => <Badge>{p.status}</Badge> },
      ]}
    />
  )
}
