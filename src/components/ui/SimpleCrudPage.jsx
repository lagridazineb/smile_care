import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import PageHeader from './PageHeader'
import DataTable from './DataTable'
import Modal from './Modal'
import { Field, TextInput, Select, TextArea } from './Field'

/**
 * fields: [{ key, label, type: 'text'|'number'|'date'|'select'|'textarea', options?: [{value,label}] }]
 * columns: [{ key, label, render?: (row) => node }]  — defaults to fields if omitted
 */
export default function SimpleCrudPage({
  entity,
  title,
  subtitle,
  fields,
  columns,
  emptyValues = {},
  canDelete = true,
  canCreate = true,
  actorLabel,
  extraRowActions,
}) {
  const { state, add, update, remove } = useStore()
  const { session } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(emptyValues)

  const actor = actorLabel || `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()
  const cols = columns || fields.map((f) => ({ key: f.key, label: f.label }))
  const rows = state[entity] || []

  function openCreate() {
    setEditing(null)
    setValues(emptyValues)
    setModalOpen(true)
  }
  function openEdit(row) {
    setEditing(row)
    setValues(row)
    setModalOpen(true)
  }
  function handleSubmit(e) {
    e.preventDefault()
    if (editing) {
      update(entity, editing.id, values, actor, `Modification — ${title}`)
    } else {
      add(entity, values, actor, `Création — ${title}`)
    }
    setModalOpen(false)
  }
  function handleDelete(row) {
    if (!confirm('Confirmer la suppression ?')) return
    remove(entity, row.id, actor, `Suppression — ${title}`)
  }

  const displayCols = [
    ...cols,
    {
      key: '_actions',
      label: '',
      render: (row) => (
        <div className="flex items-center gap-1.5 justify-end">
          <button onClick={() => openEdit(row)} className="icon-btn !w-7 !h-7 bg-turquoise/10 text-turquoise-deep">
            <Pencil size={13} />
          </button>
          {canDelete && (
            <button onClick={() => handleDelete(row)} className="icon-btn !w-7 !h-7 bg-red-500/10 text-red-600">
              <Trash2 size={13} />
            </button>
          )}
          {extraRowActions?.(row)}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          canCreate && (
            <button onClick={openCreate} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
              <Plus size={15} /> Nouveau
            </button>
          )
        }
      />
      <DataTable columns={displayCols} rows={rows} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Modifier' : 'Nouveau'} wide={fields.length > 5}>
        <form onSubmit={handleSubmit}>
          <div className={fields.length > 5 ? 'grid sm:grid-cols-2 sm:gap-x-3.5' : ''}>
          {fields.map((f) => (
            <Field key={f.key} label={f.label} className={f.type === 'textarea' || f.full ? 'sm:col-span-2' : ''}>
              {f.type === 'select' ? (
                <Select value={values[f.key] ?? ''} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} required={f.required}>
                  <option value="" disabled>Choisir...</option>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
              ) : f.type === 'textarea' ? (
                <TextArea rows={2} value={values[f.key] ?? ''} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
              ) : (
                <TextInput
                  type={f.type || 'text'}
                  value={values[f.key] ?? ''}
                  onChange={(e) => setValues({ ...values, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })}
                  required={f.required}
                />
              )}
            </Field>
          ))}
          </div>
          <button type="submit" className="btn-primary w-full rounded-full py-2.5 font-semibold text-[13.5px] mt-1.5">
            {editing ? 'Enregistrer' : 'Créer'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
