import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { LogoMark } from './Logo'
import { DOCTOR_NAME, DOCTOR_INITIALS } from '../../lib/format'

export default function Sidebar({ nav, brand = 'SMILECARE', open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-night/40 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside
        className={`sidebar fixed lg:sticky top-0 left-0 h-screen w-[256px] shrink-0 z-50 lg:z-0 rounded-r-[26px] lg:rounded-none p-4 flex flex-col transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-2 mt-1 mb-5">
          <div className="flex items-center gap-2.5">
            <LogoMark size={34} />
            <div className="leading-tight">
              <span className="block font-extrabold text-[14.5px] tracking-wide text-white">{brand}</span>
              <span className="block text-[10.5px] text-mint/80 tracking-widest uppercase">Cabinet dentaire</span>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden icon-btn bg-white/10 text-white" aria-label="Fermer le menu">
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto flex flex-col gap-0.5 pr-1 -mr-1">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <item.icon size={16} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-3 rounded-2xl p-3 flex items-center gap-3" style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.08)' }}>
          <span className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-night bg-gradient-to-br from-mint to-turquoise">{DOCTOR_INITIALS}</span>
          <div className="leading-tight min-w-0">
            <p className="text-[12.5px] font-semibold text-white truncate">{DOCTOR_NAME}</p>
            <p className="text-[10.5px] text-mint/75">Chirurgien-dentiste</p>
          </div>
        </div>
      </aside>
    </>
  )
}
