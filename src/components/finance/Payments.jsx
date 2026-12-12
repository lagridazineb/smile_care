import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH, formatDate, todayISO } from '../../lib/format'
import PageHeader from '../ui/PageHeader'
import DataTable from '../ui/DataTable'
import Modal from '../ui/Modal'
import { Field, Select, TextInput, TextArea } from '../ui/Field'
import StatCard from '../ui/StatCard'

export default function Payments() {
  const { state, add, getPatient } = useStore()
  const { session } = useAuth()
  const actor = `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ patientId: '', montant: '', mode: 'Espèces', note: '' })

  const rows = [...state.payments].sort((a, b) => b.date.localeCompare(a.date))
  const totalToday = rows.filter((p) => p.date === todayISO()).reduce((s, p) => s + Number(p.montant), 0)
  const totalAll = rows.reduce((s, p) => s + Number(p.montant), 0)

  function handleCreate(e) {
    e.preventDefault()
    const patient = getPatient(form.patientId)
    add('payments', { patientId: form.patientId, date: todayISO(), mode: form.mode, montant: Number(form.montant), note: form.note }, actor, `Paiement reçu de ${patient?.prenom} ${patient?.nom}`)
    setModalOpen(false)
    setForm({ patientId: '', montant: '', mode: 'Espèces', note: '' })
  }

  return (
    <div>
      <PageHeader
        title="Paiements"
        subtitle="Chaque paiement met à jour automatiquement le solde du patient et les statistiques."
        actions={
          <button onClick={() => setModalOpen(true)} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <Plus size={15} /> Enregistrer un paiement
          </button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Reçu aujourd'hui" value={formatDH(totalToday)} />
        <StatCard label="Total enregistré" value={formatDH(totalAll)} tone="good" />
        <StatCard label="Nombre de paiements" value={rows.length} />
      </div>

      <DataTable
        emptyLabel="Aucun paiement enregistré."
        columns={[
          { key: 'patient', label: 'Patient', render: (p) => { const pt = getPatient(p.patientId); return pt ? `${pt.prenom} ${pt.nom}` : '—' } },
          { key: 'date', label: 'Date', render: (p) => formatDate(p.date) },
          { key: 'mode', label: 'Mode' },
          { key: 'montant', label: 'Montant', render: (p) => <span className="font-semibold text-turquoise-deep">{formatDH(p.montant)}</span> },
          { key: 'note', label: 'Note', render: (p) => p.note || '—' },
        ]}
        rows={rows}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Enregistrer un paiement">
        <form onSubmit={handleCreate}>
          <Field label="Patient">
            <Select required value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
              <option value="" disabled>Choisir un patient...</option>
              {state.patients.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>)}
            </Select>
          </Field>
          <Field label="Montant (DH)"><TextInput type="number" required value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} /></Field>
          <Field label="Mode de paiement">
            <Select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
              <option>Espèces</option><option>Carte bancaire</option><option>Virement</option><option>Chèque</option><option>Autre</option>
            </Select>
          </Field>
          <Field label="Note (optionnel)"><TextArea rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
          <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-2">Enregistrer</button>
        </form>
      </Modal>
    </div>
  )
}
