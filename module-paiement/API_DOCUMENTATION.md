# Documentation API - Module Paiement

Base URL: `http://127.0.0.1:3007/api/paiements`

---

## 1. POST - Créer un nouveau paiement

**Endpoint:** `POST http://127.0.0.1:3007/api/paiements`

### Headers
```
Content-Type: application/json
```

### Body (JSON)
```json
{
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
  "user_id": 1,
  "station_id": 5,
  "statut": "en_attente",
  "avoir_id": null,
  "type": "facture",
  "lignes_paiement": [
    {
      "type_paiement": "cheque",
      "montant": 500.00,
      "date_reglement": "2025-01-15T10:30:00Z",
      "solde_primaire": 500.00,
      "solde_secondaire": 0.00,
      "porteur": "John Doe",
      "banque_id": 2,
      "numero_cheque": "CHQ-123456",
      "statut": "en_attente"
    },
    {
      "type_paiement": "virement",
      "montant": 500.00,
      "date_reglement": "2025-01-16T10:30:00Z",
      "solde_primaire": 500.00,
      "solde_secondaire": 0.00,
      "informations_virement": "Virement bancaire",
      "compte_bancaire_id": 3,
      "compte_source": "FR76 1234 5678 9012 3456 7890 123",
      "statut": "en_attente"
    }
  ]
}
```

### Exemple minimal (champs obligatoires uniquement)
```json
{
  "user_id": 1,
  "montant_total": 1000.00
}
```

### Champs obligatoires
- `user_id` (INTEGER) - ID de l'utilisateur

### Champs optionnels
- `document_id` - ID du document associé
- `date_paiement` - Date du paiement (défaut: maintenant)
- `reference` - Référence du paiement
- `montant_total` - Montant total HT (défaut: 0.00)
- `montant_ttc` - Montant TTC (défaut: 0.00)
- `net_a_payer` - Net à payer (défaut: 0.00)
- `retenue_source` - Retenue à la source (défaut: false)
- `Montant_RS` - Montant de la retenue (défaut: 0.00)
- `avec_timbre_fiscal` - Avec timbre fiscal (défaut: false)
- `Taux_RS` - Taux du timbre fiscal (défaut: 0.0000)
- `montant_timbre_fiscal` - Montant du timbre fiscal (défaut: 0.00)
- `station_id` - ID de la station
- `statut` - Statut du paiement (défaut: "en_attente")
- `avoir_id` - ID de l'avoir associé
- `type` - Type de paiement
- `lignes_paiement` - Tableau des lignes de paiement

### Types de paiement pour lignes_paiement
- `espece` - Espèces
- `cheque` - Chèque
- `virement` - Virement bancaire
- `traite` - Traite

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
          "type_paiement": "cheque",
          "montant": "500.00",
          "date_reglement": "2025-01-15T10:30:00.000Z",
          "solde_primaire": "500.00",
          "solde_secondaire": "0.00",
          "porteur": "John Doe",
          "banque_id": 2,
          "numero_cheque": "CHQ-123456",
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

---

## 2. GET - Récupérer tous les paiements (avec pagination)

**Endpoint:** `GET http://127.0.0.1:3007/api/paiements`

### Query Parameters (tous optionnels)
- `page` - Numéro de page (défaut: 1)
- `limit` - Nombre d'éléments par page (défaut: 10)
- `statut` - Filtrer par statut
- `user_id` - Filtrer par utilisateur
- `station_id` - Filtrer par station
- `document_id` - Filtrer par document
- `date_from` - Date de début (format: YYYY-MM-DD)
- `date_to` - Date de fin (format: YYYY-MM-DD)
- `reference` - Recherche partielle par référence
- `type` - Filtrer par type
- `avoir_id` - Filtrer par avoir

### Exemples d'URL

#### Récupérer tous les paiements (page 1, 10 par page)
```
GET http://127.0.0.1:3007/api/paiements
```

#### Récupérer avec pagination
```
GET http://127.0.0.1:3007/api/paiements?page=2&limit=20
```

#### Filtrer par statut
```
GET http://127.0.0.1:3007/api/paiements?statut=valide
```

#### Filtrer par document
```
GET http://127.0.0.1:3007/api/paiements?document_id=10
```

#### Filtrer par date
```
GET http://127.0.0.1:3007/api/paiements?date_from=2025-01-01&date_to=2025-01-31
```

#### Combinaison de filtres
```
GET http://127.0.0.1:3007/api/paiements?page=1&limit=10&statut=en_attente&user_id=1&station_id=5
```

### Réponse succès (200)
```json
{
  "success": true,
  "message": "Paiements récupérés avec succès",
  "data": {
    "paiements": [
      {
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
            "type_paiement": "cheque",
            "montant": "500.00",
            "date_reglement": "2025-01-15T10:30:00.000Z",
            "solde_primaire": "500.00",
            "solde_secondaire": "0.00",
            "porteur": "John Doe",
            "banque_id": 2,
            "numero_cheque": "CHQ-123456",
            "statut": "en_attente",
            "created_at": "2025-01-15T10:30:00.000Z",
            "updated_at": "2025-01-15T10:30:00.000Z"
          }
        ]
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_items": 50,
      "items_per_page": 10,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

---

## 3. GET - Récupérer un paiement par ID

**Endpoint:** `GET http://127.0.0.1:3007/api/paiements/:id`

### Exemples d'URL

#### Récupérer le paiement avec l'ID 1
```
GET http://127.0.0.1:3007/api/paiements/1
```

#### Récupérer le paiement avec l'ID 10
```
GET http://127.0.0.1:3007/api/paiements/10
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
          "type_paiement": "cheque",
          "montant": "500.00",
          "date_reglement": "2025-01-15T10:30:00.000Z",
          "solde_primaire": "500.00",
          "solde_secondaire": "0.00",
          "porteur": "John Doe",
          "banque_id": 2,
          "numero_cheque": "CHQ-123456",
          "informations_virement": null,
          "compte_bancaire_id": null,
          "compte_source": null,
          "numero_traite": null,
          "date_echeance": null,
          "statut": "en_attente",
          "created_at": "2025-01-15T10:30:00.000Z",
          "updated_at": "2025-01-15T10:30:00.000Z"
        },
        {
          "id": 2,
          "paiement_id": 1,
          "type_paiement": "virement",
          "montant": "500.00",
          "date_reglement": "2025-01-16T10:30:00.000Z",
          "solde_primaire": "500.00",
          "solde_secondaire": "0.00",
          "porteur": null,
          "banque_id": null,
          "numero_cheque": null,
          "informations_virement": "Virement bancaire",
          "compte_bancaire_id": 3,
          "compte_source": "FR76 1234 5678 9012 3456 7890 123",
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
curl -X POST http://127.0.0.1:3007/api/paiements \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "document_id": 10,
    "montant_total": 1000.00,
    "montant_ttc": 1200.00,
    "net_a_payer": 1150.00,
    "lignes_paiement": [
      {
        "type_paiement": "cheque",
        "montant": 500.00,
        "porteur": "John Doe",
        "numero_cheque": "CHQ-123456"
      }
    ]
  }'
```

### GET - Récupérer tous les paiements
```bash
curl -X GET "http://127.0.0.1:3007/api/paiements?page=1&limit=10"
```

### GET - Récupérer un paiement par ID
```bash
curl -X GET http://127.0.0.1:3007/api/paiements/1
```

---

## Notes importantes

1. **Relation Document-Paiement** :
   - Un document peut avoir plusieurs paiements (1 document → n paiements)
   - Un paiement appartient à un seul document (n paiements → 1 document)

2. **Lignes de paiement** :
   - Les `lignes_paiement` sont automatiquement incluses dans toutes les réponses
   - Chaque ligne peut être de type : `espece`, `cheque`, `virement`, ou `traite`

3. **Pagination** :
   - Par défaut : page 1, 10 éléments par page
   - La réponse inclut les informations de pagination

4. **Filtres** :
   - Tous les filtres peuvent être combinés
   - Les dates doivent être au format ISO (YYYY-MM-DD)

