# API d'envoi d'email - Module Client

## Endpoint

### POST /api/clients/:id/send-email

Envoie les informations d'un client par email en utilisant l'email de l'utilisateur comme expéditeur.

## Paramètres

### URL Parameters
- `id` (obligatoire) : ID du client à envoyer par email

### Body Parameters
- `to` (obligatoire) : Email(s) du destinataire. Peut être une chaîne ou un tableau d'emails
- `user_id` (obligatoire) : ID de l'utilisateur expéditeur. L'email de cet utilisateur sera utilisé comme expéditeur
- `cc` (optionnel) : Email(s) en copie. Peut être une chaîne ou un tableau d'emails
- `bcc` (optionnel) : Email(s) en copie cachée. Peut être une chaîne ou un tableau d'emails
- `subject` (optionnel) : Sujet de l'email. Par défaut : "Informations client - {nom_client}"
- `message` (optionnel) : Message personnalisé à inclure dans l'email
- `from` (optionnel) : Email expéditeur personnalisé (non recommandé si user_id est fourni)

## Exemple de requête

```json
POST /api/clients/1/send-email
Content-Type: application/json

{
  "to": "client@example.com",
  "user_id": 1,
  "cc": "manager@example.com",
  "subject": "Informations de votre compte",
  "message": "Bonjour, veuillez trouver ci-joint les informations de votre compte client."
}
```

## Réponse en cas de succès

```json
{
  "success": true,
  "message": "Email envoyé avec succès",
  "data": {
    "client_id": 1,
    "client_name": "John Doe",
    "recipient": "client@example.com",
    "messageId": "<message-id@mail.gmail.com>",
    "accepted": ["client@example.com"],
    "rejected": [],
    "sender_info": {
      "intended_sender": "user@example.com",
      "actual_sender": "user@example.com",
      "reply_to": "user@example.com",
      "note": "L'email de l'utilisateur est utilisé comme expéditeur."
    }
  }
}
```

## Réponse en cas d'erreur

### Erreur de validation
```json
{
  "success": false,
  "message": "Le champ \"to\" (destinataire) est obligatoire"
}
```

### Client introuvable
```json
{
  "success": false,
  "message": "Client avec l'ID 1 introuvable"
}
```

### Utilisateur introuvable
```json
{
  "success": false,
  "message": "Utilisateur avec l'ID 1 introuvable dans la base de données erp_user.users"
}
```

## Notes importantes

1. **user_id obligatoire** : Le paramètre `user_id` est obligatoire pour déterminer l'adresse email de l'expéditeur. L'email de l'utilisateur sera récupéré depuis la base de données `erp_user.users`.

2. **Configuration Google Workspace** : Si vous utilisez Google Workspace/Gmail et que l'email de l'utilisateur est différent de l'email d'authentification SMTP, vous devez configurer les permissions "Send As" dans Google Workspace. Voir `GOOGLE_WORKSPACE_CONFIG.md` pour plus d'informations.

3. **Template email** : L'email utilise le template `client-notification.hbs` situé dans `views/email/`. Assurez-vous que ce template existe.

4. **Informations incluses** : L'email inclut les informations suivantes du client :
   - Nom/Entreprise
   - Type (Individuel/Professionnel)
   - Identifiant unique
   - Email
   - Téléphones
   - Adresses
   - Emails multiples
   - Message personnalisé (si fourni)

## Exemple avec cURL

```bash
curl -X POST http://localhost:4000/api/clients/1/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "client@example.com",
    "user_id": 1,
    "cc": "manager@example.com",
    "subject": "Informations de votre compte",
    "message": "Bonjour, veuillez trouver ci-joint les informations de votre compte client."
  }'
```

## Exemple avec JavaScript (fetch)

```javascript
const response = await fetch('http://localhost:4000/api/clients/1/send-email', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    to: 'client@example.com',
    user_id: 1,
    cc: 'manager@example.com',
    subject: 'Informations de votre compte',
    message: 'Bonjour, veuillez trouver ci-joint les informations de votre compte client.'
  })
});

const result = await response.json();
console.log(result);
```
