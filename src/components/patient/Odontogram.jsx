import { useState } from 'react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH, todayISO } from '../../lib/format'
import Modal from '../ui/Modal'
import { Field, Select, TextArea, TextInput } from '../ui/Field'

const QUADRANTS = {
  '1': [18, 17, 16, 15, 14, 13, 12, 11],
  '2': [21, 22, 23, 24, 25, 26, 27, 28],
  '4': [48, 47, 46, 45, 44, 43, 42, 41],
  '3': [31, 32, 33, 34, 35, 36, 37, 38],
}

const STATUS_OPTIONS = [
  { value: 'sain', label: 'Saine', color: '#FFFFFF', border: 'rgba(20,184,166,0.3)' },
  { value: 'carie', label: 'Carie', color: '#FCA5A5', border: '#DC2626' },
  { value: 'obture', label: 'Obturée', color: '#BFDBFE', border: '#2563EB' },
  { value: 'couronne', label: 'Couronne', color: '#FDE68A', border: '#D97706' },
  { value: 'implant', label: 'Implant', color: '#C7D2FE', border: '#4F46E5' },
  { value: 'bridge', label: 'Bridge', color: '#DDD6FE', border: '#7C3AED' },
  { value: 'devitalisee', label: 'Traitée (canal)', color: '#FBCFE8', border: '#DB2777' },
  { value: 'extraction', label: 'À extraire', color: '#FED7AA', border: '#EA580C' },
  { value: 'absente', label: 'Absente', color: '#E5E7EB', border: '#9CA3AF' },
  { value: 'surveiller', label: 'À surveiller', color: '#FEF3C7', border: '#CA8A04' },
]

function statusStyle(status) {
  return STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0]
}

export default function Odontogram({ patientId }) {
  const { state, dispatch, add, log } = useStore()
  const { session } = useAuth()
  const chart = state.odontogram[patientId] || {}
  const [activeTooth, setActiveTooth] = useState(null)
  const [form, setForm] = useState({ status: 'sain', notes: '', acteId: '', price: '' })

  function openTooth(num) {
    const existing = chart[String(num)]
    setForm({ status: existing?.status || 'sain', notes: existing?.notes || '', acteId: '', price: '' })
    setActiveTooth(num)
  }

  function save(e) {
    e.preventDefault()
    dispatch({
      type: 'SET_ODONTOGRAM_TOOTH',
      patientId,
      tooth: String(activeTooth),
      data: { status: form.status, notes: form.notes, date: todayISO() },
    })
    if (form.acteId) {
      const treatment = state.treatments.find((t) => t.id === form.acteId)
      add('procedures', {
        patientId,
        acteId: form.acteId,
        dents: [String(activeTooth)],
        price: form.price ? Number(form.price) : treatment?.price || 0,
        remise: 0,
        date: todayISO(),
        dentistId: state.dentists[0]?.id,
        status: 'Terminé',
        notes: form.notes,
      })
    }
    log(`${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`, `Mise à jour dent ${activeTooth}`)
    setActiveTooth(null)
  }

  function ToothRow({ nums, reverse }) {
    const list = reverse ? nums : nums
    return (
      <div className="flex gap-1.5">
        {list.map((n) => {
          const rec = chart[String(n)]
          const style = statusStyle(rec?.status)
          return (
            <button
              key={n}
              onClick={() => openTooth(n)}
              className="tooth-btn"
              style={{ background: style.color, borderColor: style.border }}
              title={`Dent ${n}`}
            >
              {n}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div>
      <div className="glass rounded-2xl p-5 overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="flex justify-between mb-2">
            <ToothRow nums={QUADRANTS['1']} />
            <ToothRow nums={QUADRANTS['2']} />
          </div>
          <div className="border-t my-2" style={{ borderColor: 'rgba(20,184,166,0.15)' }} />
          <div className="flex justify-between">
            <ToothRow nums={QUADRANTS['4']} />
            <ToothRow nums={QUADRANTS['3']} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-4">
        {STATUS_OPTIONS.map((s) => (
          <div key={s.value} className="flex items-center gap-1.5 text-[11.5px] text-ink-soft">
            <span className="w-3.5 h-3.5 rounded" style={{ background: s.color, border: `1.5px solid ${s.border}` }} />
            {s.label}
          </div>
        ))}
      </div>

      <Modal open={!!activeTooth} onClose={() => setActiveTooth(null)} title={`Dent n°${activeTooth}`}>
        <form onSubmit={save}>
          <Field label="Diagnostic / statut">
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Notes">
            <TextArea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <Field label="Associer un acte (optionnel)">
            <Select value={form.acteId} onChange={(e) => setForm({ ...form, acteId: e.target.value, price: state.treatments.find(t=>t.id===e.target.value)?.price || '' })}>
              <option value="">Aucun</option>
              {state.treatments.map((t) => (
                <option key={t.id} value={t.id}>{t.name} — {formatDH(t.price)}</option>
              ))}
            </Select>
          </Field>
          {form.acteId && (
            <Field label="Prix (DH)">
              <TextInput type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </Field>
          )}
          <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-2">Enregistrer</button>
        </form>
      </Modal>
    </div>
  )
}
