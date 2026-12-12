import { useStore } from '../../lib/store'
import { formatDate } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'

export default function Imaging() {
  const { state, getPatient } = useStore()

  return (
    <SimpleCrudPage
      entity="imaging"
      title="Imagerie"
      subtitle="Registre des radiographies, scanners et photos par patient. (Dans cette démo, seules les métadonnées sont enregistrées.)"
      emptyValues={{ patientId: '', date: new Date().toISOString().slice(0, 10), type: 'Panoramique', notes: '' }}
      fields={[
        { key: 'patientId', label: 'Patient', type: 'select', required: true, options: state.patients.map((p) => ({ value: p.id, label: `${p.prenom} ${p.nom}` })) },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'type', label: 'Type', type: 'select', options: ['Panoramique', 'Radio rétro-alvéolaire', 'Scanner', 'Céphalométrie', 'Photos', 'Autres'].map((s) => ({ value: s, label: s })) },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'patient', label: 'Patient', render: (i) => { const p = getPatient(i.patientId); return p ? `${p.prenom} ${p.nom}` : '—' } },
        { key: 'type', label: 'Type' },
        { key: 'date', label: 'Date', render: (i) => formatDate(i.date) },
        { key: 'notes', label: 'Notes' },
      ]}
    />
  )
}
