import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [localError, setLocalError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const { login, isAuthenticated, error: authError } = useAuth()
  const navigate = useNavigate()

  // Rediriger si déjà connecté
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    setIsSubmitting(true)

    // Validation basique
    if (!email || !password) {
      setLocalError('Veuillez remplir tous les champs')
      setIsSubmitting(false)
      return
    }

    const result = await login(email, password)
    
    if (result.success) {
      navigate('/dashboard', { replace: true })
    } else {
      setLocalError(result.error || 'Erreur de connexion')
    }
    
    setIsSubmitting(false)
  }

  // Afficher l'erreur du contexte ou locale
  const displayError = authError || localError

  
  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>Chariow Admin</h1>
          <p>Connectez-vous à votre espace administrateur</p>
        </div>
        
        {displayError && (
          <div className="login-error">
            {displayError}
          </div>
        )}
        
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input 
              type="email" 
              id="email" 
              name="email" 
              placeholder="admin@chariow.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
              autoComplete="email"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input 
              type="password" 
              id="password" 
              name="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isSubmitting}
              autoComplete="current-password"
            />
          </div>
          
          <button 
            type="submit" 
            className="login-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="login-info">
          <p>Compte de démonstration :</p>
          <p><strong>Email:</strong> admin@chariow.com</p>
          <p><strong>Mot de passe:</strong> admin123</p>
        </div>
      </div>
    </div>
  )
}

export default Login
