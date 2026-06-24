# Guide de Migration - Module Paiement

Ce guide explique comment appliquer les migrations pour ajouter les nouveaux champs et tables au module paiement.

## 📋 Changements à appliquer

1. **Nouvelle table : `avoirs`**
   - Table pour stocker les avoirs associés aux paiements
   - Relation : Un paiement peut avoir plusieurs avoirs

2. **Nouvelle colonne dans `paiements` : `paiements_non_affectes`**
   - Type : JSON
   - Contient un array de paiements non affectés à un document

3. **Nouvelles colonnes dans `lignes_paiement` :**
   - `document_id` : ID du document associé
   - `action` : Action disponible pour cette ligne de paiement

## 🚀 Méthodes d'exécution

### Méthode 1 : Script complet avec vérifications (Recommandé)

**Fichier : `migration_complete.sql`**

Ce script vérifie l'existence des colonnes/tables avant de les créer, évitant les erreurs.

**Avantages :**
- ✅ Pas d'erreurs si les colonnes existent déjà
- ✅ Messages de confirmation clairs
- ✅ Rapport de vérification à la fin

**Comment exécuter :**
1. Ouvrez phpMyAdmin
2. Sélectionnez la base de données `module_paiement`
3. Cliquez sur l'onglet "SQL"
4. Copiez-collez le contenu de `migration_complete.sql`
5. Cliquez sur "Exécuter"

### Méthode 2 : Script simple (Plus rapide)

**Fichier : `migration_simple.sql`**

Ce script est plus simple mais peut afficher des erreurs si les colonnes existent déjà (c'est normal, vous pouvez les ignorer).

**Avantages :**
- ✅ Plus rapide
- ✅ Plus simple à comprendre

**Inconvénients :**
- ⚠️ Peut afficher des erreurs si les colonnes existent déjà (à ignorer)

**Comment exécuter :**
1. Ouvrez phpMyAdmin
2. Sélectionnez la base de données `module_paiement`
3. Cliquez sur l'onglet "SQL"
4. Copiez-collez le contenu de `migration_simple.sql`
5. Cliquez sur "Exécuter"
6. Ignorez les erreurs "Duplicate column name" si elles apparaissent

### Méthode 3 : Via ligne de commande MySQL

```bash
# Avec le script complet
mysql -u root -p module_paiement < migration_complete.sql

# Ou avec le script simple
mysql -u root -p module_paiement < migration_simple.sql
```

## ✅ Vérification après migration

Après avoir exécuté le script, vérifiez que :

1. **Table `avoirs` existe :**
   ```sql
   SHOW TABLES LIKE 'avoirs';
   ```

2. **Colonne `paiements_non_affectes` existe dans `paiements` :**
   ```sql
   DESCRIBE paiements;
   ```
   Vous devriez voir la colonne `paiements_non_affectes` de type `json`

3. **Colonnes `document_id` et `action` existent dans `lignes_paiement` :**
   ```sql
   DESCRIBE lignes_paiement;
   ```
   Vous devriez voir les colonnes `document_id` et `action`

## 🔄 Après la migration

1. **Redémarrez le serveur de paiement :**
   ```bash
   cd module-paiement
   node app.js
   ```

2. **Testez les endpoints :**
   - `GET /api/paiements/:id` - Devrait fonctionner sans erreur
   - `POST /api/paiements` - Devrait accepter les nouveaux champs
   - `PUT /api/paiements/:id` - Devrait permettre la mise à jour

## 📝 Structure attendue

### Table `avoirs`
```sql
CREATE TABLE avoirs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    paiement_id INT NOT NULL,
    document_id INT,
    montant DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    reference VARCHAR(100),
    action VARCHAR(50) DEFAULT 'vide',
    created_at DATETIME,
    updated_at DATETIME
);
```

### Table `paiements` (ajout)
- `paiements_non_affectes` JSON DEFAULT '[]'

### Table `lignes_paiement` (ajouts)
- `document_id` INT
- `action` VARCHAR(50) DEFAULT 'vide'

## 🆘 Dépannage

### Erreur : "Table 'avoirs' doesn't exist"
- **Solution :** Exécutez le script de migration

### Erreur : "Duplicate column name"
- **Solution :** C'est normal si la colonne existe déjà. Ignorez l'erreur.

### Erreur : "Unknown column 'paiements_non_affectes'"
- **Solution :** La colonne n'a pas été créée. Vérifiez que le script s'est bien exécuté.

### Erreur : "Cannot add foreign key constraint"
- **Solution :** Vérifiez que la table `paiements` existe et que la colonne `id` est bien une clé primaire.

## 📞 Support

Si vous rencontrez des problèmes, vérifiez :
1. Que vous êtes connecté à la bonne base de données (`module_paiement`)
2. Que vous avez les permissions nécessaires (ALTER, CREATE)
3. Que les tables `paiements` et `lignes_paiement` existent déjà


