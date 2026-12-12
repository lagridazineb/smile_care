import { DOCTOR_NAME } from '../../lib/format'

export default function About() {
  return (
    <section className="px-5 sm:px-8 pt-12 pb-10 max-w-[900px] mx-auto text-center">
      <span className="eyebrow anim-up">À propos</span>
      <h1 className="display font-extrabold text-[32px] sm:text-[46px] text-ink mt-4 anim-up" style={{ '--d': '.06s' }}>
        Le cabinet <span className="serif-accent gradient-text">SmileCare</span>
      </h1>
      <p className="text-[15.5px] text-ink-soft mt-5 leading-relaxed max-w-2xl mx-auto anim-up" style={{ '--d': '.12s' }}>
        SmileCare est un cabinet dentaire moderne fondé sur une conviction simple : des soins de qualité doivent être accessibles,
        transparents et rassurants. Le {DOCTOR_NAME} accompagne chaque patient avec un plan de traitement personnalisé, dans un
        environnement pensé pour son confort.
      </p>
      <div className="grid sm:grid-cols-3 gap-5 mt-12">
        {[['15+', "Années d'expérience"], ['1', `Docteur : ${DOCTOR_NAME}`], ['25 000+', 'Patients accompagnés']].map(([n, l], i) => (
          <div key={l} className="glass card-lift rounded-[26px] p-7 anim-up" style={{ '--d': `${0.18 + i * 0.07}s` }}>
            <p className="display text-[34px] font-extrabold gradient-text">{n}</p>
            <p className="text-[13px] text-ink-soft mt-1">{l}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
