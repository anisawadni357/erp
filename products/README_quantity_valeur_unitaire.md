# Ajout des colonnes `quantity` et `valeur_unitaire` à la table `products`

## 📋 Description

Ce document décrit l'ajout de deux nouvelles colonnes à la table `products` dans la base de données `erp_product`:
- **`quantity`** : Quantité totale du produit
- **`valeur_unitaire`** : Valeur unitaire moyenne pondérée des achats

## 🎯 Objectif

1. **`quantity`** : Stocker la quantité en stock totale:
   - Somme de toutes les quantités (`quantity`) dans la table `stock` (erp_stocks) pour tous les entrepôts
   - Cette quantité représente la quantité totale disponible en stock pour tous les entrepôts

2. **`valeur_unitaire`** : Stocker la valeur unitaire moyenne pondérée des achats, calculée depuis:
   - Les factures fournisseur (type_document_id = 14) qui contiennent ce produit
   - Formule: `(somme de (prix_ht * quantité)) / (somme de quantité)`
   - Le `prix_ht` vient de `erp_document.lignes_document.prix_ht` (prix HT de la ligne de document)
   - La quantité vient de `lignes_document.qnt`

## 📁 Fichiers créés

### 1. `add_quantity_and_valeur_unitaire_columns.sql`
Script SQL pour:
- Ajouter les colonnes `quantity` et `valeur_unitaire` à la table `products`
- Calculer et initialiser les valeurs existantes

**Utilisation:**
```sql
-- Exécuter dans la base de données erp_product
SOURCE add_quantity_and_valeur_unitaire_columns.sql;
```

### 2. `create_triggers_update_quantity_valeur_unitaire.sql`
Script SQL pour créer des triggers qui mettent à jour automatiquement `quantity` et `valeur_unitaire` lors de:
- **INSERT** d'une ligne dans `lignes_document` (facture fournisseur)
- **UPDATE** d'une ligne dans `lignes_document` (facture fournisseur)
- **DELETE** d'une ligne dans `lignes_document` (facture fournisseur)

**Utilisation:**
```sql
-- Exécuter dans la base de données erp_document
SOURCE create_triggers_update_quantity_valeur_unitaire.sql;
```

### 3. Mise à jour du modèle Sequelize
Le fichier `products/models/products.js` a été mis à jour pour inclure les nouveaux attributs:
- `quantity` : DECIMAL(15, 3)
- `valeur_unitaire` : DECIMAL(15, 3)

## 🚀 Installation

### Étape 1: Ajouter les colonnes
```bash
mysql -u [user] -p erp_product < products/add_quantity_and_valeur_unitaire_columns.sql
```

### Étape 2: Créer les triggers
```bash
mysql -u [user] -p erp_document < products/create_triggers_update_quantity_valeur_unitaire.sql
```

## 🔄 Fonctionnement automatique

Une fois les triggers installés, les valeurs de `quantity` et `valeur_unitaire` seront automatiquement mises à jour lorsque:
- Une facture fournisseur est créée avec des lignes contenant des produits
- Une ligne de facture fournisseur est modifiée
- Une ligne de facture fournisseur est supprimée

## 📊 Calcul de `valeur_unitaire`

La valeur unitaire est calculée comme une **moyenne pondérée**:

```
valeur_unitaire = (somme de (prix_ht * quantité)) / (somme de quantité)
```

Où:
- `prix_ht` = `erp_document.lignes_document.prix_ht` (prix HT de la ligne de document)
- `quantité` = `lignes_document.qnt`
- Pour toutes les factures fournisseur (type_document_id = 14) contenant ce produit

### Exemple:
- Facture 1: 10 unités avec prix_ht = 100€ → valeur = 1000€
- Facture 2: 5 unités avec prix_ht = 120€ → valeur = 600€
- **Total**: 15 unités, valeur totale = 1600€
- **valeur_unitaire** = 1600 / 15 = 106.67€

## ⚠️ Notes importantes

1. Les triggers fonctionnent uniquement pour les documents de type **FACTURE FOURNISSEUR** (type_document_id = 14)
2. Si un produit n'a pas de factures fournisseur, `valeur_unitaire` utilisera le `result_ht` depuis `erp_product.products` comme valeur par défaut
3. La `quantity` représente la quantité totale en stock (somme de `stock.quantity` pour tous les entrepôts)
4. La `valeur_unitaire` est calculée en utilisant les quantités entrées (`lignes_document.qnt`) et les prix HT (`lignes_document.prix_ht`) pour les factures fournisseur, pas la quantité en stock
5. Les valeurs sont mises à jour automatiquement via les triggers, mais peuvent aussi être recalculées manuellement en exécutant le script de migration

## 🔍 Vérification

Pour vérifier que tout fonctionne correctement:

```sql
-- Vérifier la structure de la table
DESCRIBE erp_product.products;

-- Voir quelques exemples de données
SELECT id, nom, quantity, valeur_unitaire 
FROM erp_product.products 
LIMIT 10;

-- Vérifier les triggers
SHOW TRIGGERS FROM erp_document LIKE 'update_product%';
```

## 📝 Modifications apportées

1. ✅ Ajout des colonnes `quantity` et `valeur_unitaire` à la table `products`
2. ✅ Script de migration pour calculer les valeurs initiales
3. ✅ Triggers pour mise à jour automatique
4. ✅ Mise à jour du modèle Sequelize

