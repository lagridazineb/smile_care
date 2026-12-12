import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { LogoMark } from '../layout/Logo'

const links = [
  { to: '/', label: 'Accueil' },
  { to: '/about', label: 'À propos' },
  { to: '/treatments', label: 'Soins' },
  { to: '/dentists', label: 'Notre docteur' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="sticky top-0 z-50 flex justify-center px-4 pt-3.5">
        <nav className="glass-strong w-full max-w-[1180px] rounded-full py-2.5 pl-5 pr-2.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark size={32} />
            <span className="font-extrabold tracking-tight text-[16.5px] text-ink">SMILECARE</span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className="nav-link">
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link to="/appointment" className="btn-primary hidden sm:inline-flex items-center rounded-full px-5 py-2.5 text-[13.5px] font-semibold">
              Prendre rendez-vous
            </Link>
            <button
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center bg-turquoise/10"
              aria-label="Menu"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-x-4 top-[74px] z-40">
          <div className="glass-strong rounded-3xl p-5 flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="nav-link !text-[16px] py-3">
                {l.label}
              </NavLink>
            ))}
            <Link to="/appointment" onClick={() => setOpen(false)} className="btn-primary text-center rounded-full py-3 mt-2 font-semibold">
              Prendre rendez-vous
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
