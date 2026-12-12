import { Link } from 'react-router-dom'
import { ArrowRight, Cpu, Award, HeartHandshake, Armchair, Star, ShieldCheck, CalendarCheck, Sparkles } from 'lucide-react'
import { useStore } from '../../lib/store'
import { formatDH, DOCTOR_NAME, DOCTOR_INITIALS } from '../../lib/format'

const WHY = [
  [Cpu, 'Technologie avancée', 'Imagerie numérique et outils de précision.'],
  [Award, 'Expertise reconnue', `Des soins assurés personnellement par le ${DOCTOR_NAME}.`],
  [HeartHandshake, 'Suivi personnalisé', 'Un plan de traitement adapté à chaque patient.'],
  [Armchair, 'Cabinet confortable', 'Un espace calme, pensé pour votre sérénité.'],
]

const SectionTitle = ({ eyebrow, title, sub, center = true }) => (
  <div className={`mb-10 ${center ? 'text-center' : ''}`}>
    <span className="eyebrow">{eyebrow}</span>
    <h2 className="display font-extrabold text-[28px] sm:text-[38px] text-ink mt-4 leading-tight">{title}</h2>
    {sub && <p className={`text-[14.5px] text-ink-soft mt-2 ${center ? 'max-w-lg mx-auto' : ''}`}>{sub}</p>}
  </div>
)

export default function Home() {
  const { state } = useStore()
  const doctor = state.dentists[0]

  return (
    <>
      {/* HERO */}
      <header className="relative px-5 sm:px-8 pt-10 sm:pt-16 max-w-[1180px] mx-auto">
        <div className="grid lg:grid-cols-[1.05fr_.95fr] gap-10 lg:gap-6 items-center">
          <div className="order-2 lg:order-1 text-center lg:text-left">
            <span className="eyebrow anim-up">Cabinet dentaire · {DOCTOR_NAME}</span>
            <h1 className="display font-extrabold leading-[1.03] text-[40px] sm:text-[56px] lg:text-[66px] text-ink mt-5 anim-up" style={{ '--d': '.08s' }}>
              Votre <span className="serif-accent gradient-text pr-1">sourire</span>,
              <br />
              notre priorité.
            </h1>
            <p className="mt-6 text-[16px] sm:text-[18px] max-w-md mx-auto lg:mx-0 text-ink-soft leading-relaxed anim-up" style={{ '--d': '.16s' }}>
              Des soins dentaires modernes, personnalisés et accessibles, au cœur de Casablanca.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start anim-up" style={{ '--d': '.24s' }}>
              <Link to="/appointment" className="btn-primary rounded-full px-8 py-4 font-semibold text-[15px] text-center inline-flex items-center justify-center gap-2">
                Prendre rendez-vous <ArrowRight size={17} />
              </Link>
              <Link to="/treatments" className="btn-secondary rounded-full px-8 py-4 font-semibold text-[15px] text-center">
                Découvrir nos soins
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 justify-center lg:justify-start text-[12.5px] text-ink-soft anim-up" style={{ '--d': '.32s' }}>
              <span className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-turquoise-deep" /> Sans compte requis</span>
              <span className="flex items-center gap-1.5"><CalendarCheck size={15} className="text-turquoise-deep" /> Réponse rapide</span>
              <span className="flex items-center gap-1.5"><Sparkles size={15} className="text-turquoise-deep" /> Soins personnalisés</span>
            </div>
          </div>

          <div className="order-1 lg:order-2 relative h-[340px] sm:h-[430px] lg:h-[500px] flex items-center justify-center">
            <div className="ring w-[300px] h-[300px] sm:w-[400px] sm:h-[400px]" />
            <div className="ring w-[220px] h-[220px] sm:w-[300px] sm:h-[300px]" style={{ animationDirection: 'reverse', animationDuration: '45s' }} />
            <div className="absolute w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(20,184,166,0.2), transparent 70%)', filter: 'blur(10px)' }} />
            <div className="absolute w-[220px] h-[220px] rounded-full -right-4 top-4" style={{ background: 'radial-gradient(circle, rgba(255,220,203,0.6), transparent 70%)', filter: 'blur(6px)' }} />
            <div className="bubble w-5 h-5 left-2 top-10" style={{ animationDelay: '.2s' }} />
            <div className="bubble w-4 h-4 left-10 bottom-16" style={{ animationDelay: '.8s' }} />
            <div className="bubble w-3 h-3 right-12 top-24" style={{ animationDelay: '1.4s' }} />
            <img src="/tooth.png" alt="Dent 3D réaliste" className="tooth-float relative w-[230px] sm:w-[300px]" draggable="false" />
            <div className="glass rounded-2xl px-4 py-3 absolute left-0 top-6 float-slower">
              <div className="flex items-center gap-0.5 text-gold">{[...Array(5)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}</div>
              <p className="text-[19px] font-extrabold text-turquoise-deep mt-0.5">98%</p>
              <p className="text-[11px] text-ink-soft">Patients satisfaits</p>
            </div>
            <div className="glass rounded-2xl px-4 py-3 absolute right-0 bottom-8 float-slow flex items-center gap-3">
              <span className="w-10 h-10 rounded-full flex items-center justify-center text-[12px] font-bold text-white" style={{ background: doctor?.couleur || '#14B8A6' }}>{DOCTOR_INITIALS}</span>
              <div>
                <p className="text-[14px] font-extrabold text-ink leading-tight">{DOCTOR_NAME}</p>
                <p className="text-[11px] text-ink-soft">Chirurgien-dentiste</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* CHIFFRES */}
      <section className="px-5 sm:px-8 mt-16 max-w-[1180px] mx-auto">
        <div className="glass-strong rounded-[30px] p-6 sm:p-10 grid sm:grid-cols-3 gap-6 text-center">
          {[['15+', "Années d'expérience"], ['25 000+', 'Patients accompagnés'], ['98%', 'Taux de satisfaction']].map(([n, l]) => (
            <div key={l}>
              <p className="display text-[34px] sm:text-[40px] font-extrabold gradient-text">{n}</p>
              <p className="text-[13px] text-ink-soft mt-1">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TRAITEMENTS */}
      <section className="px-5 sm:px-8 mt-24 max-w-[1180px] mx-auto">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
          <div>
            <span className="eyebrow">Nos soins</span>
            <h2 className="display font-extrabold text-[28px] sm:text-[38px] text-ink mt-4">Nos traitements</h2>
            <p className="text-[14.5px] text-ink-soft mt-1">Des soins complets, du contrôle de routine à la chirurgie.</p>
          </div>
          <Link to="/treatments" className="text-[13.5px] font-semibold text-turquoise-deep inline-flex items-center gap-1.5 hover:gap-2.5 transition-all">
            Voir tous les soins <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {state.treatments.slice(0, 6).map((t, i) => (
            <Link key={t.id} to={`/treatments/${t.id}`} className="glass card-lift rounded-[26px] p-6 block anim-up" style={{ '--d': `${i * 0.06}s` }}>
              <span className="icon-tile mb-4"><Sparkles size={20} /></span>
              <h3 className="font-bold text-[17px]">{t.name}</h3>
              <p className="text-[13px] mt-1.5 text-ink-soft leading-relaxed">{t.description}</p>
              <p className="text-[14.5px] font-bold text-turquoise-deep mt-4 flex items-center justify-between">
                {formatDH(t.price)} <ArrowRight size={16} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* DOCTEUR */}
      <section className="px-5 sm:px-8 mt-24 max-w-[1180px] mx-auto">
        <SectionTitle eyebrow="Votre praticien" title={<>Rencontrez le <span className="serif-accent gradient-text">{DOCTOR_NAME}</span></>} />
        <Link to={`/dentists/${doctor?.id}`} className="glass-strong card-lift rounded-[32px] p-8 sm:p-10 flex flex-col sm:flex-row items-center gap-8 max-w-[820px] mx-auto">
          <div className="relative shrink-0">
            <div className="absolute inset-0 rounded-full blur-2xl opacity-60" style={{ background: 'radial-gradient(circle, #5EEAD4, transparent 70%)' }} />
            <div className="relative w-28 h-28 rounded-full flex items-center justify-center font-extrabold text-white text-[30px] display" style={{ background: 'linear-gradient(135deg,#2DD4BF,#0F766E)', boxShadow: '0 20px 40px rgba(15,118,110,.35), 0 0 0 6px rgba(255,255,255,.8)' }}>
              {DOCTOR_INITIALS}
            </div>
          </div>
          <div className="text-center sm:text-left">
            <h3 className="display font-extrabold text-[26px] text-ink">{DOCTOR_NAME}</h3>
            <p className="text-[14px] text-turquoise-deep font-semibold mt-0.5">{doctor?.specialite}</p>
            <p className="text-[14px] text-ink-soft mt-3 leading-relaxed">
              Une approche attentive et personnalisée, des techniques modernes et une écoute sincère : chaque patient est suivi du premier rendez-vous jusqu'au résultat final.
            </p>
            <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-turquoise-deep mt-4">Découvrir <ArrowRight size={15} /></span>
          </div>
        </Link>
      </section>

      {/* POURQUOI NOUS */}
      <section className="px-5 sm:px-8 mt-24 max-w-[1180px] mx-auto">
        <SectionTitle eyebrow="Notre différence" title="Pourquoi nous choisir" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WHY.map(([Icon, title, desc], i) => (
            <div key={title} className="glass card-lift rounded-[26px] p-6 anim-up" style={{ '--d': `${i * 0.07}s` }}>
              <span className="icon-tile mb-4"><Icon size={21} /></span>
              <h3 className="font-bold text-[16px]">{title}</h3>
              <p className="text-[13px] mt-1.5 text-ink-soft leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TÉMOIGNAGES */}
      <section className="px-5 sm:px-8 mt-24 max-w-[1180px] mx-auto">
        <SectionTitle eyebrow="Témoignages" title="Ce que disent nos patients" />
        <div className="grid md:grid-cols-3 gap-5">
          {[
            ['Amina B.', "L'équipe m'a mis en confiance dès la première visite."],
            ['Youssef K.', 'Rendez-vous pris en 2 minutes, prise en charge rapide.'],
            ['Salma F.', 'Mes enfants adorent venir maintenant, un vrai changement.'],
          ].map(([name, text]) => (
            <div key={name} className="glass card-lift rounded-[26px] p-6">
              <div className="flex gap-0.5 text-gold">{[...Array(5)].map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div>
              <p className="text-[14.5px] mt-4 leading-relaxed text-ink">« {text} »</p>
              <div className="flex items-center gap-3 mt-5">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-mint to-turquoise flex items-center justify-center text-[12px] font-bold text-night">{name[0]}</span>
                <p className="text-[13px] font-semibold">{name}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 sm:px-8 mt-24 max-w-[860px] mx-auto">
        <SectionTitle eyebrow="FAQ" title="Questions fréquentes" />
        <div className="flex flex-col gap-3">
          {[
            ['Dois-je créer un compte pour prendre rendez-vous ?', 'Non. Vous pouvez appeler le cabinet, vous présenter à la réception, ou réserver en ligne sans créer de compte.'],
            ['Quels moyens de paiement acceptez-vous ?', 'Espèces, carte bancaire, virement et chèque, tous en dirhams marocains (DH).'],
            ['Traitez-vous les urgences dentaires ?', 'Oui, un créneau est réservé chaque jour pour les urgences.'],
          ].map(([q, a]) => (
            <details key={q} className="glass rounded-2xl p-5 group open:bg-white/90">
              <summary className="font-semibold text-[14.5px] cursor-pointer list-none flex items-center justify-between gap-3">
                {q}
                <span className="w-7 h-7 rounded-full bg-turquoise/10 text-turquoise-deep flex items-center justify-center text-[18px] leading-none shrink-0 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="text-[13.5px] text-ink-soft mt-3 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 sm:px-8 mt-24 max-w-[1180px] mx-auto">
        <div className="relative rounded-[40px] overflow-hidden px-6 sm:px-14 py-16 text-center" style={{ background: 'linear-gradient(135deg, #19C4B0, #0F766E 60%, #07494A)' }}>
          <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,255,255,.28), transparent 70%)' }} />
          <div className="absolute -right-10 -bottom-20 w-72 h-72 rounded-full" style={{ background: 'radial-gradient(circle, rgba(242,182,109,.35), transparent 70%)' }} />
          <img src="/tooth.png" alt="Dent 3D" className="tooth-float relative mx-auto mb-6 w-[90px]" style={{ filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.25))' }} draggable="false" />
          <h2 className="display font-extrabold text-[28px] sm:text-[38px] text-white relative">Prêt à retrouver le <span className="serif-accent">sourire</span> ?</h2>
          <p className="text-[15px] text-white/85 mt-3 max-w-md mx-auto relative">Prenez rendez-vous avec le {DOCTOR_NAME} en quelques clics, sans engagement.</p>
          <Link to="/appointment" className="relative inline-flex items-center gap-2 mt-8 rounded-full px-8 py-4 font-semibold text-[15px] transition-transform hover:-translate-y-0.5" style={{ background: 'white', color: 'var(--turquoise-deep)', boxShadow: '0 18px 40px rgba(0,0,0,.2)' }}>
            Prendre rendez-vous <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  )
}
