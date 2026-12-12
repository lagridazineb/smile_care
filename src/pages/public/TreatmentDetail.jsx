import { useParams, Link, Navigate } from 'react-router-dom'
import { useStore } from '../../lib/store'
import { formatDH, DOCTOR_NAME } from '../../lib/format'

export default function TreatmentDetail() {
  const { id } = useParams()
  const { state } = useStore()
  const treatment = state.treatments.find((t) => t.id === id)

  if (!treatment) return <Navigate to="/treatments" replace />

  return (
    <section className="px-5 sm:px-8 pt-12 pb-20 max-w-[800px] mx-auto">
      <span className="badge" style={{ background: 'rgba(20,184,166,0.12)', color: 'var(--turquoise-deep)' }}>{treatment.category}</span>
      <h1 className="display font-extrabold text-[28px] sm:text-[36px] text-ink mt-3">{treatment.name}</h1>
      <p className="text-[15px] text-ink-soft mt-3 leading-relaxed">{treatment.description}</p>

      <div className="glass-strong rounded-[24px] p-6 mt-8 grid sm:grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-[20px] font-extrabold text-turquoise-deep">{formatDH(treatment.price)}</p>
          <p className="text-[12px] text-ink-soft mt-1">Prix indicatif</p>
        </div>
        <div>
          <p className="text-[20px] font-extrabold text-ink">{treatment.duration} min</p>
          <p className="text-[12px] text-ink-soft mt-1">Durée moyenne</p>
        </div>
        <div>
          <p className="text-[20px] font-extrabold text-ink">{DOCTOR_NAME}</p>
          <p className="text-[12px] text-ink-soft mt-1">Votre praticien</p>
        </div>
      </div>

      <Link to={`/appointment?treatment=${treatment.id}`} className="btn-primary inline-flex rounded-full px-7 py-3.5 font-semibold text-[15px] mt-8">
        Prendre rendez-vous pour ce soin
      </Link>
    </section>
  )
}
