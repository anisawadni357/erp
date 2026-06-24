# Documentation API PUT - Mise à jour d'un paiement

## Endpoint

```
PUT /api/paiements/:id
```

## Description

Met à jour un paiement existant. Tous les champs sont optionnels - seuls les champs fournis seront mis à jour.

## Paramètres

### URL Parameters
- `id` (Integer, requis) - ID du paiement à mettre à jour

### Body Parameters (tous optionnels)

#### Champs du paiement principal
- `document_id` (Integer) - ID du document associé
- `date_paiement` (String, ISO Date) - Date du paiement
- `reference` (String) - Référence du paiement
- `montant_total` (Decimal) - Montant total HT
- `montant_ttc` (Decimal) - Montant TTC
- `net_a_payer` (Decimal) - Net à payer
- `retenue_source` (Boolean) - Retenue à la source
- `Montant_RS` (Decimal) - Montant de la retenue
- `avec_timbre_fiscal` (Boolean) - Avec timbre fiscal
- `Taux_RS` (Decimal) - Taux du timbre fiscal
- `montant_timbre_fiscal` (Decimal) - Montant du timbre fiscal
- `user_id` (Integer) - ID de l'utilisateur
- `station_id` (Integer) - ID de la station
- `statut` (String) - Statut du paiement
- `avoir_id` (Integer) - ID de l'avoir associé
- `type` (String) - Type de paiement

#### Lignes de paiement (Array)
- `lignes_paiement` (Array) - Tableau des lignes de paiement
  - Si fourni, remplace toutes les lignes existantes
  - Chaque ligne doit contenir :
    - `type_paiement` (String, requis) - 'espece', 'cheque', 'virement', 'traite'
    - `montant` (Decimal, requis)
    - `document_id` (Integer, optionnel)
    - `date_reglement` (String, ISO Date, optionnel)
    - `solde_primaire` (Decimal, optionnel)
    - `solde_secondaire` (Decimal, optionnel)
    - `porteur` (String, optionnel) - Pour les chèques
    - `banque_id` (Integer, optionnel)
    - `numero_cheque` (String, optionnel)
    - `informations_virement` (String, optionnel) - Pour les virements
    - `compte_bancaire_id` (Integer, optionnel)
    - `compte_source` (String, optionnel)
    - `numero_traite` (String, optionnel) - Pour les traites
    - `date_echeance` (String, ISO Date, optionnel) - Pour les traites
    - `statut` (String, optionnel)
    - `action` (String, optionnel)

#### Paiements non affectés (Array)
- `paiements_non_affectes` (Array) - Tableau des paiements non affectés
  - Si fourni, remplace tous les paiements non affectés existants
  - Chaque élément doit contenir :
    - `date` (String, requis, format: YYYY-MM-DD)
    - `type` (String, requis) - 'espece', 'cheque', 'virement', 'traite'
    - `montant` (Decimal, requis)
    - `document_id` (Integer, optionnel)
    - `numero` (String, optionnel)
    - `reference` (String, optionnel)
    - `action` (String, optionnel)

#### Avoirs (Array)
- `avoir` (Array) - Tableau des avoirs
  - Si fourni, remplace tous les avoirs existants
  - Chaque élément doit contenir :
    - `montant` (Decimal, requis)
    - `document_id` (Integer, optionnel)
    - `reference` (String, optionnel)
    - `action` (String, optionnel)

## Réponses

### Succès (200)
```json
{
  "success": true,
  "message": "Paiement mis à jour avec succès",
  "data": {
    "paiement": {
      "id": 1,
      "document_id": 4,
      "date_paiement": "2025-04-10T10:30:00.000Z",
      "reference": "PAY-0001-UPDATED",
      "montant_total": 160000.00,
      "montant_ttc": 160000.00,
      "net_a_payer": 160000.00,
      "lignes_paiement": [...],
      "paiements_non_affectes": [...],
      "avoir": [...]
    }
  }
}
```

### Erreur 404 - Paiement non trouvé
```json
{
  "success": false,
  "message": "Paiement non trouvé"
}
```

### Erreur 400 - Validation
```json
{
  "success": false,
  "message": "Le montant_total doit être supérieur ou égal à 0"
}
```

### Erreur 500 - Serveur
```json
{
  "success": false,
  "message": "Erreur lors de la mise à jour du paiement",
  "error": "Message d'erreur détaillé (en développement)"
}
```

## Exemples

### Exemple 1 : Mise à jour partielle (seulement le statut)
```bash
PUT http://127.0.0.1:4000/api/paiements/1
Content-Type: application/json

{
  "statut": "valide"
}
```

### Exemple 2 : Mise à jour complète
Voir le fichier `EXEMPLE_PUT_COMPLET.json`

### Exemple 3 : Mise à jour avec nouvelles lignes de paiement
```json
{
  "lignes_paiement": [
    {
      "type_paiement": "espece",
      "montant": 50000.00
    },
    {
      "type_paiement": "cheque",
      "montant": 100000.00,
      "porteur": "John Doe",
      "numero_cheque": "CHQ-123456"
    }
  ]
}
```

### Exemple 4 : Mise à jour avec paiements non affectés
```json
{
  "paiements_non_affectes": [
    {
      "date": "2025-04-10",
      "type": "cheque",
      "numero": "CHQ-001234",
      "montant": 50000.00,
      "reference": "REF-CHQ-001"
    }
  ]
}
```

## Notes importantes

1. **Mise à jour partielle** : Seuls les champs fournis seront mis à jour
2. **Remplacement des arrays** : Si vous fournissez `lignes_paiement`, `paiements_non_affectes` ou `avoir`, ils remplaceront complètement les données existantes
3. **Validation** : Les validations sont appliquées (montants >= 0, types de paiement valides, etc.)
4. **Transaction** : Toutes les opérations sont effectuées dans une transaction - en cas d'erreur, tout est annulé

## Test avec cURL

```bash
curl -X PUT http://127.0.0.1:4000/api/paiements/1 \
  -H "Content-Type: application/json" \
  -d '{
    "statut": "valide",
    "montant_total": 160000.00
  }'
```

## Test avec Postman

1. Méthode : **PUT**
2. URL : `http://127.0.0.1:4000/api/paiements/1`
3. Headers : `Content-Type: application/json`
4. Body : Sélectionnez "raw" et "JSON", puis collez le contenu de `EXEMPLE_PUT_COMPLET.json`


