# API GET - Récupérer les opérations de trésorerie par client_id

## Endpoint

```
GET /api/tresorerie/client/:client_id
```

## Description

Récupère toutes les opérations de trésorerie associées à un client spécifique. Cette API permet de consulter l'historique des transactions financières d'un client.

## Paramètres

### URL Parameters

- `client_id` (Integer, requis) - ID du client pour lequel récupérer les opérations de trésorerie

### Query Parameters (optionnels)

- `page` (Integer, défaut: 1) - Numéro de la page pour la pagination
- `limit` (Integer, défaut: 10) - Nombre d'opérations par page
- `station_id` (Integer) - Filtrer par station
- `type_operation` (String) - Filtrer par type d'opération (`depense`, `recette`, `remise_banque`, `operation_manuelle`, `avance_espece`)
- `type_paiement` (String) - Filtrer par type de paiement (`debit`, `credit`)
- `statut` (String) - Filtrer par statut (`actif`, `annule`, `valide`)
- `date_from` (String, format ISO) - Date de début pour filtrer les opérations
- `date_to` (String, format ISO) - Date de fin pour filtrer les opérations

## Exemples de requêtes

### Récupérer toutes les opérations d'un client

```bash
GET /api/tresorerie/client/181
```

### Récupérer avec pagination

```bash
GET /api/tresorerie/client/181?page=1&limit=20
```

### Filtrer par station et type d'opération

```bash
GET /api/tresorerie/client/181?station_id=8&type_operation=avance_espece
```

### Filtrer par période

```bash
GET /api/tresorerie/client/181?date_from=2026-01-01&date_to=2026-12-31
```

### Combinaison de filtres

```bash
GET /api/tresorerie/client/181?station_id=8&type_operation=avance_espece&type_paiement=credit&page=1&limit=10
```

## Réponse

### Succès (200 OK)

```json
{
  "success": true,
  "data": {
    "tresoreries": [
      {
        "id": 123,
        "date_operation": "2026-02-13T10:00:00.000Z",
        "type_operation": "avance_espece",
        "type_paiement": "credit",
        "montant": "100.500",
        "montant_ttc": "100.500",
        "methode_paiement": "espece",
        "client_id": 181,
        "document_id": null,
        "document_reference": null,
        "document_type": null,
        "solde_type": "secondaire",
        "note": "Avance en espèce pour le client 181",
        "description": "Avance en espèce de 100.5 TND - Non affectée",
        "user_id": 4,
        "station_id": 8,
        "statut": "actif",
        "created_at": "2026-02-13T10:00:00.000Z",
        "updated_at": "2026-02-13T10:00:00.000Z",
        "categorie": null,
        "remise_banque": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3,
      "nb_total_pages": 3
    }
  }
}
```

### Erreur - client_id manquant (400 Bad Request)

```json
{
  "success": false,
  "message": "Le paramètre client_id est obligatoire"
}
```

### Erreur - Aucune opération trouvée (200 OK avec tableau vide)

```json
{
  "success": true,
  "data": {
    "tresoreries": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 0,
      "pages": 0,
      "nb_total_pages": 0
    }
  }
}
```

### Erreur serveur (500 Internal Server Error)

```json
{
  "success": false,
  "message": "Erreur lors de la récupération des opérations de trésorerie",
  "error": "Message d'erreur détaillé (en développement uniquement)"
}
```

## Notes

- Les opérations sont triées par date décroissante (les plus récentes en premier)
- La pagination est activée par défaut (10 résultats par page)
- Les relations `categorie` et `remise_banque` sont incluses si disponibles
- Le filtre `client_id` est obligatoire et appliqué automatiquement
- Les filtres optionnels peuvent être combinés pour affiner la recherche

## Cas d'utilisation

1. **Historique des avances en espèce** : Filtrer par `type_operation=avance_espece` pour voir toutes les avances d'un client
2. **Suivi des paiements** : Filtrer par `type_paiement=credit` pour voir tous les paiements reçus
3. **Rapport mensuel** : Utiliser `date_from` et `date_to` pour générer des rapports périodiques
4. **Opérations par station** : Filtrer par `station_id` pour voir les opérations d'une station spécifique
