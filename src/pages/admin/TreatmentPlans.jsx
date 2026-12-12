import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH, formatDate, todayISO, uid } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import Modal from '../../components/ui/Modal'
import { Field, Select, TextInput } from '../../components/ui/Field'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'

export default function TreatmentPlans() {
  const { state, add, getPatient, getTreatment } = useStore()
  const { session } = useAuth()
  const actor = `Admin ${session?.prenom || ''}`.trim()

  const [modalOpen, setModalOpen] = useState(false)
  const [patientId, setPatientId] = useState('')
  const [items, setItems] = useState([])
  const [draft, setDraft] = useState({ dent: '', acteId: '', price: '' })

  function addItem() {
    if (!draft.dent || !draft.acteId) return
    const t = getTreatment(draft.acteId)
    setItems((its) => [...its, { id: uid('pi'), dent: draft.dent, acteId: draft.acteId, price: draft.price ? Number(draft.price) : t?.price || 0, status: 'À faire' }])
    setDraft({ dent: '', acteId: '', price: '' })
  }
  function removeItem(id) {
    setItems((its) => its.filter((i) => i.id !== id))
  }

  function savePlan(e) {
    e.preventDefault()
    const patient = getPatient(patientId)
    add('treatmentPlans', { patientId, createdAt: todayISO(), status: 'En cours', items }, actor, `Plan de traitement créé — ${patient?.prenom} ${patient?.nom}`)
    setModalOpen(false)
    setPatientId(''); setItems([])
  }

  return (
    <div>
      <PageHeader
        title="Plan de traitement"
        subtitle="Planifiez les actes à venir, dent par dent, pour chaque patient."
        actions={
          <button onClick={() => setModalOpen(true)} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <Plus size={15} /> Nouveau plan
          </button>
        }
      />

      {state.treatmentPlans.length === 0 ? (
        <EmptyState label="Aucun plan de traitement créé." />
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {state.treatmentPlans.map((plan) => {
            const patient = getPatient(plan.patientId)
            const total = plan.items.reduce((s, i) => s + i.price, 0)
            return (
              <div key={plan.id} className="glass rounded-2xl p-5">
                <div className="flex justify-between items-center mb-3">
                  <p className="font-semibold text-[14px]">{patient?.prenom} {patient?.nom}</p>
                  <Badge>{plan.status}</Badge>
                </div>
                <table className="data-table">
                  <thead><tr><th>Dent</th><th>Acte</th><th>Prix</th><th>Statut</th></tr></thead>
                  <tbody>
                    {plan.items.map((it) => (
                      <tr key={it.id}><td>{it.dent}</td><td>{getTreatment(it.acteId)?.name}</td><td>{formatDH(it.price)}</td><td><Badge>{it.status}</Badge></td></tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-right font-semibold text-[13px] mt-2">Total : {formatDH(total)}</p>
                <p className="text-[11px] text-ink-soft mt-1">Créé le {formatDate(plan.createdAt)}</p>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nouveau plan de traitement" wide>
        <form onSubmit={savePlan}>
          <Field label="Patient">
            <Select required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="" disabled>Choisir un patient...</option>
              {state.patients.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>)}
            </Select>
          </Field>

          <div className="glass rounded-2xl p-4 mb-4">
            <p className="font-semibold text-[13px] mb-3">Ajouter un élément</p>
            <div className="grid sm:grid-cols-4 gap-2">
              <TextInput placeholder="N° dent" value={draft.dent} onChange={(e) => setDraft({ ...draft, dent: e.target.value })} />
              <Select value={draft.acteId} onChange={(e) => setDraft({ ...draft, acteId: e.target.value })} className="sm:col-span-2">
                <option value="">Acte...</option>
                {state.treatments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
              <button type="button" onClick={addItem} className="btn-secondary rounded-xl text-[12.5px] font-semibold">Ajouter</button>
            </div>
          </div>

          {items.length > 0 && (
            <div className="glass rounded-2xl p-3 mb-4">
              {items.map((it) => (
                <div key={it.id} className="flex justify-between items-center py-1.5 text-[13px]">
                  <span>Dent {it.dent} · {getTreatment(it.acteId)?.name} · {formatDH(it.price)}</span>
                  <button type="button" onClick={() => removeItem(it.id)} className="text-red-500"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          )}

          <button type="submit" disabled={!patientId || items.length === 0} className="btn-primary w-full rounded-full py-3 font-semibold text-[14px]">
            Créer le plan
          </button>
        </form>
      </Modal>
    </div>
  )
}
