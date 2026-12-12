import { useStore } from '../../lib/store'
import { formatDate } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'

export default function Notes() {
  const { state, getPatient } = useStore()

  return (
    <SimpleCrudPage
      entity="notes"
      title="Remarques"
      subtitle="Notes internes liées au cabinet ou à un patient."
      emptyValues={{ patientId: '', content: '', date: new Date().toISOString().slice(0, 10) }}
      fields={[
        { key: 'patientId', label: 'Patient (optionnel)', type: 'select', options: state.patients.map((p) => ({ value: p.id, label: `${p.prenom} ${p.nom}` })) },
        { key: 'content', label: 'Remarque', type: 'textarea', required: true },
        { key: 'date', label: 'Date', type: 'date' },
      ]}
      columns={[
        { key: 'content', label: 'Remarque' },
        { key: 'patient', label: 'Patient', render: (n) => { const p = getPatient(n.patientId); return p ? `${p.prenom} ${p.nom}` : '—' } },
        { key: 'date', label: 'Date', render: (n) => formatDate(n.date) },
      ]}
    />
  )
}
