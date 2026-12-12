/**
 * Client HTTP du backend SmileCare.
 * - En dev, Vite redirige /api vers http://localhost:4000 (voir vite.config.js).
 * - En production, le backend sert aussi le front : même origine, donc /api suffit.
 * - VITE_API_URL permet de pointer vers un backend hébergé ailleurs.
 */
const BASE = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'smilecare_token_v1'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token && auth) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    const err = new Error('Serveur injoignable')
    err.network = true
    throw err
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    /* corps vide ou non JSON */
  }

  // Pas de backend derrière (proxy en échec, ou index.html renvoyé par le fallback SPA) => mode local
  if ((res.ok && data === null) || [502, 503, 504].includes(res.status) || (res.status === 500 && data === null)) {
    const err = new Error('Serveur injoignable')
    err.network = true
    throw err
  }

  if (res.status === 404 && data === null) {
    const err = new Error("API introuvable : le serveur n'est pas déployé ou mal configuré (voir DEPLOIEMENT_VERCEL.md).")
    err.status = 404
    throw err
  }

  if (!res.ok) {
    if (res.status === 401 && token && auth) window.dispatchEvent(new Event('smilecare:unauthorized'))
    const err = new Error(data?.error || `Erreur ${res.status}`)
    err.status = res.status
    throw err
  }
  return data
}
