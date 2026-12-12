import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDate, uid } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { Field, TextInput, Select, TextArea } from '../../components/ui/Field'

const emptyForm = {
  nom: '', prenom: '', dateNaissance: '', telephone: '', email: '', adresse: '', ville: '',
  cin: '', mutuelle: 'Aucune', cnss: '', cnops: '', profession: '', notes: '',
}

export default function Patients() {
  const { state, add, removePatient } = useStore()
  const { session } = useAuth()
  const navigate = useNavigate()
  const basePath = session?.role === 'admin' ? '/admin' : '/assistant'

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('tous')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const filtered = useMemo(() => {
    let list = state.patients
    if (filter === 'actif') list = list.filter((p) => p.status === 'actif')
    if (filter === 'inactif') list = list.filter((p) => p.status === 'inactif')
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((p) => `${p.nom} ${p.prenom} ${p.telephone} ${p.cin} ${p.id}`.toLowerCase().includes(q))
    }
    return list
  }, [state.patients, query, filter])

  const isAdmin = session?.role === 'admin'

  function handleDelete(p) {
    const linked =
      state.appointments.filter((r) => r.patientId === p.id).length +
      state.payments.filter((r) => r.patientId === p.id).length +
      state.procedures.filter((r) => r.patientId === p.id).length
    const ok = confirm(
      `Supprimer définitivement ${p.prenom} ${p.nom} ?\n\n` +
        (linked ? `${linked} rendez-vous, actes et paiements liés à ce patient seront aussi supprimés.\n` : '') +
        'Cette action est irréversible. Pour garder l\'historique, passez plutôt le patient en « inactif ».'
    )
    if (!ok) return
    removePatient(p.id, `Admin ${session?.prenom}`, `Suppression du patient ${p.prenom} ${p.nom}`)
  }

  function handleCreate(e) {
    e.preventDefault()
    const id = uid('pat')
    add(
      'patients',
      { ...form, id, status: 'actif', createdAt: new Date().toISOString().slice(0, 10) },
      `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom}`,
      `Création du patient ${form.prenom} ${form.nom}`
    )
    setModalOpen(false)
    setForm(emptyForm)
    navigate(`${basePath}/patients/${id}`)
  }

  return (
    <div>
      <PageHeader
        title="Patients"
        subtitle={`${state.patients.length} patients enregistrés`}
        actions={
          <button onClick={() => setModalOpen(true)} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <Plus size={15} /> Créer le patient
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom, téléphone, CIN, ID..."
            className="input-base !rounded-full !pl-9 !py-2.5"
          />
        </div>
        <div className="flex gap-1.5">
          {['tous', 'actif', 'inactif'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3.5 py-2 rounded-full text-[12.5px] font-medium capitalize"
              style={{ background: filter === f ? 'var(--turquoise)' : 'rgba(20,184,166,0.08)', color: filter === f ? 'white' : 'var(--ink-soft)' }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        onRowClick={(row) => navigate(`${basePath}/patients/${row.id}`)}
        emptyLabel="Aucun patient ne correspond à votre recherche."
        columns={[
          { key: 'name', label: 'Nom', render: (p) => <span className="font-semibold">{p.prenom} {p.nom}</span> },
          { key: 'telephone', label: 'Téléphone' },
          { key: 'ville', label: 'Ville' },
          { key: 'cin', label: 'CIN' },
          { key: 'createdAt', label: 'Créé le', render: (p) => formatDate(p.createdAt) },
          { key: 'status', label: 'Statut', render: (p) => <Badge>{p.status}</Badge> },
          ...(isAdmin
            ? [{
                key: 'actions', label: '',
                render: (p) => (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(p) }}
                    title="Supprimer le patient"
                    aria-label={`Supprimer ${p.prenom} ${p.nom}`}
                    className="icon-btn !w-8 !h-8 bg-red-500/10 text-red-600 hover:bg-red-500/20"
                  >
                    <Trash2 size={14} />
                  </button>
                ),
              }]
            : []),
        ]}
        rows={filtered}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Créer un patient" wide>
        <form onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-x-4">
          <Field label="Nom"><TextInput required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></Field>
          <Field label="Prénom"><TextInput required value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} /></Field>
          <Field label="Date de naissance"><TextInput type="date" value={form.dateNaissance} onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })} /></Field>
          <Field label="Téléphone"><TextInput required value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} /></Field>
          <Field label="Email"><TextInput type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Ville"><TextInput value={form.ville} onChange={(e) => setForm({ ...form, ville: e.target.value })} /></Field>
          <Field label="Adresse"><TextInput value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} /></Field>
          <Field label="CIN"><TextInput value={form.cin} onChange={(e) => setForm({ ...form, cin: e.target.value })} /></Field>
          <Field label="Mutuelle">
            <Select value={form.mutuelle} onChange={(e) => setForm({ ...form, mutuelle: e.target.value })}>
              <option>Aucune</option>
              <option>CNSS</option>
              <option>CNOPS</option>
              <option>Privée</option>
            </Select>
          </Field>
          <Field label="Profession"><TextInput value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} /></Field>
          <Field label="CNSS"><TextInput value={form.cnss} onChange={(e) => setForm({ ...form, cnss: e.target.value })} /></Field>
          <Field label="CNOPS"><TextInput value={form.cnops} onChange={(e) => setForm({ ...form, cnops: e.target.value })} /></Field>
          <div className="sm:col-span-2">
            <Field label="Notes"><TextArea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-1">Créer le patient</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
