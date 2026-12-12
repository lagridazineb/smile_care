import { useState } from 'react'
import { Send } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDateTime, todayISO } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import Modal from '../../components/ui/Modal'
import { Field, Select, TextArea } from '../../components/ui/Field'
import EmptyState from '../../components/ui/EmptyState'

const TEMPLATES = {
  confirmation: 'Bonjour {patient}, votre rendez-vous du {date} à {heure} est confirmé. — SmileCare',
  rappel: 'Bonjour {patient}, nous vous rappelons votre rendez-vous le {date} à {heure}. — SmileCare',
  annulation: 'Bonjour {patient}, votre rendez-vous du {date} a été annulé. Contactez-nous pour reprogrammer. — SmileCare',
  paiement: 'Bonjour {patient}, un solde de {montant} DH reste à régler sur votre dossier. — SmileCare',
  suivi: 'Bonjour {patient}, merci de votre visite. N\'hésitez pas à nous contacter en cas de besoin. — SmileCare',
}

export default function Sms() {
  const { state, add } = useStore()
  const { session } = useAuth()
  const actor = `${session?.role === 'admin' ? 'Admin' : 'Assistante'} ${session?.prenom || ''}`.trim()
  const [modalOpen, setModalOpen] = useState(false)
  const [patientId, setPatientId] = useState('')
  const [template, setTemplate] = useState('confirmation')
  const [message, setMessage] = useState('')

  function openModal() {
    setPatientId('')
    setTemplate('confirmation')
    setMessage(TEMPLATES.confirmation)
    setModalOpen(true)
  }

  function send(e) {
    e.preventDefault()
    const patient = state.patients.find((p) => p.id === patientId)
    add('smsMessages', { patientId, telephone: patient?.telephone, message, date: new Date().toISOString(), sentBy: actor }, actor, `SMS envoyé à ${patient?.prenom} ${patient?.nom}`)
    setModalOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="SMS"
        subtitle="Envoyez des rappels et confirmations. Branchez un fournisseur SMS marocain réel en production."
        actions={
          <button onClick={openModal} className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <Send size={15} /> Envoyer un SMS
          </button>
        }
      />

      {state.smsMessages.length === 0 ? (
        <EmptyState label="Aucun SMS envoyé pour le moment." />
      ) : (
        <div className="glass rounded-2xl p-2">
          {[...state.smsMessages].reverse().map((s) => {
            const patient = state.patients.find((p) => p.id === s.patientId)
            return (
              <div key={s.id} className="flex justify-between items-start px-4 py-3 border-b last:border-0" style={{ borderColor: 'rgba(20,184,166,0.08)' }}>
                <div>
                  <p className="text-[13px] font-semibold">{patient?.prenom} {patient?.nom} · {s.telephone}</p>
                  <p className="text-[12.5px] text-ink-soft mt-0.5">{s.message}</p>
                </div>
                <span className="text-[11px] text-ink-soft whitespace-nowrap ml-3">{formatDateTime(s.date)}</span>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Envoyer un SMS">
        <form onSubmit={send}>
          <Field label="Patient">
            <Select required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="" disabled>Choisir un patient...</option>
              {state.patients.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom} — {p.telephone}</option>)}
            </Select>
          </Field>
          <Field label="Modèle">
            <Select value={template} onChange={(e) => { setTemplate(e.target.value); setMessage(TEMPLATES[e.target.value]) }}>
              <option value="confirmation">Confirmation de rendez-vous</option>
              <option value="rappel">Rappel de rendez-vous</option>
              <option value="annulation">Annulation</option>
              <option value="paiement">Rappel de paiement</option>
              <option value="suivi">Suivi post-visite</option>
            </Select>
          </Field>
          <Field label="Message">
            <TextArea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
          </Field>
          <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px] mt-2">Envoyer</button>
        </form>
      </Modal>
    </div>
  )
}
