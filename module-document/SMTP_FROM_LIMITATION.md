# Limitation du champ "De" (From) dans les emails

## Problème

Le serveur SMTP (`netadvisor.tn`) impose que le champ "De" (From) corresponde à l'email utilisé pour l'authentification (`anis.awadni@netadvisor.tn`). Même si le code définit correctement l'email de l'utilisateur (`mouna.ketata@netadvisor.tn`) comme expéditeur, le serveur SMTP remplace automatiquement ce champ par l'email d'authentification.

## Pourquoi cela se produit ?

C'est une mesure de sécurité courante sur les serveurs SMTP pour empêcher l'usurpation d'identité (email spoofing). Le serveur vérifie que l'email utilisé dans le champ `from` correspond à l'email utilisé pour l'authentification.

## Solutions possibles

### Solution 1 : Configurer le serveur SMTP (Recommandé)

Configurer le serveur SMTP pour autoriser l'envoi depuis n'importe quel email du domaine avec les mêmes credentials. Cela nécessite l'accès à la configuration du serveur SMTP.

**Pour Exchange Server :**
- Configurer les permissions "Send As" ou "Send on Behalf Of"
- Autoriser l'envoi depuis n'importe quel email du domaine

**Pour Postfix/Sendmail :**
- Configurer `smtp_generic_maps` pour mapper les emails du domaine
- Autoriser l'envoi depuis n'importe quel email du domaine avec les mêmes credentials

### Solution 2 : Utiliser un service d'email tiers

Utiliser un service d'email comme SendGrid, Mailgun, ou AWS SES qui permet d'envoyer depuis n'importe quel email avec une clé API.

**Avantages :**
- Pas de limitation sur le champ "From"
- Meilleure délivrabilité
- Analytics et tracking

**Inconvénients :**
- Coût supplémentaire
- Nécessite de migrer vers un nouveau service

### Solution 3 : Utiliser les credentials de chaque utilisateur

Stocker les credentials SMTP de chaque utilisateur et créer un transporteur pour chaque utilisateur.

**Avantages :**
- Fonctionne avec n'importe quel serveur SMTP
- L'email de l'utilisateur apparaît dans le champ "De"

**Inconvénients :**
- Moins sécurisé (nécessite de stocker les mots de passe)
- Plus complexe à gérer
- Nécessite que chaque utilisateur ait un compte SMTP

### Solution 4 : Utiliser le champ "Reply-To"

Utiliser le champ "Reply-To" pour que les réponses aillent au bon utilisateur. Le champ "De" restera l'email d'authentification, mais les réponses iront à l'utilisateur.

**Avantages :**
- Fonctionne avec n'importe quel serveur SMTP
- Les réponses vont au bon utilisateur

**Inconvénients :**
- Le champ "De" reste l'email d'authentification
- L'utilisateur ne voit pas son email dans le champ "De"

## Solution actuelle

Le code utilise actuellement :
- Le champ "From" avec l'email de l'utilisateur (mais le serveur SMTP le remplace)
- Le champ "Reply-To" avec l'email de l'utilisateur (pour que les réponses aillent au bon endroit)
- Des headers personnalisés (`X-Original-From`, `X-Sender`) pour indiquer l'expéditeur réel

## Recommandation

Pour résoudre complètement ce problème, il est recommandé de :
1. **Configurer le serveur SMTP** pour autoriser l'envoi depuis n'importe quel email du domaine
2. Ou **utiliser un service d'email tiers** comme SendGrid ou Mailgun

Si aucune de ces solutions n'est possible, le champ "Reply-To" garantit au moins que les réponses vont au bon utilisateur.
