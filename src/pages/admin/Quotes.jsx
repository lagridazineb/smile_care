import { useStore } from '../../lib/store'
import { formatDH } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'
import Badge from '../../components/ui/Badge'

export default function Quotes() {
  const { state, getPatient } = useStore()

  return (
    <SimpleCrudPage
      entity="quotes"
      title="Devis"
      subtitle="Estimations de traitement envoyées aux patients."
      emptyValues={{ patientId: '', date: new Date().toISOString().slice(0, 10), description: '', total: '', status: 'Brouillon' }}
      fields={[
        { key: 'patientId', label: 'Patient', type: 'select', required: true, options: state.patients.map((p) => ({ value: p.id, label: `${p.prenom} ${p.nom}` })) },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'description', label: 'Détail du plan de traitement', type: 'textarea', required: true },
        { key: 'total', label: 'Total (DH)', type: 'number', required: true },
        { key: 'status', label: 'Statut', type: 'select', options: ['Brouillon', 'Envoyé', 'Accepté', 'Refusé', 'Expiré'].map((s) => ({ value: s, label: s })) },
      ]}
      columns={[
        { key: 'patient', label: 'Patient', render: (q) => { const p = getPatient(q.patientId); return p ? `${p.prenom} ${p.nom}` : '—' } },
        { key: 'date', label: 'Date' },
        { key: 'description', label: 'Description' },
        { key: 'total', label: 'Total', render: (q) => formatDH(q.total) },
        { key: 'status', label: 'Statut', render: (q) => <Badge>{q.status}</Badge> },
      ]}
    />
  )
}
