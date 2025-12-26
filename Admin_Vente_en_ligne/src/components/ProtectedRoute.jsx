import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
  const { isAuthenticated, hasBoutique, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.25rem',
        color: '#64748b'
      }}>
        Chargement...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Si l'utilisateur n'a pas de boutique, rediriger vers la création
  if (!hasBoutique) {
    return <Navigate to="/create-boutique" replace />
  }

  return children
}

export default ProtectedRoute

