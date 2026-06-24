# 🔧 Dépannage Gateway - Port 4000

## Problème : Le port 4000 ne fonctionne pas

### Vérifications à faire

#### 1. Vérifier que le gateway est démarré

```bash
# Aller dans le dossier gateway
cd gateway

# Démarrer le gateway
npm start
# ou
node app.js
```

Vous devriez voir :
```
✅ Gateway démarrée sur http://127.0.0.1:4000
```

#### 2. Vérifier que le port 4000 n'est pas déjà utilisé

**Windows :**
```powershell
netstat -ano | findstr :4000
```

Si vous voyez une ligne, notez le PID et arrêtez-le :
```powershell
taskkill /PID <PID> /F
```

**Linux/Mac :**
```bash
lsof -ti:4000
# Si un PID est affiché, arrêtez-le :
kill -9 <PID>
```

#### 3. Vérifier le fichier .env

Créez un fichier `.env` dans le dossier `gateway` avec :

```env
GATEWAY_PORT=4000
```

#### 4. Tester le gateway

Une fois démarré, testez :

```bash
# Test simple
curl http://127.0.0.1:4000/

# Devrait retourner : "Gateway API fonctionne"
```

#### 5. Vérifier les erreurs dans la console

Si le gateway ne démarre pas, vérifiez les erreurs dans la console :
- Erreur de port déjà utilisé
- Erreur de dépendances manquantes
- Erreur de configuration

#### 6. Installer les dépendances

Si nécessaire :
```bash
cd gateway
npm install
```

## Solutions courantes

### Port déjà utilisé
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill -9
```

### Dépendances manquantes
```bash
cd gateway
npm install
```

### Configuration .env manquante
Créez `gateway/.env` avec `GATEWAY_PORT=4000`



