# Système d'authentification

## Fonctionnalités implémentées

### ✅ Contexte d'authentification (`AuthContext`)
- Gestion de l'état utilisateur
- Fonctions de connexion et déconnexion
- Gestion des sessions avec localStorage
- Expiration automatique des sessions (24h)
- Gestion des erreurs

### ✅ Page de connexion
- Formulaire de connexion avec validation
- Gestion des erreurs d'authentification
- États de chargement
- Redirection automatique si déjà connecté
- Compte de démonstration affiché

### ✅ Protection des routes
- Composant `ProtectedRoute` qui vérifie l'authentification
- Redirection vers `/login` si non authentifié
- Écran de chargement pendant la vérification

### ✅ Menu utilisateur
- Affichage du nom et email de l'utilisateur
- Menu déroulant avec options
- Bouton de déconnexion
- Accès rapide aux paramètres

### ✅ Gestion des sessions
- Stockage dans localStorage
- Expiration automatique après 24h
- Vérification au chargement de l'application
- Nettoyage automatique des sessions expirées

## Compte de démonstration

Pour tester l'authentification, utilisez :
- **Email:** `admin@chariow.com`
- **Mot de passe:** `admin123`

## Structure des fichiers

```
src/
├── context/
│   └── AuthContext.jsx          # Contexte d'authentification
├── components/
│   ├── ProtectedRoute.jsx       # Protection des routes
│   └── UserMenu.jsx             # Menu utilisateur avec déconnexion
└── pages/
    └── Login.jsx                # Page de connexion
```

## Utilisation

### Dans un composant

```jsx
import { useAuth } from '../context/AuthContext'

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth()
  
  if (!isAuthenticated) {
    return <div>Non connecté</div>
  }
  
  return (
    <div>
      <p>Bonjour {user.name}</p>
      <button onClick={logout}>Déconnexion</button>
    </div>
  )
}
```

### Protection d'une route

```jsx
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

## Prochaines étapes

Pour intégrer avec une vraie API :

1. Modifier la fonction `login` dans `AuthContext.jsx`
2. Remplacer la simulation par un appel API réel
3. Gérer les tokens JWT si nécessaire
4. Ajouter la gestion des refresh tokens

Exemple d'intégration API :

```jsx
const login = async (email, password) => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    
    if (!response.ok) {
      throw new Error('Erreur de connexion')
    }
    
    const data = await response.json()
    // Sauvegarder les données utilisateur et token
    // ...
  } catch (error) {
    // Gérer l'erreur
  }
}
```

