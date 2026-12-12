import { useStore } from '../../lib/store'
import { formatDate } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'

const CATEGORIES = ['Document médical', 'Radiographie', 'Ordonnance', 'Facture', 'Devis', 'Document assurance', 'Document de traitement', 'Autre']

export default function Documents() {
  const { state, getPatient } = useStore()

  return (
    <SimpleCrudPage
      entity="documents"
      title="Documents"
      subtitle="Registre centralisé des documents du cabinet. (Métadonnées uniquement dans cette démo.)"
      emptyValues={{ patientId: '', name: '', category: 'Document médical', date: new Date().toISOString().slice(0, 10) }}
      fields={[
        { key: 'patientId', label: 'Patient (optionnel)', type: 'select', options: state.patients.map((p) => ({ value: p.id, label: `${p.prenom} ${p.nom}` })) },
        { key: 'name', label: 'Nom du document', type: 'text', required: true },
        { key: 'category', label: 'Catégorie', type: 'select', options: CATEGORIES.map((c) => ({ value: c, label: c })) },
        { key: 'date', label: 'Date', type: 'date' },
      ]}
      columns={[
        { key: 'name', label: 'Document', render: (d) => <span className="font-semibold">{d.name}</span> },
        { key: 'patient', label: 'Patient', render: (d) => { const p = getPatient(d.patientId); return p ? `${p.prenom} ${p.nom}` : '—' } },
        { key: 'category', label: 'Catégorie' },
        { key: 'date', label: 'Date', render: (d) => formatDate(d.date) },
      ]}
    />
  )
}
