# Guide pour tester sur téléphone mobile

## Méthode 1 : Utiliser le script dev:mobile (Recommandé)

1. **Lancez le serveur avec accès réseau :**
   ```bash
   npm run dev:mobile
   ```

2. **Trouvez votre adresse IP locale :**
   - **Windows :** Ouvrez PowerShell ou CMD et tapez :
     ```
     ipconfig
     ```
     Cherchez "Adresse IPv4" (généralement commence par 192.168.x.x ou 10.x.x.x)
   
   - **Exemple :** `192.168.1.100`

3. **Sur votre téléphone :**
   - Assurez-vous que votre téléphone est connecté au **même réseau WiFi** que votre ordinateur
   - Ouvrez le navigateur sur votre téléphone
   - Tapez dans la barre d'adresse : `http://192.168.1.100:5173`
     (Remplacez 192.168.1.100 par votre adresse IP)

## Méthode 2 : Utiliser le script dev normal

1. **Lancez le serveur :**
   ```bash
   npm run dev
   ```

2. **Vite affichera l'adresse réseau dans le terminal**, par exemple :
   ```
   ➜  Local:   http://localhost:5173/
   ➜  Network: http://192.168.1.100:5173/
   ```

3. **Utilisez l'adresse "Network"** sur votre téléphone

## Dépannage

### Le téléphone ne peut pas se connecter :
- ✅ Vérifiez que le téléphone et l'ordinateur sont sur le **même réseau WiFi**
- ✅ Vérifiez que le pare-feu Windows n'bloque pas le port 5173
- ✅ Essayez de désactiver temporairement le pare-feu pour tester

### Autoriser le port dans le pare-feu Windows :
1. Ouvrez "Pare-feu Windows Defender"
2. Cliquez sur "Paramètres avancés"
3. Règles de trafic entrant > Nouvelle règle
4. Port > TCP > 5173 > Autoriser la connexion

### Alternative : Utiliser ngrok (si le réseau ne fonctionne pas)
```bash
npx ngrok http 5173
```
Cela créera une URL publique que vous pourrez utiliser sur n'importe quel appareil.

