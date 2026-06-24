# API PUT pour mettre à jour solde_client

## Endpoint

```
PUT /api/clients/:id/solde-client
```

## Description

Cet endpoint recalcule et met à jour le `solde_client` d'un client en fonction de :
- `solde_avance` (depuis `erp_client.clients`)
- Paiements avoir (`type_paiement='debit'`, `depuis_avoir=1`)
- Paiements facture (`type_paiement='credit'`, `depuis_avoir=0`)

## Paramètres

- `id` (paramètre d'URL) : ID du client

## Réponse

### Succès (200)

```json
{
  "success": true,
  "message": "Solde_client mis à jour avec succès",
  "data": {
    "client_id": 181,
    "solde_client": 1200.00,
    "client": {
      "id": 181,
      "nom_prenom": "Nom du client",
      "solde_avance": 1000.00,
      "solde_client": 1200.00,
      ...
    }
  }
}
```

### Erreur (400)

```json
{
  "success": false,
  "message": "ID du client est requis"
}
```

### Erreur (404)

```json
{
  "success": false,
  "message": "Client non trouvé"
}
```

### Erreur (500)

```json
{
  "success": false,
  "message": "Erreur lors de la mise à jour de solde_client",
  "error": "Message d'erreur détaillé"
}
```

## Exemple d'utilisation

```bash
curl -X PUT http://localhost:4000/api/clients/181/solde-client
```

## Utilisation automatique

Cette fonction est également appelée automatiquement lors de :
- Création d'un paiement avoir (`POST /api/tresorerie` avec `type_paiement='debit'`, `depuis_avoir=1`)
- Création d'un paiement facture (`POST /api/tresorerie` avec `type_paiement='credit'`, `depuis_avoir=0`)
- Modification d'un paiement (`PUT /api/tresorerie/:id`)
- Suppression d'un paiement (`DELETE /api/tresorerie/:id`)

## Fonction exportée

La fonction `updateSoldeClientForClient(clientId, transaction)` est également exportée et peut être utilisée directement depuis d'autres modules :

```javascript
const { updateSoldeClientForClient } = require('../../module-client/controllers/clientController');

// Utilisation
const nouveauSolde = await updateSoldeClientForClient(clientId, transaction);
```
