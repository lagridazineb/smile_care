import { Link, Navigate, useParams } from 'react-router-dom'
import { Award, HeartHandshake, Cpu, ArrowRight } from 'lucide-react'
import { useStore } from '../../lib/store'
import { DOCTOR_NAME, DOCTOR_INITIALS } from '../../lib/format'

export default function DentistDetail() {
  const { id } = useParams()
  const { state } = useStore()
  const dentist = state.dentists.find((d) => d.id === id) || state.dentists[0]

  if (!dentist) return <Navigate to="/" replace />

  return (
    <section className="px-5 sm:px-8 pt-12 pb-10 max-w-[860px] mx-auto text-center">
      <div className="relative w-32 h-32 mx-auto anim-up">
        <div className="absolute inset-0 rounded-full blur-2xl opacity-70" style={{ background: 'radial-gradient(circle, #5EEAD4, transparent 70%)' }} />
        <div className="relative w-32 h-32 rounded-full flex items-center justify-center font-extrabold text-white text-[36px] display" style={{ background: 'linear-gradient(135deg,#2DD4BF,#0F766E)', boxShadow: '0 24px 50px rgba(15,118,110,.35), 0 0 0 8px rgba(255,255,255,.8)' }}>
          {DOCTOR_INITIALS}
        </div>
      </div>
      <h1 className="display font-extrabold text-[32px] sm:text-[44px] text-ink mt-6 anim-up" style={{ '--d': '.08s' }}>{DOCTOR_NAME}</h1>
      <p className="eyebrow mt-3 anim-up" style={{ '--d': '.14s' }}>{dentist.specialite}</p>
      <p className="text-[15px] text-ink-soft mt-6 max-w-lg mx-auto leading-relaxed anim-up" style={{ '--d': '.2s' }}>
        Le {DOCTOR_NAME} accompagne chaque patient de SmileCare avec une approche attentive et personnalisée, du diagnostic jusqu'au suivi.
      </p>

      <div className="grid sm:grid-cols-3 gap-4 mt-10 text-left">
        {[
          [Award, 'Expérience', 'Plus de 15 ans de pratique.'],
          [Cpu, 'Techniques modernes', 'Imagerie numérique et précision.'],
          [HeartHandshake, 'Écoute', 'Un plan de soins adapté à vous.'],
        ].map(([Icon, t, d], i) => (
          <div key={t} className="glass card-lift rounded-[24px] p-5 anim-up" style={{ '--d': `${0.26 + i * 0.07}s` }}>
            <span className="icon-tile mb-3"><Icon size={20} /></span>
            <p className="font-bold text-[15px]">{t}</p>
            <p className="text-[12.5px] text-ink-soft mt-1">{d}</p>
          </div>
        ))}
      </div>

      <Link to={`/appointment?dentist=${dentist.id}`} className="btn-primary inline-flex items-center gap-2 rounded-full px-8 py-4 font-semibold text-[15px] mt-10">
        Prendre rendez-vous avec {DOCTOR_NAME} <ArrowRight size={17} />
      </Link>
    </section>
  )
}
