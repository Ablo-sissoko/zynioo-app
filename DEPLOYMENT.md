# Guide de déploiement sur cPanel

Ce guide explique comment déployer les deux projets sur un serveur cPanel.

## Structure des projets

- **Admin_Vente_en_ligne** : Application d'administration
- **vente_en_ligne** : Application de vente en ligne (frontend public)

## Prérequis

1. Les deux projets ont été buildés avec `npm run build`
2. Les dossiers `dist` sont prêts pour le déploiement
3. Accès à votre cPanel

## Instructions de déploiement

### Option 1 : Déploiement dans des sous-domaines

#### Pour Admin_Vente_en_ligne (ex: admin.votredomaine.com)

1. Connectez-vous à votre cPanel
2. Créez un sous-domaine `admin` (ou le nom de votre choix)
3. Accédez au gestionnaire de fichiers
4. Naviguez vers `public_html/admin` (ou le dossier du sous-domaine)
5. Uploadez **TOUS** les fichiers du dossier `Admin_Vente_en_ligne/dist/`
6. Assurez-vous que le fichier `.htaccess` est bien présent

#### Pour vente_en_ligne (ex: www.votredomaine.com ou votredomaine.com)

1. Dans cPanel, accédez au gestionnaire de fichiers
2. Naviguez vers `public_html` (ou le dossier racine de votre domaine)
3. Uploadez **TOUS** les fichiers du dossier `vente_en_ligne/dist/`
4. Assurez-vous que le fichier `.htaccess` est bien présent

### Option 2 : Déploiement dans des dossiers séparés

#### Pour Admin_Vente_en_ligne

1. Créez un dossier `admin` dans `public_html`
2. Uploadez tous les fichiers de `Admin_Vente_en_ligne/dist/` dans `public_html/admin/`
3. Accédez via : `https://votredomaine.com/admin`

#### Pour vente_en_ligne

1. Uploadez tous les fichiers de `vente_en_ligne/dist/` dans `public_html/`
2. Accédez via : `https://votredomaine.com`

## Configuration importante

### Fichier .htaccess

Les fichiers `.htaccess` sont déjà inclus dans les dossiers `dist/`. Ils permettent :
- Le routing SPA (Single Page Application) pour React Router
- La compression des fichiers
- La mise en cache des assets statiques

### Vérifications après déploiement

1. Vérifiez que les fichiers `.htaccess` sont bien uploadés
2. Testez les routes de l'application (navigation entre pages)
3. Vérifiez que les API calls fonctionnent correctement
4. Testez sur différents navigateurs

## Structure des fichiers à uploader

### Admin_Vente_en_ligne/dist/
```
dist/
├── .htaccess
├── index.html
└── assets/
    ├── index-*.css
    └── index-*.js
```

### vente_en_ligne/dist/
```
dist/
├── .htaccess
├── index.html
└── assets/
    ├── index-*.css
    └── index-*.js
```

## Notes importantes

- Les noms des fichiers dans `assets/` contiennent des hashs (ex: `index-DlbNsOcK.js`)
- Ne modifiez pas ces noms, ils sont générés automatiquement par Vite
- Le fichier `.htaccess` est essentiel pour le routing React Router
- Assurez-vous que `mod_rewrite` est activé sur votre serveur Apache

## Mise à jour

Pour mettre à jour les applications :

1. Rebuild les projets : `npm run build`
2. Re-uploader les fichiers du dossier `dist/` sur le serveur
3. Vider le cache du navigateur si nécessaire

