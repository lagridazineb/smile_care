import { useState } from 'react'
import { Plus, Printer } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH, formatDate, todayISO } from '../../lib/format'
import PageHeader from '../ui/PageHeader'
import DataTable from '../ui/DataTable'
import Modal from '../ui/Modal'
import { Field, Select, TextInput } from '../ui/Field'
import EmptyState from '../ui/EmptyState'

export default function Invoices() {
  const { state, add, getPatient, getTreatment, patientProcedures } = useStore()
  const { session } = useAuth()
  const actor = `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()

  const [modalOpen, setModalOpen] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [patientId, setPatientId] = useState('')
  const [selected, setSelected] = useState({})
  const [discount, setDiscount] = useState(0)

  const procedures = patientId ? patientProcedures(patientId) : []
  const selectedItems = procedures.filter((p) => selected[p.id])
  const subtotal = selectedItems.reduce((s, p) => s + p.price, 0)
  const total = Math.max(subtotal - Number(discount || 0), 0)

  function toggle(id) {
    setSelected((s) => ({ ...s, [id]: !s[id] }))
  }

  function generate(e) {
    e.preventDefault()
    const number = `FAC-${String(state.invoices.length + 1).padStart(4, '0')}`
    const patient = getPatient(patientId)
    add(
      'invoices',
      {
        number, patientId, date: todayISO(), discount: Number(discount || 0), total,
        items: selectedItems.map((p) => ({ name: getTreatment(p.acteId)?.name, price: p.price })),
      },
      actor, `Facture générée — ${patient?.prenom} ${patient?.nom} (${formatDH(total)})`
    )
    setModalOpen(false)
    setPatientId('')
    setSelected({})
    setDiscount(0)
  }

  return (
    <div>
      <PageHeader
        title="Factures"
        subtitle="Générées à partir des actes réalisés pour chaque patient."
        actions={
          <button onClick={() => setModalOpen(true)} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <Plus size={15} /> Générer une facture
          </button>
        }
      />

      <DataTable
        emptyLabel="Aucune facture générée."
        onRowClick={(row) => setViewing(row)}
        columns={[
          { key: 'number', label: 'Numéro', render: (i) => <span className="font-semibold">{i.number}</span> },
          { key: 'patient', label: 'Patient', render: (i) => { const p = getPatient(i.patientId); return p ? `${p.prenom} ${p.nom}` : '—' } },
          { key: 'date', label: 'Date', render: (i) => formatDate(i.date) },
          { key: 'total', label: 'Total', render: (i) => formatDH(i.total) },
        ]}
        rows={[...state.invoices].sort((a, b) => b.date.localeCompare(a.date))}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Générer une facture" wide>
        <form onSubmit={generate}>
          <Field label="Patient">
            <Select required value={patientId} onChange={(e) => { setPatientId(e.target.value); setSelected({}) }}>
              <option value="" disabled>Choisir un patient...</option>
              {state.patients.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>)}
            </Select>
          </Field>

          {patientId && (
            procedures.length === 0 ? (
              <EmptyState label="Aucun acte enregistré pour ce patient." />
            ) : (
              <div className="glass rounded-2xl p-3 mb-3 max-h-52 overflow-y-auto">
                {procedures.map((p) => (
                  <label key={p.id} className="flex items-center justify-between py-2 px-2 rounded-xl hover:bg-turquoise/5">
                    <span className="flex items-center gap-2 text-[13px]">
                      <input type="checkbox" checked={!!selected[p.id]} onChange={() => toggle(p.id)} />
                      {getTreatment(p.acteId)?.name}
                    </span>
                    <span className="text-[13px] font-semibold">{formatDH(p.price)}</span>
                  </label>
                ))}
              </div>
            )
          )}

          <Field label="Remise (DH)"><TextInput type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} /></Field>

          <div className="rounded-2xl p-4 mb-4" style={{ background: 'rgba(20,184,166,0.07)' }}>
            <div className="flex justify-between text-[13px]"><span>Sous-total</span><span>{formatDH(subtotal)}</span></div>
            <div className="flex justify-between text-[13px]"><span>Remise</span><span>-{formatDH(discount || 0)}</span></div>
            <div className="flex justify-between text-[15px] font-bold mt-1"><span>Total</span><span>{formatDH(total)}</span></div>
          </div>

          <button type="submit" disabled={selectedItems.length === 0} className="btn-primary w-full rounded-full py-3 font-semibold text-[14px]">
            Générer la facture
          </button>
        </form>
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.number || ''}>
        {viewing && (
          <div>
            <div id="invoice-print" className="p-2">
              <p className="font-extrabold text-[18px] text-turquoise-deep">SMILECARE</p>
              <p className="text-[12px] text-ink-soft">18 Boulevard Zerktouni, Casablanca · 0522-990011</p>
              <div className="flex justify-between mt-4 text-[13px]">
                <span>Facture {viewing.number}</span>
                <span>{formatDate(viewing.date)}</span>
              </div>
              <p className="text-[13px] mt-1">Patient : {getPatient(viewing.patientId)?.prenom} {getPatient(viewing.patientId)?.nom}</p>
              <div className="mt-4 border-t pt-3" style={{ borderColor: 'rgba(20,184,166,0.2)' }}>
                {viewing.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-[13px] py-1">
                    <span>{it.name}</span><span>{formatDH(it.price)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t mt-2 pt-2" style={{ borderColor: 'rgba(20,184,166,0.2)' }}>
                <div className="flex justify-between text-[13px]"><span>Remise</span><span>-{formatDH(viewing.discount)}</span></div>
                <div className="flex justify-between text-[15px] font-bold mt-1"><span>Total</span><span>{formatDH(viewing.total)}</span></div>
              </div>
            </div>
            <button onClick={() => window.print()} className="btn-secondary w-full rounded-full py-2.5 font-semibold text-[13.5px] mt-3 flex items-center justify-center gap-2">
              <Printer size={15} /> Imprimer / PDF
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}
