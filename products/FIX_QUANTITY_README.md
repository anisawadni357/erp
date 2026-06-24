# Correction de la colonne `quantity` dans erp_product.products

## 📋 Description

Ce document explique comment corriger la valeur de `quantity` dans la table `products` de `erp_product`. La valeur `quantity` doit être calculée en récupérant la somme des quantités du produit dans tous les entrepôts depuis la table `stock` de `erp_stocks`.

## 🔗 Relation entre les tables

La relation entre `erp_product.products` et `erp_stocks.stock` est la suivante :

```
erp_product.products.id 
  → erp_stocks.products.product_id 
  → erp_stocks.products.id 
  → erp_stocks.stock.product_id
```

**Explication :**
- Dans `erp_stocks.products`, le champ `product_id` référence directement `erp_product.products.id`
- Dans `erp_stocks.stock`, le champ `product_id` référence `erp_stocks.products.id` (l'ID local du produit dans le module stock)
- Pour calculer `quantity`, on somme toutes les quantités dans `erp_stocks.stock` pour tous les entrepôts où le produit correspond à `erp_product.products.id`

## 📁 Fichiers créés

### 1. `fix_quantity_from_stock.sql`
Script SQL pour recalculer toutes les quantités existantes dans `erp_product.products` depuis la table `stock`.

**Utilisation:**
```bash
mysql -u [user] -p erp_product < products/fix_quantity_from_stock.sql
```

### 2. `stocks/database/fix_triggers_update_quantity.sql`
Script SQL pour corriger les triggers qui maintiennent automatiquement `quantity` à jour lors des modifications dans la table `stock`.

**Utilisation:**
```bash
mysql -u [user] -p erp_stocks < stocks/database/fix_triggers_update_quantity.sql
```

## 🚀 Installation

### Étape 1 : Recalculer toutes les quantités existantes
```bash
mysql -u root -p erp_product < products/fix_quantity_from_stock.sql
```

Cette étape va :
- Recalculer `quantity` pour tous les produits en tenant compte des deux relations possibles
- Afficher les produits avec des différences pour vérification

### Étape 2 : Corriger les triggers pour maintenance automatique
```bash
mysql -u root -p erp_stocks < stocks/database/fix_triggers_update_quantity.sql
```

Cette étape va :
- Créer deux fonctions helper pour simplifier les triggers
- Corriger les triggers `INSERT`, `UPDATE`, et `DELETE` sur la table `stock`
- Les triggers mettront automatiquement à jour `quantity` dans `erp_product.products`

## 🔄 Fonctionnement automatique

Une fois les triggers installés, la valeur `quantity` sera automatiquement mise à jour lorsque :
- Un nouveau stock est créé (`INSERT` dans `stock`)
- Un stock est modifié (`UPDATE` dans `stock`)
- Un stock est supprimé (`DELETE` dans `stock`)

## 📊 Calcul de `quantity`

La quantité totale est calculée comme suit :

```sql
quantity = SUM(stock.quantity) pour tous les entrepôts
```

Où `stock.product_id` correspond au produit via :
- `erp_stocks.products.id` où `erp_stocks.products.product_id = erp_product.products.id`

**Requête SQL équivalente :**
```sql
SELECT SUM(s.quantity)
FROM erp_stocks.stock s
INNER JOIN erp_stocks.products sp ON s.product_id = sp.id
WHERE sp.product_id = erp_product.products.id
```

## ⚠️ Notes importantes

1. La relation utilisée est uniquement via `erp_stocks.products.product_id` (relation directe)
2. Si un produit n'a pas de stocks, `quantity` sera mis à `0.000`
3. Les triggers fonctionnent automatiquement après installation
4. Vous pouvez exécuter le script de recalcul à tout moment pour corriger les valeurs
5. La quantité est la somme de toutes les quantités dans `erp_stocks.stock` pour tous les entrepôts

## 🔍 Vérification

Après l'exécution des scripts, vérifiez les résultats :

```sql
-- Voir quelques produits avec leurs quantités
SELECT id, nom, quantity 
FROM erp_product.products 
WHERE quantity > 0 
LIMIT 10;

-- Vérifier les triggers
SHOW TRIGGERS FROM erp_stocks LIKE 'update_product_quantity%';

-- Vérifier les fonctions
SHOW FUNCTION STATUS WHERE Db = 'erp_stocks' AND Name LIKE 'get_product_id%';
SHOW FUNCTION STATUS WHERE Db = 'erp_stocks' AND Name LIKE 'calculate_total%';
```

## 📝 Modifications apportées

1. ✅ Script SQL pour recalculer toutes les quantités existantes
2. ✅ Script SQL pour corriger les triggers de maintenance automatique
3. ✅ Prise en compte des deux relations possibles (via erp_stocks.products et via erp_document.products)
4. ✅ Fonctions helper pour simplifier la logique des triggers
