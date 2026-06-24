# Guide d'Authentification avec JWT Token

## 🔐 Génération du Token

Lors de la connexion via `POST /api/users/login`, le serveur retourne un token JWT dans le champ `_token`.

### Exemple de réponse de connexion :

```json
{
  "user": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "is_active": true,
    "stations": [...]
  },
  "_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJqb2huQGV4YW1wbGUuY29tIiwiaWF0IjoxNjE2MjM5MDIyfQ..."
}
```

## 🔒 Utilisation du Token

Le token peut être envoyé de plusieurs façons :

### 1. Header Authorization (Recommandé)
```javascript
headers: {
  'Authorization': 'Bearer <votre_token>'
}
```

### 2. Header personnalisé x-auth-token
```javascript
headers: {
  'x-auth-token': '<votre_token>'
}
```

### 3. Query Parameter
```
GET /api/users?token=<votre_token>
```

### 4. Body (moins sécurisé)
```json
{
  "_token": "<votre_token>",
  "autre_donnee": "..."
}
```

## 📝 Exemples d'utilisation

### Avec fetch (JavaScript)
```javascript
// Connexion
const loginResponse = await fetch('http://127.0.0.1:3000/api/users/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { user, _token } = await loginResponse.json();

// Utilisation du token pour une requête protégée
const protectedResponse = await fetch('http://127.0.0.1:3000/api/users', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${_token}`,
    'Content-Type': 'application/json'
  }
});
```

### Avec axios (JavaScript)
```javascript
import axios from 'axios';

// Connexion
const loginResponse = await axios.post('http://127.0.0.1:3000/api/users/login', {
  email: 'user@example.com',
  password: 'password123'
});

const { _token } = loginResponse.data;

// Configuration d'axios avec le token
axios.defaults.headers.common['Authorization'] = `Bearer ${_token}`;

// Requête protégée
const users = await axios.get('http://127.0.0.1:3000/api/users');
```

### Avec curl
```bash
# Connexion
curl -X POST http://127.0.0.1:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Utilisation du token
curl -X GET http://127.0.0.1:3000/api/users \
  -H "Authorization: Bearer <votre_token>"
```

## ⚙️ Configuration

### Variable d'environnement

Ajoutez dans votre fichier `.env` :

```env
JWT_SECRET=votre_secret_jwt_tres_securise_changez_en_production
```

**⚠️ Important :** Changez le secret JWT en production pour la sécurité !

### Durée de validité

Le token est valide pendant **7 jours** par défaut. Vous pouvez modifier cette durée dans `controllers/usersController.js` :

```javascript
const _token = jwt.sign(tokenPayload, jwtSecret, {
    expiresIn: '7d' // Changez ici : '1h', '24h', '30d', etc.
});
```

## 🛡️ Protection des Routes

Pour protéger une route, utilisez le middleware `authenticateToken` :

```javascript
const { authenticateToken } = require('../middleware/auth');

// Route protégée
router.get('/protected-route', authenticateToken, yourController);
```

Le middleware ajoute les informations de l'utilisateur dans `req.user` :

```javascript
exports.protectedRoute = async(req, res) => {
    // req.user contient : { id, email, first_name, last_name }
    const userId = req.user.id;
    const userEmail = req.user.email;
    // ...
};
```

## ❌ Gestion des Erreurs

Le middleware retourne des erreurs claires :

- **401 - Token manquant** : Aucun token fourni
- **401 - Token expiré** : Le token a expiré (session expirée)
- **401 - Token invalide** : Le token n'est pas valide

## 🔄 Rafraîchissement du Token

Pour l'instant, il n'y a pas de mécanisme de rafraîchissement automatique. L'utilisateur doit se reconnecter après expiration du token.

