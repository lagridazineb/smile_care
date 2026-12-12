import { formatDH, formatDate } from '../../lib/format'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'
import Badge from '../../components/ui/Badge'

function stockStatus(p) {
  const daysToExpiry = p.expiry ? (new Date(p.expiry) - new Date()) / 86400000 : Infinity
  if (Number(p.quantity) <= 0) return { label: 'Rupture de stock', tone: 'out' }
  if (Number(p.quantity) <= Number(p.minQuantity)) return { label: 'Stock faible', tone: 'low' }
  if (daysToExpiry < 60) return { label: 'Bientôt expiré', tone: 'low' }
  return { label: 'OK', tone: 'ok' }
}

export default function Stock() {
  return (
    <SimpleCrudPage
      entity="products"
      title="Stock"
      subtitle="Matériel, consommables et médicaments du cabinet."
      emptyValues={{ name: '', category: '', supplier: '', quantity: '', minQuantity: '', unitPrice: '', expiry: '' }}
      fields={[
        { key: 'name', label: 'Produit', type: 'text', required: true },
        { key: 'category', label: 'Catégorie', type: 'text' },
        { key: 'supplier', label: 'Fournisseur', type: 'text' },
        { key: 'quantity', label: 'Quantité', type: 'number', required: true },
        { key: 'minQuantity', label: 'Stock minimum', type: 'number', required: true },
        { key: 'unitPrice', label: 'Prix unitaire (DH)', type: 'number' },
        { key: 'expiry', label: "Date d'expiration", type: 'date' },
      ]}
      columns={[
        { key: 'name', label: 'Produit', render: (p) => <span className="font-semibold">{p.name}</span> },
        { key: 'category', label: 'Catégorie' },
        { key: 'quantity', label: 'Quantité' },
        { key: 'unitPrice', label: 'Prix unitaire', render: (p) => formatDH(p.unitPrice) },
        { key: 'expiry', label: 'Expiration', render: (p) => formatDate(p.expiry) },
        { key: 'alert', label: 'Alerte', render: (p) => { const s = stockStatus(p); return <Badge tone={s.tone}>{s.label}</Badge> } },
      ]}
    />
  )
}
