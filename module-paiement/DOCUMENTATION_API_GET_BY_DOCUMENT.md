# Documentation API GET - Paiements par Document ID

## Endpoint

```
GET /api/paiements/document/:document_id
```

## Description

Récupère tous les paiements associés à un document spécifique. Cette API retourne tous les paiements liés au document, triés par date de paiement (du plus récent au plus ancien).

## Paramètres

### URL Parameters
- `document_id` (Integer, requis) - ID du document

## Réponse

### Succès (200)

```json
{
  "success": true,
  "message": "Paiements récupérés avec succès pour le document 4",
  "data": {
    "document_id": 4,
    "total": 2,
    "paiements": [
      {
        "id": 1,
        "document_id": 4,
        "date_paiement": "2025-04-10T10:30:00.000Z",
        "reference": "PAY-0001",
        "montant_total": 150600.00,
        "montant_ttc": 150600.00,
        "net_a_payer": 150600.00,
        "retenue_source": false,
        "Montant_RS": 0.00,
        "avec_timbre_fiscal": true,
        "Taux_RS": 0.0050,
        "montant_timbre_fiscal": 753.00,
        "user_id": 1,
        "station_id": 1,
        "statut": "paye",
        "avoir_id": null,
        "type": "facture",
        "created_at": "2025-04-10T10:30:00.000Z",
        "updated_at": "2025-04-10T10:30:00.000Z",
        "lignes_paiement": [
          {
            "id": 1,
            "paiement_id": 1,
            "document_id": 4,
            "type_paiement": "espece",
            "montant": 50000.00,
            "date_reglement": "2025-04-10T10:30:00.000Z",
            "statut": "valide",
            "action": "vide"
          }
        ],
        "paiements_non_affectes": [
          {
            "id": 1,
            "paiement_id": 1,
            "document_id": 4,
            "date": "2025-04-10",
            "type": "cheque",
            "numero": "CHQ-001234",
            "montant": 50000.00,
            "reference": "REF-CHQ-001",
            "action": "vide"
          }
        ],
        "avoir": [
          {
            "id": 1,
            "paiement_id": 1,
            "document_id": 4,
            "montant": 50000.00,
            "reference": "REF-CHQ-005",
            "action": "vide"
          }
        ]
      }
    ]
  }
}
```

### Erreur 400 - document_id manquant
```json
{
  "success": false,
  "message": "Le document_id est requis"
}
```

### Erreur 500 - Erreur serveur
```json
{
  "success": false,
  "message": "Erreur lors de la récupération des paiements",
  "error": "Message d'erreur détaillé (en développement)"
}
```

## Exemples d'utilisation

### Exemple 1 : Récupérer tous les paiements du document 4

**cURL :**
```bash
curl -X GET http://127.0.0.1:4000/api/paiements/document/4
```

**Postman :**
- Méthode : **GET**
- URL : `http://127.0.0.1:4000/api/paiements/document/4`

**JavaScript (fetch) :**
```javascript
fetch('http://127.0.0.1:4000/api/paiements/document/4')
  .then(response => response.json())
  .then(data => {
    console.log('Paiements:', data.data.paiements);
    console.log('Total:', data.data.total);
  })
  .catch(error => console.error('Erreur:', error));
```

**Axios :**
```javascript
const axios = require('axios');

axios.get('http://127.0.0.1:4000/api/paiements/document/4')
  .then(response => {
    console.log('Paiements:', response.data.data.paiements);
    console.log('Total:', response.data.data.total);
  })
  .catch(error => {
    console.error('Erreur:', error.response.data);
  });
```

## Caractéristiques

1. **Tri automatique** : Les paiements sont triés par date de paiement (du plus récent au plus ancien)
2. **Relations incluses** : 
   - `lignes_paiement` : Toutes les lignes de paiement associées
   - `paiements_non_affectes` : Tous les paiements non affectés (si la table existe)
   - `avoir` : Tous les avoirs associés (si la table existe)
3. **Table vide** : Si aucun paiement n'est trouvé, le tableau `paiements` sera vide avec `total: 0`

## Différence avec GET /api/paiements?document_id=X

| Caractéristique | GET /api/paiements/document/:id | GET /api/paiements?document_id=X |
|----------------|----------------------------------|----------------------------------|
| Pagination | ❌ Non (retourne tous les résultats) | ✅ Oui (avec page et limit) |
| Tri | ✅ Par date_paiement DESC | ✅ Par created_at DESC |
| Format de réponse | `{ document_id, total, paiements }` | `{ paiements, pagination }` |
| Cas d'usage | Récupérer tous les paiements d'un document | Recherche avec filtres multiples |

## Notes importantes

- Si aucun paiement n'est trouvé pour le document, la réponse contiendra un tableau vide `[]` avec `total: 0`
- Les paiements sont toujours triés par date de paiement décroissante (plus récent en premier)
- Toutes les relations (lignes_paiement, paiements_non_affectes, avoir) sont incluses automatiquement
- Si les tables `paiements_non_affectes` ou `avoirs` n'existent pas encore, elles seront simplement absentes de la réponse sans erreur


