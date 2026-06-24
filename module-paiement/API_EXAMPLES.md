# Exemples d'utilisation des API Paiement

## Base URL
- **Direct:** `http://127.0.0.1:3007/api/paiements`
- **Via Gateway:** `http://127.0.0.1:4000/api/paiements`

---

## 1. POST - Créer un nouveau paiement

### Endpoint
```
POST http://127.0.0.1:4000/api/paiements
```

### Headers
```
Content-Type: application/json
```

### Body (Exemple complet)
```json
{
  "user_id": 1,
  "document_id": 10,
  "date_paiement": "2025-01-15T10:30:00Z",
  "reference": "PAY-2025-001",
  "montant_total": 1000.00,
  "montant_ttc": 1200.00,
  "net_a_payer": 1150.00,
  "retenue_source": false,
  "Montant_RS": 0.00,
  "avec_timbre_fiscal": true,
  "Taux_RS": 0.005,
  "montant_timbre_fiscal": 5.00,
  "station_id": 5,
  "statut": "en_attente",
  "avoir_id": null,
  "type": "facture",
  "lignes_paiement": [
    {
      "type_paiement": "espece",
      "montant": 1000.00,
      "date_reglement": "2025-01-15T10:30:00Z",
      "solde_primaire": 1000.00,
      "solde_secondaire": 0.00,
      "statut": "en_attente"
    }
  ]
}
```

### Body (Exemple minimal - champs obligatoires uniquement)
```json
{
  "user_id": 1,
  "document_id": 10,
  "montant_total": 1000.00,
  "lignes_paiement": [
    {
      "type_paiement": "espece",
      "montant": 1000.00
    }
  ]
}
```

### Réponse succès (201)
```json
{
  "success": true,
  "message": "Paiement créé avec succès",
  "data": {
    "paiement": {
      "id": 1,
      "document_id": 10,
      "date_paiement": "2025-01-15T10:30:00.000Z",
      "reference": "PAY-2025-001",
      "montant_total": "1000.00",
      "montant_ttc": "1200.00",
      "net_a_payer": "1150.00",
      "retenue_source": false,
      "Montant_RS": "0.00",
      "avec_timbre_fiscal": true,
      "Taux_RS": "0.0050",
      "montant_timbre_fiscal": "5.00",
      "user_id": 1,
      "station_id": 5,
      "statut": "en_attente",
      "avoir_id": null,
      "type": "facture",
      "created_at": "2025-01-15T10:30:00.000Z",
      "updated_at": "2025-01-15T10:30:00.000Z",
      "lignes_paiement": [
        {
          "id": 1,
          "paiement_id": 1,
          "type_paiement": "espece",
          "montant": "1000.00",
          "date_reglement": "2025-01-15T10:30:00.000Z",
          "solde_primaire": "1000.00",
          "solde_secondaire": "0.00",
          "porteur": null,
          "banque_id": null,
          "numero_cheque": null,
          "informations_virement": null,
          "compte_bancaire_id": null,
          "compte_source": null,
          "numero_traite": null,
          "date_echeance": null,
          "statut": "en_attente",
          "created_at": "2025-01-15T10:30:00.000Z",
          "updated_at": "2025-01-15T10:30:00.000Z"
        }
      ]
    }
  }
}
```

### Réponse erreur (400)
```json
{
  "success": false,
  "message": "Le champ user_id est obligatoire"
}
```

### Types de paiement valides pour lignes_paiement
- `espece` - Espèces
- `cheque` - Chèque
- `virement` - Virement bancaire
- `traite` - Traite

---

## 2. GET - Récupérer un paiement par ID

### Endpoint
```
GET http://127.0.0.1:4000/api/paiements/:id
```

### Exemples
```
GET http://127.0.0.1:4000/api/paiements/1
GET http://127.0.0.1:4000/api/paiements/10
```

### Réponse succès (200)
```json
{
  "success": true,
  "message": "Paiement récupéré avec succès",
  "data": {
    "paiement": {
      "id": 1,
      "document_id": 10,
      "date_paiement": "2025-01-15T10:30:00.000Z",
      "reference": "PAY-2025-001",
      "montant_total": "1000.00",
      "montant_ttc": "1200.00",
      "net_a_payer": "1150.00",
      "retenue_source": false,
      "Montant_RS": "0.00",
      "avec_timbre_fiscal": true,
      "Taux_RS": "0.0050",
      "montant_timbre_fiscal": "5.00",
      "user_id": 1,
      "station_id": 5,
      "statut": "en_attente",
      "avoir_id": null,
      "type": "facture",
      "created_at": "2025-01-15T10:30:00.000Z",
      "updated_at": "2025-01-15T10:30:00.000Z",
      "lignes_paiement": [
        {
          "id": 1,
          "paiement_id": 1,
          "type_paiement": "espece",
          "montant": "1000.00",
          "date_reglement": "2025-01-15T10:30:00.000Z",
          "solde_primaire": "1000.00",
          "solde_secondaire": "0.00",
          "porteur": null,
          "banque_id": null,
          "numero_cheque": null,
          "informations_virement": null,
          "compte_bancaire_id": null,
          "compte_source": null,
          "numero_traite": null,
          "date_echeance": null,
          "statut": "en_attente",
          "created_at": "2025-01-15T10:30:00.000Z",
          "updated_at": "2025-01-15T10:30:00.000Z"
        }
      ]
    }
  }
}
```

### Réponse erreur (404)
```json
{
  "success": false,
  "message": "Paiement non trouvé"
}
```

---

## Exemples avec cURL

### POST - Créer un paiement
```bash
curl -X POST http://127.0.0.1:4000/api/paiements \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "document_id": 10,
    "montant_total": 1000.00,
    "lignes_paiement": [
      {
        "type_paiement": "espece",
        "montant": 1000.00
      }
    ]
  }'
```

### GET - Récupérer un paiement par ID
```bash
curl -X GET http://127.0.0.1:4000/api/paiements/1
```

---

## Exemples avec JavaScript (Fetch)

### POST - Créer un paiement
```javascript
fetch('http://127.0.0.1:4000/api/paiements', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    user_id: 1,
    document_id: 10,
    montant_total: 1000.00,
    lignes_paiement: [
      {
        type_paiement: 'espece',
        montant: 1000.00
      }
    ]
  })
})
.then(response => response.json())
.then(data => console.log('Success:', data))
.catch((error) => console.error('Error:', error));
```

### GET - Récupérer un paiement par ID
```javascript
fetch('http://127.0.0.1:4000/api/paiements/1')
  .then(response => response.json())
  .then(data => console.log('Success:', data))
  .catch((error) => console.error('Error:', error));
```

---

## Notes importantes

1. **Champ obligatoire** : `user_id` est le seul champ obligatoire
2. **Lignes de paiement** : Les `lignes_paiement` sont automatiquement incluses dans toutes les réponses
3. **Types de paiement** : Les types valides sont : `espece`, `cheque`, `virement`, `traite`
4. **Relation Document** : Un document peut avoir plusieurs paiements (1 document → n paiements)

