import { useMemo, useState } from 'react'
import { Plus, Phone } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH, formatDate, todayISO, DOCTOR_NAME } from '../../lib/format'
import PageHeader from '../ui/PageHeader'
import DataTable from '../ui/DataTable'
import Badge from '../ui/Badge'
import Modal from '../ui/Modal'
import { Field, Select, TextInput, TextArea } from '../ui/Field'

const STATUSES = ['Demandé', 'Confirmé', 'En attente', 'En consultation', 'Terminé', 'Annulé', 'Absent']
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']

const emptyForm = { patientId: '', patientName: '', telephone: '', dentistId: 'dent_1', treatmentId: '', date: todayISO(), time: '', notes: '' }

export default function Appointments() {
  const { state, add, update, isDoubleBooked, getDentist, getTreatment } = useStore()
  const { session } = useAuth()
  const actor = `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()

  const [statusFilter, setStatusFilter] = useState('Tous')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [patientMode, setPatientMode] = useState('existing')

  const rows = useMemo(() => {
    let list = [...state.appointments].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
    if (statusFilter !== 'Tous') list = list.filter((a) => a.status === statusFilter)
    return list
  }, [state.appointments, statusFilter])

  const availableSlots = useMemo(() => {
    if (!form.dentistId || !form.date) return SLOTS
    return SLOTS.filter((s) => !isDoubleBooked({ dentistId: form.dentistId, date: form.date, time: s }))
  }, [form.dentistId, form.date, isDoubleBooked])

  function handleCreate(e) {
    e.preventDefault()
    const treatment = state.treatments.find((t) => t.id === form.treatmentId)
    let patientName = form.patientName
    let telephone = form.telephone
    if (patientMode === 'existing' && form.patientId) {
      const p = state.patients.find((pp) => pp.id === form.patientId)
      patientName = `${p.prenom} ${p.nom}`
      telephone = p.telephone
    }
    add(
      'appointments',
      {
        patientId: patientMode === 'existing' ? form.patientId || null : null,
        patientName, telephone,
        dentistId: form.dentistId, treatmentId: form.treatmentId,
        date: form.date, time: form.time, duration: treatment?.duration || 30, price: treatment?.price || 0,
        status: 'Confirmé', source: 'reception', notes: form.notes,
      },
      actor, `Création rendez-vous — ${patientName}`
    )
    setModalOpen(false)
    setForm(emptyForm)
  }

  function setStatus(appt, status) {
    update('appointments', appt.id, { status }, actor, `Rendez-vous ${status.toLowerCase()} — ${appt.patientName}`)
  }

  return (
    <div>
      <PageHeader
        title="Rendez-vous"
        subtitle={`${state.appointments.length} rendez-vous au total`}
        actions={
          <button onClick={() => setModalOpen(true)} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <Plus size={15} /> Nouveau rendez-vous
          </button>
        }
      />

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-5 pb-1">
        {['Tous', ...STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className="px-3.5 py-2 rounded-full text-[12.5px] font-medium whitespace-nowrap"
            style={{ background: statusFilter === s ? 'var(--turquoise)' : 'rgba(20,184,166,0.08)', color: statusFilter === s ? 'white' : 'var(--ink-soft)' }}
          >
            {s}
          </button>
        ))}
      </div>

      <DataTable
        emptyLabel="Aucun rendez-vous."
        columns={[
          { key: 'patient', label: 'Patient', render: (a) => <span className="font-semibold">{a.patientName}</span> },
          { key: 'dentist', label: 'Dentiste', render: (a) => DOCTOR_NAME },
          { key: 'acte', label: 'Acte', render: (a) => getTreatment(a.treatmentId)?.name || '—' },
          { key: 'date', label: 'Date', render: (a) => formatDate(a.date) },
          { key: 'time', label: 'Heure' },
          { key: 'price', label: 'Prix', render: (a) => formatDH(a.price) },
          { key: 'status', label: 'Statut', render: (a) => <Badge>{a.status}</Badge> },
          {
            key: 'actions', label: '', render: (a) => (
              <div className="flex gap-1 flex-wrap justify-end">
                {a.status === 'Demandé' && <button onClick={() => setStatus(a, 'Confirmé')} className="text-[11px] px-2.5 py-1.5 rounded-full bg-turquoise/10 text-turquoise-deep font-medium">Confirmer</button>}
                {(a.status === 'Confirmé' || a.status === 'En attente') && <button onClick={() => setStatus(a, 'Terminé')} className="text-[11px] px-2.5 py-1.5 rounded-full bg-green-500/10 text-green-700 font-medium">Terminer</button>}
                {a.status !== 'Annulé' && a.status !== 'Terminé' && <button onClick={() => setStatus(a, 'Absent')} className="text-[11px] px-2.5 py-1.5 rounded-full bg-orange-500/10 text-orange-700 font-medium">Absent</button>}
                {a.status !== 'Annulé' && a.status !== 'Terminé' && <button onClick={() => setStatus(a, 'Annulé')} className="text-[11px] px-2.5 py-1.5 rounded-full bg-red-500/10 text-red-700 font-medium">Annuler</button>}
              </div>
            ),
          },
        ]}
        rows={rows}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nouveau rendez-vous" wide>
        <form onSubmit={handleCreate}>
          <div className="flex gap-2 mb-4">
            <button type="button" onClick={() => setPatientMode('existing')} className="px-3.5 py-2 rounded-full text-[12.5px] font-medium" style={{ background: patientMode === 'existing' ? 'var(--turquoise)' : 'rgba(20,184,166,0.08)', color: patientMode === 'existing' ? 'white' : 'var(--ink-soft)' }}>Patient existant</button>
            <button type="button" onClick={() => setPatientMode('new')} className="px-3.5 py-2 rounded-full text-[12.5px] font-medium" style={{ background: patientMode === 'new' ? 'var(--turquoise)' : 'rgba(20,184,166,0.08)', color: patientMode === 'new' ? 'white' : 'var(--ink-soft)' }}>Nouveau contact</button>
          </div>

          {patientMode === 'existing' ? (
            <Field label="Patient">
              <Select required value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                <option value="" disabled>Choisir un patient...</option>
                {state.patients.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom} — {p.telephone}</option>)}
              </Select>
            </Field>
          ) : (
            <div className="grid sm:grid-cols-2 gap-x-4">
              <Field label="Nom complet"><TextInput required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} /></Field>
              <Field label="Téléphone"><TextInput required value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} /></Field>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Dentiste">
              <Select required value={form.dentistId} onChange={(e) => setForm({ ...form, dentistId: e.target.value })}>
                <option value="" disabled>Choisir...</option>
                {state.dentists.map((d) => <option key={d.id} value={d.id}>{DOCTOR_NAME}</option>)}
              </Select>
            </Field>
            <Field label="Acte">
              <Select required value={form.treatmentId} onChange={(e) => setForm({ ...form, treatmentId: e.target.value })}>
                <option value="" disabled>Choisir...</option>
                {state.treatments.map((t) => <option key={t.id} value={t.id}>{t.name} — {formatDH(t.price)}</option>)}
              </Select>
            </Field>
            <Field label="Date"><TextInput type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })} /></Field>
            <Field label="Heure">
              <Select required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}>
                <option value="" disabled>Choisir un créneau...</option>
                {availableSlots.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Notes (optionnel)"><TextArea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>

          <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-2">Enregistrer le rendez-vous</button>
        </form>
      </Modal>
    </div>
  )
}
