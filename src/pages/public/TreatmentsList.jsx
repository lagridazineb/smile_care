import { Link } from 'react-router-dom'
import { useStore } from '../../lib/store'
import { formatDH } from '../../lib/format'

export default function TreatmentsList() {
  const { state } = useStore()

  return (
    <section className="px-5 sm:px-8 pt-12 pb-20 max-w-[1180px] mx-auto">
      <h1 className="display font-extrabold text-[32px] sm:text-[44px] text-ink text-center anim-up">Nos soins</h1>
      <p className="text-[14.5px] text-ink-soft text-center mt-2 max-w-lg mx-auto">
        Des soins conservateurs à la chirurgie implantaire, une prise en charge complète.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
        {state.treatments.map((t) => (
          <Link key={t.id} to={`/treatments/${t.id}`} className="glass card-lift rounded-[26px] p-6 block ">
            <span className="badge" style={{ background: 'rgba(20,184,166,0.12)', color: 'var(--turquoise-deep)' }}>{t.category}</span>
            <h3 className="font-bold text-[17px] mt-3">{t.name}</h3>
            <p className="text-[13px] mt-1.5 text-ink-soft leading-relaxed">{t.description}</p>
            <div className="flex items-center justify-between mt-4">
              <span className="text-[14px] font-semibold text-turquoise-deep">À partir de {formatDH(t.price)}</span>
              <span className="text-[12px] text-ink-soft">{t.duration} min</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
