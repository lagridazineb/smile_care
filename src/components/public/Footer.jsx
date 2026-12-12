import { Link } from 'react-router-dom'
import { MapPin, Mail, Phone, Clock } from 'lucide-react'
import { LogoMark } from '../layout/Logo'
import { useStore } from '../../lib/store'
import { DOCTOR_NAME } from '../../lib/format'

export default function Footer() {
  const { state } = useStore()
  const c = state.clinicSettings
  const link = 'hover:text-white transition-colors'
  return (
    <footer className="px-5 sm:px-8 mt-24 max-w-[1180px] mx-auto pb-10">
      <div className="footer-dark rounded-[36px] p-8 sm:p-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark size={34} />
              <span className="font-extrabold text-[16px] text-white tracking-wide">SMILECARE</span>
            </div>
            <p className="text-[13px] mt-4 leading-relaxed text-white/65">
              Le cabinet du {DOCTOR_NAME} : des soins dentaires modernes, personnalisés et accessibles, dans un cadre pensé pour votre confort.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[13px] mb-4 text-white uppercase tracking-widest">Navigation</p>
            <div className="flex flex-col gap-2.5 text-[13.5px] text-white/65">
              <Link to="/" className={link}>Accueil</Link>
              <Link to="/about" className={link}>À propos</Link>
              <Link to="/treatments" className={link}>Nos soins</Link>
              <Link to="/dentists" className={link}>Notre docteur</Link>
              <Link to="/appointment" className={link}>Prendre rendez-vous</Link>
            </div>
          </div>
          <div>
            <p className="font-semibold text-[13px] mb-4 text-white uppercase tracking-widest">Soins</p>
            <div className="flex flex-col gap-2.5 text-[13.5px] text-white/65">
              {['Détartrage', 'Implantologie', 'Orthodontie', 'Esthétique dentaire'].map((t) => (
                <Link key={t} to="/treatments" className={link}>{t}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="font-semibold text-[13px] mb-4 text-white uppercase tracking-widest">Contact</p>
            <div className="flex flex-col gap-3 text-[13.5px] text-white/65">
              <p className="flex gap-2.5"><MapPin size={15} className="mt-0.5 shrink-0 text-mint" />{c.adresse}</p>
              <p className="flex gap-2.5"><Mail size={15} className="mt-0.5 shrink-0 text-mint" />{c.email}</p>
              <p className="flex gap-2.5"><Phone size={15} className="mt-0.5 shrink-0 text-mint" />{c.telephone}</p>
              <p className="flex gap-2.5"><Clock size={15} className="mt-0.5 shrink-0 text-mint" />{c.horaires}</p>
            </div>
          </div>
        </div>
        <div className="border-t mt-10 pt-6 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-white/50" style={{ borderColor: 'rgba(255,255,255,.1)' }}>
          <span>© 2026 SmileCare — {DOCTOR_NAME}. Tous droits réservés.</span>
          <span className="flex gap-4">
            <Link to="/admin/login" className="hover:text-white">Espace admin</Link>
            <Link to="/assistant/login" className="hover:text-white">Espace assistante</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
