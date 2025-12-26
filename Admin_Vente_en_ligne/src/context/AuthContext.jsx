import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

const AUTH_STORAGE_KEY = 'chariow_admin_auth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [boutique, setBoutique] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Vérifier si l'utilisateur est déjà connecté au chargement
  useEffect(() => {
    const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY)
    const storedBoutique = localStorage.getItem('user_boutique')
    
    if (storedAuth) {
      try {
        const authData = JSON.parse(storedAuth)
        // Vérifier si la session n'est pas expirée
        if (authData.expiresAt && new Date(authData.expiresAt) > new Date()) {
          setUser(authData.user)
        } else {
          // Session expirée, nettoyer
          localStorage.removeItem(AUTH_STORAGE_KEY)
        }
      } catch (error) {
        console.error('Error parsing stored auth:', error)
        localStorage.removeItem(AUTH_STORAGE_KEY)
      }
    }

    // Charger la boutique si elle existe
    if (storedBoutique) {
      try {
        const boutiqueData = JSON.parse(storedBoutique)
        setBoutique(boutiqueData)
      } catch (error) {
        console.error('Error parsing stored boutique:', error)
        localStorage.removeItem('user_boutique')
      }
    }
    
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      setError(null)
      setLoading(true)

      // TODO: Remplacer par un appel API réel
      // Simulation d'une requête API
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Validation des credentials (à remplacer par un appel API)
      if (email === 'admin@chariow.com' && password === 'admin123') {
        const userData = {
          id: 1,
          email: email,
          name: 'Administrateur',
          role: 'admin'
        }

        // Créer une session qui expire dans 24h
        const expiresAt = new Date()
        expiresAt.setHours(expiresAt.getHours() + 24)

        const authData = {
          user: userData,
          token: 'mock_token_' + Date.now(),
          expiresAt: expiresAt.toISOString()
        }

        // Sauvegarder dans localStorage
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData))
        setUser(userData)
        setLoading(false)
        return { success: true }
      } else {
        setLoading(false)
        setError('Email ou mot de passe incorrect')
        return { success: false, error: 'Email ou mot de passe incorrect' }
      }
    } catch (error) {
      setLoading(false)
      const errorMessage = error.message || 'Une erreur est survenue lors de la connexion'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    localStorage.removeItem('user_boutique')
    setUser(null)
    setBoutique(null)
    setError(null)
  }

  const updateUserBoutique = (boutiqueData) => {
    setBoutique(boutiqueData)
    localStorage.setItem('user_boutique', JSON.stringify(boutiqueData))
  }

  const isAuthenticated = !!user
  const hasBoutique = !!boutique

  return (
    <AuthContext.Provider value={{
      user,
      boutique,
      loading,
      error,
      login,
      logout,
      isAuthenticated,
      hasBoutique,
      updateUserBoutique
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

