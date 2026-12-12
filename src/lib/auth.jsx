import { createContext, useContext, useEffect, useState } from 'react'
import { useStore } from './store'
import { request, setToken } from './api'

const SESSION_KEY = 'smilecare_session_v1'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { state, sync } = useStore()
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  }, [session])

  // Jeton expiré ou révoqué côté serveur => on déconnecte proprement
  useEffect(() => {
    const onUnauthorized = () => {
      setToken(null)
      setSession(null)
    }
    window.addEventListener('smilecare:unauthorized', onUnauthorized)
    return () => window.removeEventListener('smilecare:unauthorized', onUnauthorized)
  }, [])

  async function login(username, password, expectedRole) {
    try {
      const data = await request('/auth/login', { method: 'POST', body: { username, password, role: expectedRole }, auth: false })
      if (data.user.role !== expectedRole) return { ok: false, error: 'Identifiants incorrects.' }
      setToken(data.token)
      setSession({ id: data.user.id, role: data.user.role, username: data.user.username, nom: data.user.nom, prenom: data.user.prenom })
      await sync()
      return { ok: true }
    } catch (e) {
      if (!e.network) return { ok: false, error: e.message }
    }
    // Serveur injoignable : mode démo local (données du navigateur uniquement)
    const staff = state.staff.find(
      (s) => s.username.toLowerCase() === username.trim().toLowerCase() && s.password && s.password === password && s.role === expectedRole
    )
    if (!staff) return { ok: false, error: 'Serveur injoignable et identifiants locaux incorrects.' }
    setSession({ id: staff.id, role: staff.role, username: staff.username, nom: staff.nom, prenom: staff.prenom })
    return { ok: true }
  }

  function logout() {
    setToken(null)
    setSession(null)
    sync() // recharge uniquement les données publiques
  }

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
