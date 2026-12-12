import { useMemo, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useStore } from '../../lib/store'
import { formatDH, todayISO, DOCTOR_NAME } from '../../lib/format'
import { CheckCircle2 } from 'lucide-react'

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']

export default function Appointment() {
  const { state, bookPublic, isDoubleBooked } = useStore()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [treatmentId, setTreatmentId] = useState(params.get('treatment') || '')
  const dentistId = state.dentists[0]?.id || 'dent_1' // un seul docteur par cabinet
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [date, setDate] = useState(todayISO())
  const [time, setTime] = useState('')
  const [form, setForm] = useState({ nom: '', prenom: '', telephone: '', email: '', message: '' })
  const [done, setDone] = useState(false)

  const treatment = state.treatments.find((t) => t.id === treatmentId)

  const availableSlots = useMemo(() => {
    if (!dentistId || !date) return SLOTS
    return SLOTS.filter((s) => !isDoubleBooked({ dentistId, date, time: s }))
  }, [dentistId, date, isDoubleBooked])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setSending(true)
    const res = await bookPublic({
      patientId: null,
      patientName: `${form.prenom} ${form.nom}`.trim(),
      telephone: form.telephone,
      email: form.email,
      dentistId,
      treatmentId,
      date,
      time,
      duration: treatment?.duration || 30,
      price: treatment?.price || 0,
      status: 'Demandé',
      source: 'online',
      notes: form.message,
    })
    setSending(false)
    if (res.ok) setDone(true)
    else setError(res.error || "Impossible d'envoyer la demande.")
  }

  if (done) {
    return (
      <section className="px-5 sm:px-8 pt-16 pb-20 max-w-[560px] mx-auto text-center">
        <div className="glass-strong rounded-[28px] p-10">
          <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white" style={{ background: "linear-gradient(135deg,#2DD4BF,#0F766E)", boxShadow: "0 16px 34px rgba(15,118,110,.35)" }}><CheckCircle2 size={32} /></div>
          <h1 className="display font-extrabold text-[24px] text-ink">Demande envoyée !</h1>
          <p className="text-[14px] text-ink-soft mt-3">
            Votre demande de rendez-vous a bien été transmise à notre équipe. Nous vous contacterons au{' '}
            <b>{form.telephone}</b> pour confirmer le créneau.
          </p>
          <button onClick={() => navigate('/')} className="btn-primary rounded-full px-7 py-3 font-semibold text-[14.5px] mt-6">
            Retour à l'accueil
          </button>
        </div>
      </section>
    )
  }

  const steps = ['Soin', 'Date & heure', 'Vos informations']

  return (
    <section className="px-5 sm:px-8 pt-12 pb-20 max-w-[640px] mx-auto">
      <h1 className="display font-extrabold text-[30px] sm:text-[40px] text-ink text-center">Prendre <span className="serif-accent gradient-text">rendez-vous</span></h1>
      <p className="text-[13.5px] text-ink-soft text-center mt-2">Avec le {DOCTOR_NAME} · aucun compte n'est nécessaire.</p>

      <div className="flex items-center justify-center gap-2 mt-8 mb-8">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold"
              style={{
                background: step >= i + 1 ? 'linear-gradient(135deg,#14B8A6,#0F766E)' : 'rgba(20,184,166,0.12)',
                color: step >= i + 1 ? 'white' : 'var(--ink-soft)',
              }}
            >
              {i + 1}
            </div>
            {i < steps.length - 1 && <div className="w-6 h-[2px]" style={{ background: 'rgba(20,184,166,0.2)' }} />}
          </div>
        ))}
      </div>

      <div className="glass-strong rounded-[28px] p-6 sm:p-8">
        {step === 1 && (
          <div>
            <p className="font-semibold text-[15px] mb-4">Choisissez un soin</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {state.treatments.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTreatmentId(t.id)}
                  className="text-left rounded-2xl p-4 border"
                  style={{
                    borderColor: treatmentId === t.id ? 'var(--turquoise)' : 'rgba(20,184,166,0.2)',
                    background: treatmentId === t.id ? 'rgba(20,184,166,0.08)' : 'rgba(255,255,255,0.6)',
                  }}
                >
                  <p className="font-semibold text-[13.5px]">{t.name}</p>
                  <p className="text-[12px] text-ink-soft mt-1">{formatDH(t.price)} · {t.duration} min</p>
                </button>
              ))}
            </div>
            <div className="flex justify-end mt-6">
              <button disabled={!treatmentId} onClick={() => setStep(2)} className="btn-primary rounded-full px-6 py-2.5 font-semibold text-[14px]">
                Continuer
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="font-semibold text-[15px] mb-4">Choisissez une date et une heure</p>
            <label className="block mb-4">
              <span className="block text-[12.5px] font-semibold text-ink-soft mb-1.5">Date</span>
              <input
                type="date"
                min={todayISO()}
                value={date}
                onChange={(e) => { setDate(e.target.value); setTime('') }}
                className="input-base"
              />
            </label>
            <span className="block text-[12.5px] font-semibold text-ink-soft mb-1.5">Heure disponible</span>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {availableSlots.map((s) => (
                <button
                  key={s}
                  onClick={() => setTime(s)}
                  className="text-[12.5px] py-2.5 rounded-xl border"
                  style={{
                    borderColor: time === s ? 'transparent' : 'rgba(20,184,166,0.2)',
                    background: time === s ? 'linear-gradient(135deg,#14B8A6,#0F766E)' : 'transparent',
                    color: time === s ? 'white' : 'var(--ink)',
                  }}
                >
                  {s}
                </button>
              ))}
              {availableSlots.length === 0 && <p className="text-[12.5px] text-ink-soft col-span-full">Aucun créneau disponible ce jour-là.</p>}
            </div>
            <div className="flex justify-between mt-6">
              <button onClick={() => setStep(1)} className="btn-secondary rounded-full px-6 py-2.5 font-semibold text-[14px]">Retour</button>
              <button disabled={!time} onClick={() => setStep(3)} className="btn-primary rounded-full px-6 py-2.5 font-semibold text-[14px]">Continuer</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={submit}>
            <p className="font-semibold text-[15px] mb-4">Vos informations</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-ink-soft mb-1.5">Nom</span>
                <input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="input-base" />
              </label>
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-ink-soft mb-1.5">Prénom</span>
                <input required value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} className="input-base" />
              </label>
            </div>
            <label className="block mt-3">
              <span className="block text-[12.5px] font-semibold text-ink-soft mb-1.5">Téléphone</span>
              <input required value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} placeholder="06XX-XXXXXX" className="input-base" />
            </label>
            <label className="block mt-3">
              <span className="block text-[12.5px] font-semibold text-ink-soft mb-1.5">Email (optionnel)</span>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-base" />
            </label>
            <label className="block mt-3">
              <span className="block text-[12.5px] font-semibold text-ink-soft mb-1.5">Message (optionnel)</span>
              <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-base" />
            </label>

            <div className="rounded-2xl p-4 mt-4" style={{ background: 'rgba(20,184,166,0.06)' }}>
              <p className="text-[12.5px] text-ink-soft">Récapitulatif</p>
              <p className="text-[13.5px] font-semibold mt-1">{treatment?.name} · {date} à {time} · {DOCTOR_NAME}</p>
            </div>

            {error && <p className="text-[12.5px] text-red-600 mt-3">{error}</p>}
            <div className="flex justify-between mt-6">
              <button type="button" onClick={() => setStep(2)} className="btn-secondary rounded-full px-6 py-2.5 font-semibold text-[14px]">Retour</button>
              <button type="submit" disabled={sending} className="btn-primary rounded-full px-6 py-2.5 font-semibold text-[14px]">{sending ? 'Envoi…' : 'Envoyer la demande'}</button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
