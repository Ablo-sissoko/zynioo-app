# Admin Vente en Ligne - Chariow

Interface d'administration pour la plateforme de vente en ligne Chariow.

## Structure du projet

```
Admin_Vente_en_ligne/
├── src/
│   ├── components/       # Composants réutilisables
│   │   ├── Header.jsx     # En-tête de l'admin
│   │   └── Sidebar.jsx    # Menu latéral
│   ├── layouts/          # Layouts de pages
│   │   └── AdminLayout.jsx
│   ├── pages/            # Pages principales
│   │   ├── Dashboard.jsx  # Tableau de bord
│   │   ├── Products.jsx  # Gestion des produits
│   │   ├── Orders.jsx    # Gestion des commandes
│   │   ├── Customers.jsx # Gestion des clients
│   │   ├── Settings.jsx  # Paramètres
│   │   └── Login.jsx     # Page de connexion
│   ├── App.jsx           # Composant principal avec routing
│   └── main.jsx          # Point d'entrée
├── package.json
└── vite.config.js
```

## Installation

```bash
npm install
```

## Démarrage

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3001`

## Pages disponibles

- `/login` - Page de connexion
- `/dashboard` - Tableau de bord
- `/products` - Gestion des produits
- `/orders` - Gestion des commandes
- `/customers` - Gestion des clients
- `/settings` - Paramètres

## Prochaines étapes

- [ ] Implémenter l'authentification
- [ ] Créer le tableau de bord avec statistiques
- [ ] Implémenter la gestion complète des produits
- [ ] Implémenter la gestion des commandes
- [ ] Ajouter la gestion des clients
- [ ] Configurer les paramètres

