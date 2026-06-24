# Routes du Module Paiement

## Base URL
```
http://127.0.0.1:3007/api/paiements
```
ou via Gateway:
```
http://127.0.0.1:4000/api/paiements
```

## Routes disponibles

### 1. POST /api/paiements
Créer un nouveau paiement

**Champs obligatoires:**
- `user_id` (Integer)

**Champs optionnels:**
- `document_id`, `date_paiement`, `reference`
- `montant_total`, `montant_ttc`, `net_a_payer`
- `retenue_source`, `Montant_RS`
- `avec_timbre_fiscal`, `Taux_RS`, `montant_timbre_fiscal`
- `station_id`, `statut`, `avoir_id`, `type`
- `lignes_paiement` (Array)

**Exemple:**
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

---

### 2. GET /api/paiements
Récupérer tous les paiements avec pagination

**Query Parameters:**
- `page` (défaut: 1)
- `limit` (défaut: 10)
- `statut`, `user_id`, `station_id`, `document_id`
- `date_from`, `date_to`
- `reference`, `type`, `avoir_id`

**Exemple:**
```
GET /api/paiements?page=1&limit=10&document_id=10
```

---

### 3. GET /api/paiements/:id
Récupérer un paiement par son ID

**Exemple:**
```
GET /api/paiements/1
```

---

### 4. PUT /api/paiements/:id
Mettre à jour un paiement

**Exemple:**
```json
PUT /api/paiements/1
{
  "statut": "valide",
  "montant_total": 1500.00
}
```

---

### 5. DELETE /api/paiements/:id
Supprimer un paiement

**Exemple:**
```
DELETE /api/paiements/1
```

---

## Types de paiement pour lignes_paiement

- `espece` - Espèces
- `cheque` - Chèque
- `virement` - Virement bancaire
- `traite` - Traite

---

## Notes importantes

1. Toutes les routes incluent automatiquement les `lignes_paiement` dans les réponses
2. La relation Document-Paiement : 1 document → n paiements
3. Les transactions garantissent l'intégrité des données
4. Les erreurs sont gérées avec des codes HTTP appropriés

