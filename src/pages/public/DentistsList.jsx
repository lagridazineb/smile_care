import { Navigate } from 'react-router-dom'
import { useStore } from '../../lib/store'

/** Le cabinet n'a qu'un seul docteur : on affiche directement sa page. */
export default function DentistsList() {
  const { state } = useStore()
  const d = state.dentists[0]
  return d ? <Navigate to={`/dentists/${d.id}`} replace /> : null
}
