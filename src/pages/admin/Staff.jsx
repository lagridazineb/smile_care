import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { Field, TextInput, Select } from '../../components/ui/Field'
import Badge from '../../components/ui/Badge'

const PERMISSION_KEYS = [
  { key: 'patients', label: 'Patients' },
  { key: 'appointments', label: 'Rendez-vous' },
  { key: 'calendar', label: 'Agenda' },
  { key: 'waitingRoom', label: "Salle d'attente" },
  { key: 'payments', label: 'Paiements' },
  { key: 'invoices', label: 'Factures' },
  { key: 'sms', label: 'SMS' },
]

const emptyForm = { role: 'assistant', username: '', password: '', nom: '', prenom: '', permissions: Object.fromEntries(PERMISSION_KEYS.map((p) => [p.key, true])) }

export default function Staff() {
  const { state, add, remove } = useStore()
  const { session } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  function handleCreate(e) {
    e.preventDefault()
    add('staff', form, `Admin ${session?.prenom}`, `Création du compte ${form.role} — ${form.prenom} ${form.nom}`)
    setModalOpen(false)
    setForm(emptyForm)
  }
  function handleDelete(s) {
    if (s.id === 'staff_admin') return
    if (!confirm('Supprimer ce compte ?')) return
    remove('staff', s.id, `Admin ${session?.prenom}`, `Suppression du compte ${s.prenom} ${s.nom}`)
  }
  function togglePerm(key) {
    setForm((f) => ({ ...f, permissions: { ...f.permissions, [key]: !f.permissions[key] } }))
  }

  return (
    <div>
      <PageHeader
        title="Staff"
        subtitle="Gérez les comptes administrateurs et assistantes, avec des permissions personnalisables."
        actions={
          <button onClick={() => setModalOpen(true)} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <Plus size={15} /> Nouveau compte
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'name', label: 'Nom', render: (s) => <span className="font-semibold">{s.prenom} {s.nom}</span> },
          { key: 'username', label: "Nom d'utilisateur" },
          { key: 'role', label: 'Rôle', render: (s) => <Badge>{s.role === 'admin' ? 'Administrateur' : 'Assistante'}</Badge> },
          {
            key: 'permissions', label: 'Accès', render: (s) => s.role === 'admin' ? 'Accès complet' : PERMISSION_KEYS.filter((p) => s.permissions?.[p.key]).map((p) => p.label).join(', ') || '—',
          },
          {
            key: 'actions', label: '', render: (s) => s.id !== 'staff_admin' && (
              <button onClick={() => handleDelete(s)} className="w-7 h-7 rounded-full flex items-center justify-center bg-red-500/10 text-red-600 ml-auto"><Trash2 size={13} /></button>
            ),
          },
        ]}
        rows={state.staff}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nouveau compte" wide>
        <form onSubmit={handleCreate}>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Prénom"><TextInput required value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} /></Field>
            <Field label="Nom"><TextInput required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></Field>
            <Field label="Nom d'utilisateur"><TextInput required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></Field>
            <Field label="Mot de passe"><TextInput required type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
            <Field label="Rôle">
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="assistant">Assistante</option>
                <option value="admin">Administrateur</option>
              </Select>
            </Field>
          </div>

          {form.role === 'assistant' && (
            <div className="glass rounded-2xl p-4 mt-2">
              <p className="font-semibold text-[13px] mb-3">Permissions</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {PERMISSION_KEYS.map((p) => (
                  <label key={p.key} className="flex items-center gap-2 text-[13px]">
                    <input type="checkbox" checked={!!form.permissions[p.key]} onChange={() => togglePerm(p.key)} />
                    {p.label}
                  </label>
                ))}
              </div>
              <p className="text-[11.5px] text-ink-soft mt-3">
                Les assistantes ne peuvent jamais supprimer des paiements/factures définitivement, modifier les paramètres du cabinet ou gérer les comptes administrateurs.
              </p>
            </div>
          )}

          <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-4">Créer le compte</button>
        </form>
      </Modal>
    </div>
  )
}
