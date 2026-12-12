import { useStore } from '../../lib/store'
import { formatDH } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'

export default function CareSheets() {
  const { state, getPatient } = useStore()

  return (
    <SimpleCrudPage
      entity="careSheets"
      title="Feuilles de soins"
      subtitle="Documents CNSS / CNOPS générés pour le remboursement des patients."
      emptyValues={{ patientId: '', date: new Date().toISOString().slice(0, 10), insurance: 'CNOPS', acts: '', total: '' }}
      fields={[
        { key: 'patientId', label: 'Patient', type: 'select', required: true, options: state.patients.map((p) => ({ value: p.id, label: `${p.prenom} ${p.nom}` })) },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'insurance', label: 'Mutuelle', type: 'select', options: [{ value: 'CNSS', label: 'CNSS' }, { value: 'CNOPS', label: 'CNOPS' }] },
        { key: 'acts', label: 'Actes concernés', type: 'textarea' },
        { key: 'total', label: 'Total (DH)', type: 'number', required: true },
      ]}
      columns={[
        { key: 'patient', label: 'Patient', render: (c) => { const p = getPatient(c.patientId); return p ? `${p.prenom} ${p.nom}` : '—' } },
        { key: 'date', label: 'Date' },
        { key: 'insurance', label: 'Mutuelle' },
        { key: 'total', label: 'Total', render: (c) => formatDH(c.total) },
      ]}
    />
  )
}
