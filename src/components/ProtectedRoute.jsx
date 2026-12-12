import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function ProtectedRoute({ role, children }) {
  const { session } = useAuth()

  if (!session || session.role !== role) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/assistant/login'} replace />
  }
  return children
}
