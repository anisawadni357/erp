# API d'envoi d'email pour les documents

## Configuration requise

Avant d'utiliser l'API d'envoi d'email, configurez les variables d'environnement dans votre fichier `.env` :

```env
# Configuration Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@yourcompany.com
SMTP_SECURE=false

# Ou utilisez les variables alternatives
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_SECURE=false
```

## Endpoint

### POST /api/documents/:id/send-email

Envoie un document par email.

**Paramètres URL :**
- `id` : ID du document à envoyer

**Body (JSON) :**
```json
{
  "to": "destinataire@example.com",
  "user_id": 4,
  "cc": "cc@example.com",
  "bcc": "bcc@example.com",
  "subject": "Sujet personnalisé",
  "message": "Message personnalisé à ajouter dans l'email",
  "from": "expediteur@example.com"
}
```

**Champs :**
- `to` (obligatoire) : Email du destinataire ou tableau d'emails
- `user_id` (obligatoire) : ID de l'utilisateur dans erp_user.users pour récupérer dynamiquement l'email de l'expéditeur
- `cc` (optionnel) : Email en copie carbone ou tableau d'emails
- `bcc` (optionnel) : Email en copie carbone cachée ou tableau d'emails
- `subject` (optionnel) : Sujet personnalisé (par défaut : "Document {ref} - {statut}")
- `message` (optionnel) : Message personnalisé à ajouter dans l'email
- `from` (optionnel) : Email de l'expéditeur (surcharge l'email récupéré depuis user_id)

**Exemple de requête :**
```bash
POST /api/documents/221/send-email
Content-Type: application/json

{
  "to": "client@example.com",
  "user_id": 4,
  "cc": ["manager@example.com", "accounting@example.com"],
  "subject": "Votre document DOC-26-3413",
  "message": "Veuillez trouver ci-joint votre document. N'hésitez pas à nous contacter pour toute question."
}
```

**Note importante :** L'adresse email de l'expéditeur est récupérée automatiquement depuis la table `users` dans la base de données `erp_user` en utilisant le `user_id` fourni. L'email sera formaté comme `"Prénom Nom" <email@example.com>` si le nom est disponible.

**Réponse en cas de succès (200) :**
```json
{
  "success": true,
  "message": "Email envoyé avec succès",
  "data": {
    "document_id": 221,
    "document_ref": "DOC-26-3413",
    "recipient": "client@example.com",
    "messageId": "<message-id@mail.gmail.com>",
    "accepted": ["client@example.com"],
    "rejected": []
  }
}
```

**Réponses d'erreur :**

400 - Bad Request :
```json
{
  "success": false,
  "message": "Le champ \"to\" (destinataire) est obligatoire"
}
```

ou

```json
{
  "success": false,
  "message": "Le champ \"user_id\" est obligatoire pour déterminer l'adresse email de l'expéditeur"
}
```

404 - Not Found :
```json
{
  "success": false,
  "message": "Document avec l'ID 221 introuvable"
}
```

500 - Server Error :
```json
{
  "success": false,
  "message": "Erreur lors de l'envoi de l'email",
  "error": "Error message details"
}
```

## Exemples d'utilisation

### Exemple 1 : Envoi simple
```bash
curl -X POST http://localhost:3006/api/documents/221/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "client@example.com",
    "user_id": 4
  }'
```

### Exemple 2 : Envoi avec plusieurs destinataires
```bash
curl -X POST http://localhost:3006/api/documents/221/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": ["client1@example.com", "client2@example.com"],
    "user_id": 4,
    "cc": "manager@example.com",
    "subject": "Document important"
  }'
```

### Exemple 3 : Envoi avec message personnalisé
```bash
curl -X POST http://localhost:3006/api/documents/221/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "client@example.com",
    "user_id": 4,
    "subject": "Votre facture",
    "message": "Bonjour, veuillez trouver ci-joint votre facture. Date d'échéance : 30 jours."
  }'
```

## Template d'email

L'email utilise le template `document-notification.hbs` qui inclut :
- Informations du document (référence, type, date, client/fournisseur)
- Montants (HT, TVA, TTC, Net à payer)
- Statut du document
- Liste des lignes du document (si disponibles)
- Note du document (si disponible)
- Message personnalisé (si fourni)

## Notes importantes

1. Assurez-vous que les variables d'environnement SMTP sont correctement configurées
2. Pour Gmail, vous devez utiliser un "App Password" et non votre mot de passe habituel
3. Le template email est en français par défaut
4. Les montants sont formatés avec le symbole €
5. Les dates sont formatées en français (DD/MM/YYYY)
