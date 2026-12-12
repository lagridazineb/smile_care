import { useStore } from '../../lib/store'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'

export default function Prescriptions() {
  const { state, getPatient } = useStore()

  return (
    <SimpleCrudPage
      entity="prescriptions"
      title="Ordonnances"
      subtitle="Prescriptions médicamenteuses, prêtes à imprimer."
      emptyValues={{ patientId: '', date: new Date().toISOString().slice(0, 10), medication: '', dosage: '', frequency: '', duration: '', instructions: '' }}
      fields={[
        { key: 'patientId', label: 'Patient', type: 'select', required: true, options: state.patients.map((p) => ({ value: p.id, label: `${p.prenom} ${p.nom}` })) },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'medication', label: 'Médicament', type: 'text', required: true },
        { key: 'dosage', label: 'Dosage', type: 'text' },
        { key: 'frequency', label: 'Fréquence', type: 'text' },
        { key: 'duration', label: 'Durée', type: 'text' },
        { key: 'instructions', label: 'Instructions', type: 'textarea' },
      ]}
      columns={[
        { key: 'patient', label: 'Patient', render: (p) => { const pt = getPatient(p.patientId); return pt ? `${pt.prenom} ${pt.nom}` : '—' } },
        { key: 'date', label: 'Date' },
        { key: 'medication', label: 'Médicament' },
        { key: 'dosage', label: 'Dosage' },
        { key: 'duration', label: 'Durée' },
      ]}
    />
  )
}
