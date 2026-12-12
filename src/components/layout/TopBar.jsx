import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Search, Bell, LogOut } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { useStore } from '../../lib/store'

export default function TopBar({ onMenuClick, basePath }) {
  const { session, logout } = useAuth()
  const { state, backend } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [userMenu, setUserMenu] = useState(false)

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    const patients = state.patients
      .filter((p) => `${p.nom} ${p.prenom} ${p.telephone} ${p.cin}`.toLowerCase().includes(q))
      .slice(0, 5)
      .map((p) => ({ type: 'Patient', label: `${p.prenom} ${p.nom}`, to: `${basePath}/patients/${p.id}` }))
    const appts = state.appointments
      .filter((a) => `${a.patientName}`.toLowerCase().includes(q))
      .slice(0, 5)
      .map((a) => ({ type: 'Rendez-vous', label: `${a.patientName} · ${a.date} ${a.time}`, to: `${basePath}/appointments` }))
    return [...patients, ...appts]
  }, [query, state, basePath])

  const notifCount = state.appointments.filter((a) => a.status === 'Demandé').length

  return (
    <div className="topbar sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center gap-3">
      <button onClick={onMenuClick} className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center bg-turquoise/10 text-turquoise-deep">
        <Menu size={18} />
      </button>

      <div className="relative flex-1 max-w-md">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un patient, rendez-vous..."
          className="input-base !rounded-full !pl-9 !pr-3 !py-2"
        />
        {results.length > 0 && (
          <div className="absolute top-11 left-0 right-0 glass-strong rounded-2xl p-2 max-h-72 overflow-y-auto">
            {results.map((r, i) => (
              <button
                key={i}
                onClick={() => {
                  navigate(r.to)
                  setQuery('')
                }}
                className="w-full text-left px-3 py-2 rounded-xl hover:bg-turquoise/10 text-[13px] flex items-center justify-between"
              >
                <span>{r.label}</span>
                <span className="text-[11px] text-ink-soft">{r.type}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span
          title={backend === 'online' ? 'Données synchronisées avec le serveur' : backend === 'offline' ? 'Serveur injoignable : données enregistrées dans ce navigateur uniquement' : 'Connexion au serveur…'}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold"
          style={{
            background: backend === 'online' ? 'rgba(34,197,94,.12)' : 'rgba(245,158,11,.14)',
            color: backend === 'online' ? '#15803D' : '#B45309',
          }}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${backend === 'checking' ? 'animate-pulse' : ''}`} style={{ background: 'currentColor' }} />
          {backend === 'online' ? 'Serveur connecté' : backend === 'offline' ? 'Mode local' : 'Connexion…'}
        </span>
        <button className="relative w-9 h-9 rounded-full flex items-center justify-center bg-turquoise/10">
          <Bell size={17} />
          {notifCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9.5px] flex items-center justify-center">
              {notifCount}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setUserMenu((v) => !v)}
            className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 bg-turquoise/10"
          >
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold bg-gradient-to-br from-turquoise to-turquoise-deep">
              {session?.prenom?.[0]}
              {session?.nom?.[0]}
            </div>
            <span className="text-[12.5px] font-semibold hidden sm:inline">{session?.prenom}</span>
          </button>
          {userMenu && (
            <div className="absolute right-0 top-11 glass-strong rounded-2xl p-2 w-44">
              <p className="px-3 py-1.5 text-[11.5px] text-ink-soft capitalize">{session?.role}</p>
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-turquoise/10 text-[13px] text-left"
              >
                <LogOut size={14} /> Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
