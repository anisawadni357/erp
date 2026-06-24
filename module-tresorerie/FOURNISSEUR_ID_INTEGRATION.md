# Intégration de `fournisseur_id` dans le module tresorerie

## Description

Ajout de l'attribut `fournisseur_id` dans la table `tresorerie` pour référencer les fournisseurs depuis `erp_fornisseur.fornisseurs`.

## Modifications effectuées

### 1. Modèle Sequelize
- **Fichier** : `models/tresorerie.js`
- **Changements** :
  - Ajout de l'attribut `fournisseur_id` (INTEGER, nullable)
  - Ajout d'un index sur `fournisseur_id` pour améliorer les performances

### 2. Base de données
- **Script SQL** : `database/add_fournisseur_id_to_tresorerie.sql`
- **Action** : Ajoute la colonne `fournisseur_id` et crée un index

### 3. Contrôleur
- **Fichier** : `controllers/tresorerieController.js`
- **Changements** :
  - **`createTresorerie`** : Accepte et enregistre `fournisseur_id` dans le body
  - **`getTresoreries`** : Ajout d'un filtre optionnel `fournisseur_id` via query parameter
  - **`getTresoreriesByFournisseurId`** : Nouvelle fonction pour récupérer les trésoreries par `fournisseur_id`
  - **`updateTresorerie`** : Gère automatiquement `fournisseur_id` via `req.body`
  - **`getTresorerieById`** : Retourne automatiquement `fournisseur_id`
  - **`deleteTresorerie`** : Fonctionne avec `fournisseur_id` (pas de changement nécessaire)

### 4. Routes
- **Fichier** : `routes/tresorerieRoutes.js`
- **Nouvelle route** : `GET /api/tresorerie/fournisseur/:fournisseur_id`

## Utilisation

### POST - Créer une opération avec fournisseur_id
```bash
POST /api/tresorerie
Content-Type: application/json

{
  "date_operation": "2026-02-11",
  "type_operation": "depense",
  "type_paiement": "credit",
  "montant": 1000.00,
  "methode_paiement": "virement",
  "user_id": 4,
  "station_id": 8,
  "fournisseur_id": 80,
  ...
}
```

### GET - Récupérer toutes les trésoreries avec filtre fournisseur_id
```bash
GET /api/tresorerie?fournisseur_id=80&page=1&limit=10
```

### GET - Récupérer les trésoreries par fournisseur_id
```bash
GET /api/tresorerie/fournisseur/80?page=1&limit=10
```

### PUT - Mettre à jour une opération avec fournisseur_id
```bash
PUT /api/tresorerie/:id
Content-Type: application/json

{
  "fournisseur_id": 80,
  ...
}
```

## Structure de la colonne

```sql
fournisseur_id INT NULL DEFAULT NULL 
COMMENT 'ID du fournisseur (référence vers erp_fornisseur.fornisseurs.id)'
```

## Index créé

```sql
CREATE INDEX `idx_tresorerie_fournisseur_id` ON `tresorerie` (`fournisseur_id`);
```

## Notes importantes

1. **Nullable** : `fournisseur_id` est nullable, donc une opération peut avoir soit un `client_id`, soit un `fournisseur_id`, soit aucun des deux
2. **Compatibilité** : Toutes les APIs existantes continuent de fonctionner normalement
3. **Filtres** : Le filtre `fournisseur_id` est disponible dans `getTresoreries` via query parameter
4. **Routes spécifiques** : Une route dédiée `GET /api/tresorerie/fournisseur/:fournisseur_id` est disponible pour récupérer les opérations d'un fournisseur spécifique

## Instructions d'installation

1. **Exécuter le script SQL** :
   ```sql
   -- Exécuter le script database/add_fournisseur_id_to_tresorerie.sql
   ```

2. **Redémarrer l'application** :
   - Le modèle Sequelize a été mis à jour, redémarrer l'application pour appliquer les changements

## Vérification

Après exécution du script SQL, vérifier que la colonne a bien été ajoutée :

```sql
DESCRIBE `erp_tresorerie`.`tresorerie`;
```

La colonne `fournisseur_id` doit apparaître dans la liste.
