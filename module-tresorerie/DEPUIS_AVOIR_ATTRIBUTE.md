# Attribut `depuis_avoir` dans la table trésorerie

## Description

L'attribut `depuis_avoir` est un champ boolean (TINYINT(1)) qui permet de distinguer si un paiement provient d'un **avoir** ou d'un **document**.

## Valeurs

- `0` (false) : Le paiement provient d'un **document** (facture, commande, etc.)
- `1` (true) : Le paiement provient d'un **avoir**

## Utilisation

### Lors de la création (POST)

```json
{
  "montant": 100.50,
  "type_operation": "recette",
  "type_paiement": "credit",
  "methode_paiement": "espece",
  "document_id": 123,
  "depuis_avoir": true,  // true = depuis un avoir, false = depuis un document
  "user_id": 4,
  "station_id": 8
}
```

### Valeur par défaut

Si `depuis_avoir` n'est pas fourni dans la requête :
- **Valeur par défaut** : `false` (0) - Le paiement provient d'un document

### Exemples

#### Paiement depuis un document (facture)
```json
{
  "montant": 500.00,
  "document_id": 456,
  "depuis_avoir": false  // ou omettre (défaut = false)
}
```

#### Paiement depuis un avoir
```json
{
  "montant": 200.00,
  "document_id": 789,
  "depuis_avoir": true  // Indique que c'est un paiement depuis un avoir
}
```

## Migration SQL

Pour ajouter cette colonne à la base de données existante, exécutez :

```bash
mysql -u root -p < module-tresorerie/database/add_depuis_avoir_to_tresorerie.sql
```

Ou directement dans MySQL :

```sql
USE erp_tresorerie;

ALTER TABLE `tresorerie`
ADD COLUMN `depuis_avoir` TINYINT(1) NOT NULL DEFAULT 0 
COMMENT 'Indique si le paiement provient d\'un avoir (1) ou d\'un document (0)' 
AFTER `client_id`;

ALTER TABLE `tresorerie`
ADD INDEX `idx_depuis_avoir` (`depuis_avoir`);
```

## Requêtes utiles

### Filtrer les paiements depuis un avoir
```sql
SELECT * FROM tresorerie WHERE depuis_avoir = 1;
```

### Filtrer les paiements depuis un document
```sql
SELECT * FROM tresorerie WHERE depuis_avoir = 0;
```

### Compter les paiements par type
```sql
SELECT 
    depuis_avoir,
    COUNT(*) as nombre,
    SUM(montant) as total_montant
FROM tresorerie
WHERE document_id IS NOT NULL
GROUP BY depuis_avoir;
```

## API

### POST /api/tresorerie
```json
{
  "depuis_avoir": true,  // Optionnel, défaut: false
  ...
}
```

### PUT /api/tresorerie/:id
```json
{
  "depuis_avoir": true,  // Peut être modifié lors de la mise à jour
  ...
}
```

### GET /api/tresorerie
Les réponses incluront le champ `depuis_avoir` :
```json
{
  "success": true,
  "data": {
    "tresoreries": [
      {
        "id": 123,
        "montant": "100.500",
        "document_id": 456,
        "depuis_avoir": false,
        ...
      }
    ]
  }
}
```

## Notes importantes

1. **Valeur par défaut** : Si non spécifié, `depuis_avoir` sera `false` (0)
2. **Compatibilité** : Les anciennes données auront automatiquement `depuis_avoir = 0` après la migration
3. **Index** : Un index a été ajouté sur `depuis_avoir` pour améliorer les performances des requêtes filtrées
4. **Avances en espèce** : Les avances en espèce (`type_operation = 'avance_espece'`) ont toujours `depuis_avoir = false`
