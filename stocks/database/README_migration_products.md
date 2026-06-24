# Migration de la table `products` de `erp_stocks` vers `erp_document`

## 📋 Description

Ce document décrit la migration de la table `products` depuis la base de données `erp_stocks` vers `erp_document`. Cette migration préserve toutes les fonctionnalités existantes et toutes les conditions.

## 🎯 Objectif

Déplacer la table `products` de `erp_stocks` vers `erp_document` tout en:
- Préservant toutes les données
- Maintenant toutes les foreign keys et contraintes
- Conservant toutes les fonctionnalités existantes
- Mettant à jour tous les scripts et modèles qui référencent cette table

## 📁 Fichiers modifiés

### 1. Script de migration SQL
**`stocks/database/migrate_products_to_erp_document.sql`**
- Crée la table `products` dans `erp_document`
- Copie toutes les données depuis `erp_stocks.products`
- Met à jour les foreign keys dans `stock` et `mouvement_stock`
- Section commentée pour supprimer l'ancienne table (à décommenter après vérification)

### 2. Modèles Sequelize
**`stocks/models/index.js`**
- Le modèle `Product` utilise maintenant `sequelizeDocument` au lieu de `sequelize`
- Toutes les associations sont préservées

**`stocks/models/product.js`**
- Commentaire ajouté indiquant que la table est dans `erp_document`

### 3. Scripts mis à jour
**`products/add_quantity_and_valeur_unitaire_columns.sql`**
- Toutes les références à `erp_stocks.products` remplacées par `erp_document.products`

**`products/create_triggers_update_quantity_valeur_unitaire.sql`**
- Toutes les références à `erp_stocks.products` remplacées par `erp_document.products`

**`products/README_quantity_valeur_unitaire.md`**
- Documentation mise à jour

## 🚀 Procédure de migration

### Étape 1: Sauvegarde
**IMPORTANT**: Créez une sauvegarde complète avant de commencer!

```bash
# Sauvegarder erp_stocks
mysqldump -u [user] -p erp_stocks > backup_erp_stocks_$(date +%Y%m%d_%H%M%S).sql

# Sauvegarder erp_document
mysqldump -u [user] -p erp_document > backup_erp_document_$(date +%Y%m%d_%H%M%S).sql
```

### Étape 2: Exécuter le script de migration
```bash
mysql -u [user] -p < stocks/database/migrate_products_to_erp_document.sql
```

### Étape 3: Vérification
Vérifiez que:
1. ✅ La table `products` existe dans `erp_document`
2. ✅ Toutes les données ont été copiées (comparer les compteurs)
3. ✅ Les foreign keys pointent vers `erp_document.products`
4. ✅ Les fonctionnalités fonctionnent correctement

### Étape 4: Tests
Testez les fonctionnalités suivantes:
- Création/modification/suppression de produits
- Création/modification de stocks
- Création/modification de mouvements de stock
- Requêtes avec associations (Stock → Product, MouvementStock → Product)

### Étape 5: Suppression de l'ancienne table (optionnel)
**ATTENTION**: Ne faites cette étape qu'après avoir vérifié que tout fonctionne correctement!

1. Décommentez la section "ÉTAPE 4" dans `migrate_products_to_erp_document.sql`
2. Réexécutez uniquement cette section

## 📊 Structure de la table `products`

La table `products` dans `erp_document` a la même structure que dans `erp_stocks`:

```sql
CREATE TABLE `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) DEFAULT NULL COMMENT 'ID du produit dans le module product (erp_product.products)',
  `ref_interne` varchar(100) NOT NULL COMMENT 'Référence interne du produit',
  `nom` varchar(255) NOT NULL COMMENT 'Nom du produit',
  `prix_achat` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Prix d''achat du produit',
  `prix_vente` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Prix de vente du produit',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_ref_interne` (`ref_interne`),
  KEY `idx_nom` (`nom`),
  KEY `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

## 🔗 Foreign Keys

Après la migration, les foreign keys suivantes pointent vers `erp_document.products`:

- `erp_stocks.stock.product_id` → `erp_document.products.id`
- `erp_stocks.mouvement_stock.product_id` → `erp_document.products.id`

## ⚠️ Notes importantes

1. **Les associations Sequelize sont préservées**: Les relations entre `Stock`, `MouvementStock` et `Product` fonctionnent toujours, mais `Product` utilise maintenant `sequelizeDocument` au lieu de `sequelize`.

2. **Les requêtes SQL cross-database**: Les foreign keys MySQL permettent les références cross-database, donc les contraintes fonctionnent toujours.

3. **Les scripts de produits**: Tous les scripts qui référencent `erp_stocks.products` ont été mis à jour pour pointer vers `erp_document.products`.

4. **Rollback**: Si vous devez annuler la migration, vous pouvez:
   - Restaurer les sauvegardes
   - Recréer les foreign keys vers `erp_stocks.products`
   - Supprimer la table `products` de `erp_document`

## 🔍 Vérifications post-migration

```sql
-- Vérifier que la table existe dans erp_document
SELECT COUNT(*) FROM erp_document.products;

-- Vérifier les foreign keys
SELECT 
    CONSTRAINT_NAME,
    TABLE_NAME,
    REFERENCED_TABLE_SCHEMA,
    REFERENCED_TABLE_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'erp_stocks'
  AND REFERENCED_TABLE_NAME = 'products';

-- Vérifier que les associations fonctionnent
SELECT s.id, s.quantity, p.nom, p.prix_achat
FROM erp_stocks.stock s
INNER JOIN erp_document.products p ON s.product_id = p.id
LIMIT 10;
```

## ✅ Checklist de migration

- [ ] Sauvegarde complète effectuée
- [ ] Script de migration exécuté
- [ ] Données vérifiées (même nombre de lignes)
- [ ] Foreign keys vérifiées
- [ ] Tests fonctionnels effectués
- [ ] Modèles Sequelize testés
- [ ] Scripts mis à jour et testés
- [ ] Documentation mise à jour
- [ ] Ancienne table supprimée (optionnel, après vérification complète)

