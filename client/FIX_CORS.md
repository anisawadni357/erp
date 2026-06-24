# 🔧 Guide de résolution du problème CORS

## Problème
```
Access to XMLHttpRequest at 'http://127.0.0.1:3003/api/users/login' 
from origin 'http://localhost:4200' has been blocked by CORS policy: 
Response to preflight request doesn't pass access control check: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## ✅ Solutions appliquées

### 1. Configuration CORS améliorée
- ✅ Ajout du package `cors` dans `package.json`
- ✅ Configuration CORS avec fonction de callback pour l'origine
- ✅ Handler explicite pour les requêtes OPTIONS (preflight)
- ✅ Logging amélioré pour déboguer

### 2. Vérifications nécessaires

#### ⚠️ IMPORTANT : Redémarrer le serveur
Le serveur **DOIT** être redémarré pour que les changements prennent effet.

```bash
# 1. Arrêter le serveur actuel (Ctrl+C)

# 2. Redémarrer le serveur
cd client
node app.js
```

#### ⚠️ Vérifier le port
Le serveur doit écouter sur le port **3003**. Vérifiez dans le fichier `.env` :

```env
PORT=3003
```

Si le fichier `.env` n'existe pas ou ne contient pas `PORT=3003`, le serveur utilisera le port par défaut **3000**.

#### ⚠️ Vérifier que le serveur écoute bien
Après le redémarrage, vous devriez voir dans la console :
```
🚀 Serveur lancé sur http://127.0.0.1:3003
```

## 🔍 Débogage

### Vérifier les logs du serveur
Quand vous faites une requête depuis `http://localhost:4200`, vous devriez voir dans la console du serveur :

```
[OPTIONS] /api/users/login - Origin: http://localhost:4200
[POST] /api/users/login - Origin: http://localhost:4200
```

### Tester avec curl
```bash
# Test de la requête OPTIONS (preflight)
curl -X OPTIONS http://127.0.0.1:3003/api/users/login \
  -H "Origin: http://localhost:4200" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -v

# Vous devriez voir dans les headers de réponse :
# Access-Control-Allow-Origin: http://localhost:4200
# Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
```

### Tester avec Postman
1. Créez une nouvelle requête POST vers `http://127.0.0.1:3003/api/users/login`
2. Ajoutez dans les headers :
   - `Origin: http://localhost:4200`
   - `Content-Type: application/json`
3. Ajoutez le body JSON avec `email` et `password`
4. Envoyez la requête

## 📝 Configuration actuelle

### Origines autorisées
- `http://localhost:4200` ✅
- `http://localhost:3000`
- `http://localhost:3003`
- `http://127.0.0.1:4200`
- `http://127.0.0.1:4000`

### Méthodes autorisées
- GET, POST, PUT, DELETE, PATCH, OPTIONS

### Headers autorisés
- Content-Type
- Authorization
- X-Requested-With
- Accept
- Origin

## 🚨 Si le problème persiste

### 1. Vérifier que le serveur est bien démarré
```bash
# Vérifier si le port 3003 est utilisé
netstat -ano | findstr :3003
```

### 2. Vérifier le firewall Windows
Le firewall Windows peut bloquer les connexions. Vérifiez que le port 3003 est autorisé.

### 3. Utiliser le gateway au lieu du port direct
Au lieu d'utiliser `http://127.0.0.1:3003/api/users/login`, utilisez :
```
http://127.0.0.1:4000/api/users/login
```

Le gateway a déjà une configuration CORS qui fonctionne.

### 4. Vérifier la configuration du frontend Angular
Assurez-vous que votre service Angular envoie bien les headers corrects :

```typescript
// Exemple de service Angular
import { HttpClient, HttpHeaders } from '@angular/common/http';

const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
  }),
  withCredentials: true // Si credentials: true dans CORS
};

this.http.post('http://127.0.0.1:3003/api/users/login', data, httpOptions)
  .subscribe(...);
```

## 📌 Notes importantes

1. **Le serveur DOIT être redémarré** après chaque modification de `app.js`
2. **Le port doit être 3003** dans le fichier `.env` ou défini lors du démarrage
3. **Les requêtes OPTIONS (preflight)** sont automatiquement gérées par le middleware CORS
4. **Le logging est activé** pour faciliter le débogage

