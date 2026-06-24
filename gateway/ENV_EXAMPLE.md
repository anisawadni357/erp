# Configuration des Variables d'Environnement - Gateway

Ce fichier documente toutes les variables d'environnement nécessaires pour configurer le gateway.

## Variables Requises

Créez un fichier `.env` dans le dossier `gateway` avec les variables suivantes :

```env
# Port du Gateway
GATEWAY_PORT=4000

# Écoute : 0.0.0.0 = LAN + localhost (défaut si non défini)
# HOST=127.0.0.1

# URLs des Services Microservices
# Format: http://HOST:PORT

# Service Users
USER_SERVICE_URL=http://127.0.0.1:3000

# Service Parametre/Settings (port 3002)
SETTINGS_SERVICE_URL=http://127.0.0.1:3002

# Service Client (port 3001)
CLIENT_SERVICE_URL=http://127.0.0.1:3001

# Service Products (port 3004) — optionnel : défaut http://127.0.0.1:3004 si absent
PRODUCT_SERVICE_URL=http://127.0.0.1:3004

# Service Fournisseurs (port 3005)
FORNISSEURS_SERVICE_URL=http://127.0.0.1:3005

# Service Documents (port 3006)
DOCUMENT_SERVICE_URL=http://127.0.0.1:3006

# Service Paiements (port 3007)
PAIEMENT_SERVICE_URL=http://127.0.0.1:3007

# Service Stock/Entrepôts (port 3008)
STOCK_SERVICE_URL=http://127.0.0.1:3008

# Environnement
NODE_ENV=development
```

## Ports par Service

| Service | Port | Route API |
|---------|------|-----------|
| Users | 3000 | `/api/users` |
| Client | 3001 | `/api/clients` |
| Parametre/Settings | 3002 | `/api/settings` |
| Products | 3004 | `/api/products` |
| Fournisseurs | 3005 | `/api/fornisseurs` |
| Documents | 3006 | `/api/documents` |
| Paiements | 3007 | `/api/paiements` |
| Stock/Entrepôts | 3008 | `/api/entrepots` |
| Gateway | 4000 | `/` |

## Notes Importantes

1. **Tous les services doivent être démarrés** avant que le gateway puisse les proxifier
2. **L'IP doit correspondre** à l'adresse IP de votre machine (actuellement `127.0.0.1`)
3. **Les ports doivent être libres** et correspondre aux ports configurés dans chaque service
4. Les services sans URL explicite : seul **products** a un **défaut** (`http://127.0.0.1:3004`) pour que `/api/products` soit toujours proxifié en local. Les autres proxies restent désactivés si la variable est absente

## Vérification

Pour vérifier que tous les services sont correctement configurés, démarrez le gateway et vérifiez les logs. Vous devriez voir :

```
[gateway] Gateway démarrée sur http://127.0.0.1:4000
```

Pour **products**, le log doit indiquer `Proxy /api/products activé` avec l’URL cible (par défaut `http://127.0.0.1:3004`).

