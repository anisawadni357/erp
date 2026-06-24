# Guide de test de l'API d'envoi d'email

## ⚠️ Erreur JSON courante

Si vous obtenez l'erreur :
```
SyntaxError: Unexpected non-whitespace character after JSON at position X
```

Cela signifie que votre JSON n'est pas valide. **Utilisez toujours des guillemets doubles (`"`) et non des apostrophes (`'`)**.

## ✅ Exemples de JSON valides

### Exemple 1 : Envoi simple
```json
{
  "to": "client@example.com",
  "user_id": 4
}
```

### Exemple 2 : Avec CC et message
```json
{
  "to": "client@example.com",
  "user_id": 4,
  "cc": "manager@example.com",
  "subject": "Votre facture",
  "message": "Veuillez trouver ci-joint votre facture."
}
```

### Exemple 3 : Plusieurs destinataires
```json
{
  "to": ["client1@example.com", "client2@example.com"],
  "user_id": 4,
  "cc": "manager@example.com",
  "bcc": "archive@example.com"
}
```

## ❌ Erreurs courantes à éviter

### Erreur 1 : Utiliser des apostrophes au lieu de guillemets
```json
// ❌ INCORRECT
{
  'to': 'client@example.com'
}

// ✅ CORRECT
{
  "to": "client@example.com"
}
```

### Erreur 2 : Apostrophe à la fin
```json
// ❌ INCORRECT
{
  "to": "client@example.com"
}'

// ✅ CORRECT
{
  "to": "client@example.com"
}
```

### Erreur 3 : Virgule finale
```json
// ❌ INCORRECT
{
  "to": "client@example.com",
}

// ✅ CORRECT
{
  "to": "client@example.com"
}
```

## Test avec cURL

### Commande de base
```bash
curl -X POST http://localhost:3006/api/documents/221/send-email \
  -H "Content-Type: application/json" \
  -d '{"to":"client@example.com","user_id":4}'
```

### Avec plusieurs champs
```bash
curl -X POST http://localhost:3006/api/documents/221/send-email \
  -H "Content-Type: application/json" \
  -d "{\"to\":\"client@example.com\",\"user_id\":4,\"subject\":\"Votre document\",\"message\":\"Bonjour\"}"
```

### Avec un fichier JSON
Créez un fichier `test_email.json` :
```json
{
  "to": "client@example.com",
  "user_id": 4,
  "cc": "manager@example.com",
  "subject": "Votre facture",
  "message": "Veuillez trouver ci-joint votre facture."
}
```

Puis exécutez :
```bash
curl -X POST http://localhost:3006/api/documents/221/send-email \
  -H "Content-Type: application/json" \
  -d @test_email.json
```

## Test avec Postman

1. Méthode : **POST**
2. URL : `http://localhost:3006/api/documents/221/send-email`
3. Headers :
   - `Content-Type: application/json`
4. Body (raw JSON) :
```json
{
  "to": "client@example.com",
  "user_id": 4,
  "subject": "Votre document",
  "message": "Bonjour"
}
```

## Test avec JavaScript (fetch)

```javascript
fetch('http://localhost:3006/api/documents/221/send-email', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    to: 'client@example.com',
    user_id: 4,
    cc: 'manager@example.com',
    subject: 'Votre document',
    message: 'Bonjour, veuillez trouver ci-joint votre document.'
  })
})
```
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Erreur:', error));
```

## Test avec Axios

```javascript
const axios = require('axios');

axios.post('http://localhost:3006/api/documents/221/send-email', {
  to: 'client@example.com',
  user_id: 4,
  cc: 'manager@example.com',
  subject: 'Votre document',
  message: 'Bonjour, veuillez trouver ci-joint votre document.'
})
.then(response => {
  console.log('Succès:', response.data);
})
.catch(error => {
  console.error('Erreur:', error.response?.data || error.message);
});
```

## Vérification de la configuration email

Avant de tester, assurez-vous que votre fichier `.env` contient :

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@yourcompany.com
```

Pour Gmail, vous devez :
1. Activer l'authentification à deux facteurs
2. Générer un "App Password" depuis votre compte Google
3. Utiliser cet App Password dans `SMTP_PASS`
