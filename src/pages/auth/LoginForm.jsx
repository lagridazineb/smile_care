import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ShieldCheck, CalendarCheck, Users, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { LogoMark } from '../../components/layout/Logo'
import { DOCTOR_NAME } from '../../lib/format'

const POINTS = [
  [CalendarCheck, 'Agenda et rendez-vous en temps réel'],
  [Users, 'Dossiers patients centralisés'],
  [ShieldCheck, 'Données protégées, accès par rôle'],
]

export default function LoginForm({ role, title, subtitle, placeholder, demo, redirect, altLink }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await login(username, password, role)
    setLoading(false)
    if (!res.ok) return setError(res.error)
    navigate(redirect)
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] relative">
      <div className="ambient" />

      {/* panneau de marque */}
      <aside className="sidebar hidden lg:flex flex-col justify-between p-12 relative overflow-hidden">
        <div className="ring w-[520px] h-[520px] -right-40 -top-40" style={{ borderColor: 'rgba(167,243,208,.18)' }} />
        <div className="ring w-[360px] h-[360px] -right-16 top-4" style={{ borderColor: 'rgba(167,243,208,.14)', animationDirection: 'reverse' }} />
        <div className="flex items-center gap-3 relative">
          <LogoMark size={40} />
          <span className="font-extrabold text-[20px] tracking-wide text-white">SMILECARE</span>
        </div>
        <div className="relative">
          <h2 className="display font-extrabold text-[40px] leading-[1.08] text-white">
            Le cabinet du <span className="serif-accent text-mint">{DOCTOR_NAME}</span>,
            <br />
            simplement bien géré.
          </h2>
          <ul className="mt-8 flex flex-col gap-4">
            {POINTS.map(([Icon, t]) => (
              <li key={t} className="flex items-center gap-3 text-[14.5px] text-white/80">
                <span className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/10 text-mint"><Icon size={17} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[12px] text-white/45 relative">© 2026 SmileCare</p>
      </aside>

      {/* formulaire */}
      <main className="flex items-center justify-center px-4 py-10">
        <div className="glass-strong anim-up rounded-[30px] p-8 sm:p-10 w-full max-w-[400px]">
          <div className="flex items-center gap-2.5 justify-center mb-6 lg:hidden">
            <LogoMark size={34} />
            <span className="font-extrabold text-[18px]">SMILECARE</span>
          </div>
          <h1 className="display font-extrabold text-[24px] text-ink">{title}</h1>
          <p className="text-[13.5px] text-ink-soft mt-1 mb-6">{subtitle}</p>

          <form onSubmit={handleSubmit}>
            <label className="block mb-3.5">
              <span className="block text-[12px] font-semibold text-ink-soft mb-1.5">Nom d'utilisateur</span>
              <input value={username} onChange={(e) => setUsername(e.target.value)} className="input-base !py-2.5" placeholder={placeholder} autoComplete="username" />
            </label>
            <label className="block mb-2">
              <span className="block text-[12px] font-semibold text-ink-soft mb-1.5">Mot de passe</span>
              <div className="relative">
                <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="input-base !py-2.5 !pr-10" placeholder="••••" autoComplete="current-password" />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft" aria-label="Afficher le mot de passe">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            {error && <p className="text-[12.5px] text-red-600 mt-2">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full rounded-full py-3 font-semibold text-[14.5px] mt-5">
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          {import.meta.env.VITE_DEMO_DATA === 'true' && (
            <p className="text-[11.5px] text-ink-soft text-center mt-5">
              Identifiants de démonstration : <b>{demo}</b> / <b>1234</b>
            </p>
          )}
          <p className="text-center mt-4">
            <Link to={altLink.to} className="text-[12.5px] text-turquoise-deep font-semibold">{altLink.label}</Link>
          </p>
          <p className="text-center mt-2">
            <Link to="/" className="text-[12px] text-ink-soft">← Retour au site</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
