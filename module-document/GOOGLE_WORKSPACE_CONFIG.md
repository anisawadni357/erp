# Configuration Google Workspace pour utiliser l'email de l'utilisateur comme expéditeur

## Problème

Google Workspace/Gmail impose que le champ "From" corresponde à l'email utilisé pour l'authentification SMTP. Cela signifie que même si vous spécifiez un autre email dans le champ "From", Google Workspace le remplacera par l'email d'authentification.

## Solution : Configurer "Send As" dans Google Workspace

Pour permettre à un compte SMTP d'envoyer des emails au nom d'autres utilisateurs du domaine, vous devez configurer les permissions "Send As" dans Google Workspace.

### Étape 1 : Accéder à l'Admin Console Google Workspace

1. Connectez-vous à [admin.google.com](https://admin.google.com)
2. Accédez à **Apps** > **Google Workspace** > **Gmail**
3. Cliquez sur **Routing** ou **User settings**

### Étape 2 : Configurer les permissions "Send As"

#### Option A : Via l'interface Admin Console (Recommandé)

1. Allez dans **Apps** > **Google Workspace** > **Gmail** > **User settings**
2. Sélectionnez l'utilisateur qui enverra les emails (ex: `anis.awadni@netadvisor.tn`)
3. Dans la section **Send mail as**, ajoutez les autres utilisateurs du domaine
4. Pour chaque utilisateur ajouté, Google Workspace enverra un email de vérification

#### Option B : Via Gmail directement

1. L'utilisateur principal (`anis.awadni@netadvisor.tn`) doit se connecter à Gmail
2. Cliquez sur l'icône **Paramètres** (roue dentée) > **Voir tous les paramètres**
3. Allez dans l'onglet **Comptes et importation**
4. Dans la section **Envoyer des messages en tant que**, cliquez sur **Ajouter une autre adresse e-mail**
5. Entrez l'email de l'utilisateur (ex: `mouna.ketata@netadvisor.tn`)
6. Google Workspace enverra un email de vérification à cet utilisateur
7. Une fois vérifié, cet email peut être utilisé comme expéditeur

### Étape 3 : Configurer les permissions au niveau du domaine (Pour tous les utilisateurs)

Si vous voulez que tous les utilisateurs puissent envoyer au nom de tous les autres utilisateurs du domaine :

1. Allez dans **Apps** > **Google Workspace** > **Gmail** > **Routing**
2. Créez une règle de routage qui autorise l'envoi depuis n'importe quel email du domaine
3. Ou utilisez l'API Admin SDK pour configurer les permissions programmatiquement

### Étape 4 : Utiliser l'API Admin SDK (Option avancée)

Pour automatiser la configuration, vous pouvez utiliser l'API Admin SDK de Google :

```javascript
// Exemple avec l'API Admin SDK
const { google } = require('googleapis');

async function grantSendAsPermission(delegateEmail, sendAsEmail) {
    const auth = new google.auth.GoogleAuth({
        keyFile: 'path/to/service-account-key.json',
        scopes: ['https://www.googleapis.com/auth/gmail.settings.sharing']
    });

    const gmail = google.gmail({ version: 'v1', auth });
    
    await gmail.users.settings.sendAs.create({
        userId: delegateEmail,
        requestBody: {
            sendAsEmail: sendAsEmail,
            displayName: 'Nom de l\'utilisateur',
            isDefault: false
        }
    });
}
```

## Configuration dans le code

Une fois que les permissions "Send As" sont configurées dans Google Workspace, le code actuel devrait fonctionner. Le serveur SMTP acceptera l'email de l'utilisateur comme expéditeur.

### Variables d'environnement

Si vous voulez utiliser l'email de l'utilisateur comme email d'authentification (nécessite que tous les utilisateurs aient le même mot de passe SMTP) :

```env
USE_USER_EMAIL_AS_AUTH=true
```

**Note** : Cette option n'est pas recommandée car elle nécessite que tous les utilisateurs aient le même mot de passe SMTP, ce qui n'est pas sécurisé.

## Alternative : Utiliser l'API Gmail avec OAuth2

Pour une solution plus sécurisée, vous pouvez utiliser l'API Gmail avec OAuth2 pour chaque utilisateur :

1. Chaque utilisateur autorise l'application à envoyer des emails en son nom
2. L'application stocke les tokens OAuth2 de chaque utilisateur
3. L'application utilise le token OAuth2 de l'utilisateur pour envoyer l'email

Cette approche est plus complexe mais plus sécurisée et ne nécessite pas de configuration côté serveur.

## Vérification

Après avoir configuré les permissions "Send As", testez l'envoi d'email. Le champ "From" devrait maintenant afficher l'email de l'utilisateur au lieu de l'email d'authentification.

## Support

Si le problème persiste après avoir configuré les permissions "Send As", vérifiez :
1. Que les permissions sont correctement configurées dans Google Workspace
2. Que l'email de vérification a été confirmé
3. Que le serveur SMTP accepte les emails depuis cet utilisateur
4. Les logs du serveur SMTP pour voir les erreurs éventuelles
