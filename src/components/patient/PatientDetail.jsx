import { useState } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH, formatDate, todayISO, DOCTOR_NAME } from '../../lib/format'
import Badge from '../ui/Badge'
import Modal from '../ui/Modal'
import { Field, Select, TextInput, TextArea } from '../ui/Field'
import Odontogram from './Odontogram'
import EmptyState from '../ui/EmptyState'

const TABS = ['Actes', 'Paiements', 'Rendez-vous', 'Factures', 'Plan de traitement', 'Imagerie', 'Ordonnances', 'Feuilles de soins', 'Prothèses', 'Notes', 'Documents', 'Historique']

export default function PatientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { session } = useAuth()
  const { state, add, update, removePatient, patientProcedures, patientPayments, patientAppointments, patientTotals, getDentist, getTreatment } = useStore()
  const basePath = session?.role === 'admin' ? '/admin' : '/assistant'
  const patient = state.patients.find((p) => p.id === id)
  const [tab, setTab] = useState('Actes')
  const [payModal, setPayModal] = useState(false)
  const [payForm, setPayForm] = useState({ montant: '', mode: 'Espèces', note: '' })

  if (!patient) return <Navigate to={`${basePath}/patients`} replace />

  const totals = patientTotals(id)
  const procedures = patientProcedures(id)
  const payments = patientPayments(id)
  const appointments = patientAppointments(id)
  const plans = state.treatmentPlans.filter((p) => p.patientId === id)
  const invoices = state.invoices.filter((i) => i.patientId === id)
  const notes = state.notes.filter((n) => n.patientId === id)
  const documents = state.documents.filter((d) => d.patientId === id)
  const images = state.imaging.filter((i) => i.patientId === id)
  const prescriptions = state.prescriptions.filter((p) => p.patientId === id)
  const careSheets = state.careSheets.filter((c) => c.patientId === id)
  const prosthetics = state.prosthetics.filter((p) => p.patientId === id)
  const actor = `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()

  const nextAppt = appointments
    .filter((a) => a.date >= todayISO() && a.status !== 'Annulé')
    .sort((a, b) => a.date.localeCompare(b.date))[0]
  const lastVisit = appointments
    .filter((a) => a.status === 'Terminé')
    .sort((a, b) => b.date.localeCompare(a.date))[0]

  function registerPayment(e) {
    e.preventDefault()
    add('payments', { patientId: id, date: todayISO(), mode: payForm.mode, montant: Number(payForm.montant), note: payForm.note }, actor, `Paiement reçu de ${patient.prenom} ${patient.nom}`)
    setPayModal(false)
    setPayForm({ montant: '', mode: 'Espèces', note: '' })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => navigate(`${basePath}/patients`)} className="flex items-center gap-1.5 text-[13px] text-ink-soft">
          <ArrowLeft size={15} /> Retour aux patients
        </button>
        {session?.role === 'admin' && (
          <button
            onClick={() => {
              if (!confirm(`Supprimer définitivement ${patient.prenom} ${patient.nom} et toutes ses données (rendez-vous, actes, paiements) ?\n\nCette action est irréversible.`)) return
              removePatient(patient.id, `Admin ${session?.prenom}`, `Suppression du patient ${patient.prenom} ${patient.nom}`)
              navigate(`${basePath}/patients`)
            }}
            className="btn-danger rounded-full px-4 py-2 text-[12.5px] font-semibold flex items-center gap-1.5"
          >
            <Trash2 size={14} /> Supprimer le patient
          </button>
        )}
      </div>

      <div className="glass-strong rounded-[26px] p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-[20px] font-bold bg-gradient-to-br from-turquoise to-turquoise-deep">
              {patient.prenom[0]}{patient.nom[0]}
            </div>
            <div>
              <h1 className="font-extrabold text-[20px]">{patient.prenom} {patient.nom}</h1>
              <p className="text-[13px] text-ink-soft">{patient.telephone} · {patient.ville || '—'}</p>
              <div className="mt-1"><Badge>{patient.status}</Badge></div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-[11.5px] text-ink-soft">Dernière visite</p>
              <p className="text-[13px] font-semibold">{lastVisit ? formatDate(lastVisit.date) : '—'}</p>
            </div>
            <div>
              <p className="text-[11.5px] text-ink-soft">Prochain RDV</p>
              <p className="text-[13px] font-semibold">{nextAppt ? formatDate(nextAppt.date) : '—'}</p>
            </div>
            <div>
              <p className="text-[11.5px] text-ink-soft">Total payé</p>
              <p className="text-[13px] font-semibold text-turquoise-deep">{formatDH(totals.paid)}</p>
            </div>
            <div>
              <p className="text-[11.5px] text-ink-soft">Reste à payer</p>
              <p className="text-[13px] font-semibold" style={{ color: totals.remaining > 0 ? '#B45309' : '#15803D' }}>{formatDH(totals.remaining)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-6 pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-2 rounded-full text-[12.5px] font-medium whitespace-nowrap"
            style={{ background: tab === t ? 'var(--turquoise)' : 'rgba(20,184,166,0.08)', color: tab === t ? 'white' : 'var(--ink-soft)' }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Actes' && (
        <div>
          <p className="font-semibold text-[15px] mb-3">Odontogramme</p>
          <Odontogram patientId={id} />
          <p className="font-semibold text-[15px] mt-8 mb-3">Actes réalisés</p>
          {procedures.length === 0 ? (
            <EmptyState label="Aucun acte enregistré pour ce patient." />
          ) : (
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>Date</th><th>Acte</th><th>Dent(s)</th><th>Dentiste</th><th>Prix</th><th>Remise</th><th>Statut</th></tr></thead>
                <tbody>
                  {procedures.map((p) => (
                    <tr key={p.id}>
                      <td>{formatDate(p.date)}</td>
                      <td>{getTreatment(p.acteId)?.name}</td>
                      <td>{p.dents?.join(', ') || '—'}</td>
                      <td>{DOCTOR_NAME}</td>
                      <td>{formatDH(p.price)}</td>
                      <td>{formatDH(p.remise)}</td>
                      <td><Badge>{p.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'Paiements' && (
        <div>
          <div className="flex justify-end mb-3">
            <button onClick={() => setPayModal(true)} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
              <Plus size={15} /> Enregistrer un paiement
            </button>
          </div>
          {payments.length === 0 ? (
            <EmptyState label="Aucun paiement enregistré." />
          ) : (
            <div className="glass rounded-2xl overflow-x-auto">
              <table className="data-table">
                <thead><tr><th>Date</th><th>Mode</th><th>Montant</th><th>Note</th></tr></thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}><td>{formatDate(p.date)}</td><td>{p.mode}</td><td className="font-semibold text-turquoise-deep">{formatDH(p.montant)}</td><td>{p.note || '—'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="glass-strong rounded-2xl p-5 mt-4 grid grid-cols-3 gap-4 text-center max-w-md">
            <div><p className="text-[11.5px] text-ink-soft">Total dû</p><p className="font-bold text-[15px]">{formatDH(totals.total)}</p></div>
            <div><p className="text-[11.5px] text-ink-soft">Payé</p><p className="font-bold text-[15px] text-turquoise-deep">{formatDH(totals.paid)}</p></div>
            <div><p className="text-[11.5px] text-ink-soft">Reste</p><p className="font-bold text-[15px]" style={{ color: totals.remaining > 0 ? '#B45309' : '#15803D' }}>{formatDH(totals.remaining)}</p></div>
          </div>
        </div>
      )}

      {tab === 'Rendez-vous' && (
        appointments.length === 0 ? <EmptyState label="Aucun rendez-vous pour ce patient." /> : (
          <div className="glass rounded-2xl overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Heure</th><th>Dentiste</th><th>Acte</th><th>Statut</th></tr></thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}><td>{formatDate(a.date)}</td><td>{a.time}</td><td>{DOCTOR_NAME}</td><td>{getTreatment(a.treatmentId)?.name}</td><td><Badge>{a.status}</Badge></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'Factures' && (
        invoices.length === 0 ? <EmptyState label="Aucune facture pour ce patient." /> : (
          <div className="glass rounded-2xl overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Numéro</th><th>Date</th><th>Total</th></tr></thead>
              <tbody>
                {invoices.map((i) => (<tr key={i.id}><td>{i.number}</td><td>{formatDate(i.date)}</td><td>{formatDH(i.total)}</td></tr>))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'Plan de traitement' && (
        plans.length === 0 ? <EmptyState label="Aucun plan de traitement." /> : (
          plans.map((plan) => {
            const total = plan.items.reduce((s, it) => s + it.price, 0)
            return (
              <div key={plan.id} className="glass rounded-2xl p-5 mb-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="font-semibold text-[14px]">Plan du {formatDate(plan.createdAt)}</p>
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
                <p className="text-right font-semibold text-[13.5px] mt-3">Total : {formatDH(total)}</p>
              </div>
            )
          })
        )
      )}

      {tab === 'Imagerie' && (images.length === 0 ? <EmptyState label="Aucune image dans ce dossier." /> : (
        <div className="grid sm:grid-cols-3 gap-3">
          {images.map((img) => (<div key={img.id} className="glass rounded-2xl p-4"><p className="font-semibold text-[13px]">{img.type}</p><p className="text-[11.5px] text-ink-soft">{formatDate(img.date)}</p></div>))}
        </div>
      ))}

      {tab === 'Ordonnances' && (prescriptions.length === 0 ? <EmptyState label="Aucune ordonnance." /> : (
        prescriptions.map((p) => (<div key={p.id} className="glass rounded-2xl p-4 mb-2"><p className="font-semibold text-[13px]">{p.medication} — {p.dosage}</p><p className="text-[11.5px] text-ink-soft">{p.frequency} · {p.duration} · {formatDate(p.date)}</p></div>))
      ))}

      {tab === 'Feuilles de soins' && (careSheets.length === 0 ? <EmptyState label="Aucune feuille de soins." /> : (
        careSheets.map((c) => (<div key={c.id} className="glass rounded-2xl p-4 mb-2"><p className="font-semibold text-[13px]">{c.insurance}</p><p className="text-[11.5px] text-ink-soft">Total : {formatDH(c.total)} · {formatDate(c.date)}</p></div>))
      ))}

      {tab === 'Prothèses' && (prosthetics.length === 0 ? <EmptyState label="Aucune prothèse en cours." /> : (
        prosthetics.map((p) => (<div key={p.id} className="glass rounded-2xl p-4 mb-2 flex justify-between items-center"><div><p className="font-semibold text-[13px]">{p.type} — Dent {p.dent}</p><p className="text-[11.5px] text-ink-soft">{p.laboratoire}</p></div><Badge>{p.status}</Badge></div>))
      ))}

      {tab === 'Notes' && (notes.length === 0 ? <EmptyState label="Aucune note." /> : (
        notes.map((n) => (<div key={n.id} className="glass rounded-2xl p-4 mb-2"><p className="text-[13px]">{n.content}</p><p className="text-[11px] text-ink-soft mt-1">{formatDate(n.date)}</p></div>))
      ))}

      {tab === 'Documents' && (documents.length === 0 ? <EmptyState label="Aucun document." /> : (
        documents.map((d) => (<div key={d.id} className="glass rounded-2xl p-4 mb-2"><p className="font-semibold text-[13px]">{d.name}</p><p className="text-[11.5px] text-ink-soft">{d.category} · {formatDate(d.date)}</p></div>))
      ))}

      {tab === 'Historique' && (
        <div className="glass rounded-2xl p-2">
          {state.activityLog.filter((l) => l.action.includes(patient.nom) || l.action.includes(patient.prenom)).length === 0
            ? <EmptyState label="Aucun historique pour ce patient." />
            : state.activityLog.filter((l) => l.action.includes(patient.nom) || l.action.includes(patient.prenom)).map((l) => (
              <div key={l.id} className="flex justify-between px-4 py-3 border-b last:border-0" style={{ borderColor: 'rgba(20,184,166,0.08)' }}>
                <p className="text-[13px]">{l.action}</p>
                <p className="text-[11.5px] text-ink-soft">{formatDate(l.date)}</p>
              </div>
            ))}
        </div>
      )}

      <Modal open={payModal} onClose={() => setPayModal(false)} title="Enregistrer un paiement">
        <form onSubmit={registerPayment}>
          <div className="rounded-2xl p-4 mb-4" style={{ background: 'rgba(20,184,166,0.07)' }}>
            <p className="text-[12.5px] text-ink-soft">Reste à payer actuel</p>
            <p className="font-bold text-[18px] text-turquoise-deep">{formatDH(totals.remaining)}</p>
          </div>
          <Field label="Montant (DH)">
            <TextInput type="number" required value={payForm.montant} onChange={(e) => setPayForm({ ...payForm, montant: e.target.value })} />
          </Field>
          <Field label="Mode de paiement">
            <Select value={payForm.mode} onChange={(e) => setPayForm({ ...payForm, mode: e.target.value })}>
              <option>Espèces</option><option>Carte bancaire</option><option>Virement</option><option>Chèque</option><option>Autre</option>
            </Select>
          </Field>
          <Field label="Note (optionnel)">
            <TextArea rows={2} value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} />
          </Field>
          <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-2">Enregistrer le paiement</button>
        </form>
      </Modal>
    </div>
  )
}
