import { formatDH } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'

const CATEGORIES = ['Loyer', 'Électricité', 'Eau', 'Internet', 'Salaires', 'Laboratoire', 'Fournitures', 'Matériel', 'Marketing', 'Autres']

export default function Expenses() {
  return (
    <SimpleCrudPage
      entity="expenses"
      title="Charges"
      subtitle="Toutes les dépenses sont automatiquement déduites du bénéfice."
      emptyValues={{ date: new Date().toISOString().slice(0, 10), category: 'Fournitures', description: '', supplier: '', amount: '', mode: 'Espèces', notes: '' }}
      fields={[
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'category', label: 'Catégorie', type: 'select', required: true, options: CATEGORIES.map((c) => ({ value: c, label: c })) },
        { key: 'description', label: 'Description', type: 'text', required: true },
        { key: 'supplier', label: 'Fournisseur', type: 'text' },
        { key: 'amount', label: 'Montant (DH)', type: 'number', required: true },
        { key: 'mode', label: 'Mode de paiement', type: 'select', options: ['Espèces', 'Carte bancaire', 'Virement', 'Chèque', 'Autre'].map((s) => ({ value: s, label: s })) },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'category', label: 'Catégorie' },
        { key: 'description', label: 'Description' },
        { key: 'supplier', label: 'Fournisseur' },
        { key: 'amount', label: 'Montant', render: (e) => formatDH(e.amount) },
      ]}
    />
  )
}
