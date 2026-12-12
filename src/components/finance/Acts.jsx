import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH } from '../../lib/format'
import PageHeader from '../ui/PageHeader'
import DataTable from '../ui/DataTable'
import Modal from '../ui/Modal'
import { Field, TextInput, TextArea } from '../ui/Field'

const emptyForm = { name: '', category: '', price: '', duration: '', description: '' }

export default function Acts() {
  const { state, add, update, remove } = useStore()
  const { session } = useAuth()
  const isAdmin = session?.role === 'admin'
  const actor = `${isAdmin ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  function openCreate() { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  function openEdit(t) { setEditing(t); setForm(t); setModalOpen(true) }
  function handleSubmit(e) {
    e.preventDefault()
    const payload = { ...form, price: Number(form.price), duration: Number(form.duration) }
    if (editing) update('treatments', editing.id, payload, actor, `Modification de l'acte ${form.name}`)
    else add('treatments', payload, actor, `Création de l'acte ${form.name}`)
    setModalOpen(false)
  }
  function handleDelete(t) {
    if (!confirm('Supprimer cet acte ?')) return
    remove('treatments', t.id, actor, `Suppression de l'acte ${t.name}`)
  }

  return (
    <div>
      <PageHeader
        title="Actes"
        subtitle="Catalogue des actes et traitements proposés par le cabinet."
        actions={
          isAdmin && (
            <button onClick={openCreate} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
              <Plus size={15} /> Nouvel acte
            </button>
          )
        }
      />

      <DataTable
        columns={[
          { key: 'name', label: 'Nom', render: (t) => <span className="font-semibold">{t.name}</span> },
          { key: 'category', label: 'Catégorie' },
          { key: 'duration', label: 'Durée', render: (t) => `${t.duration} min` },
          { key: 'price', label: 'Prix', render: (t) => <span className="font-semibold text-turquoise-deep">{formatDH(t.price)}</span> },
          ...(isAdmin ? [{
            key: 'actions', label: '', render: (t) => (
              <div className="flex gap-1.5 justify-end">
                <button onClick={() => openEdit(t)} className="w-7 h-7 rounded-full flex items-center justify-center bg-turquoise/10"><Pencil size={13} /></button>
                <button onClick={() => handleDelete(t)} className="w-7 h-7 rounded-full flex items-center justify-center bg-red-500/10 text-red-600"><Trash2 size={13} /></button>
              </div>
            ),
          }] : []),
        ]}
        rows={state.treatments}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Modifier l'acte" : 'Nouvel acte'}>
        <form onSubmit={handleSubmit}>
          <Field label="Nom"><TextInput required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Catégorie"><TextInput required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
          <Field label="Prix (DH)"><TextInput type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Durée (minutes)"><TextInput type="number" required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></Field>
          <Field label="Description"><TextArea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-2">{editing ? 'Enregistrer' : 'Créer'}</button>
        </form>
      </Modal>
    </div>
  )
}
