# Commandes de Migration - Module Paiement

## ⚠️ URGENT : Exécutez ces commandes SQL pour résoudre l'erreur

L'erreur `Unknown column 'Paiement.paiements_non_affectes'` se produit car la colonne n'existe pas encore dans la base de données.

## 📋 Méthode 1 : Via phpMyAdmin (RECOMMANDÉ)

### Étape 1 : Ouvrir phpMyAdmin
1. Ouvrez votre navigateur
2. Allez sur `http://localhost/phpmyadmin` (ou votre URL phpMyAdmin)
3. Connectez-vous avec vos identifiants MySQL

### Étape 2 : Sélectionner la base de données
1. Dans le menu de gauche, cliquez sur `module_paiement`
2. Si la base n'existe pas, créez-la d'abord

### Étape 3 : Exécuter le script SQL
1. Cliquez sur l'onglet **"SQL"** en haut
2. **COPIEZ-COLLEZ** exactement ce script :

```sql
USE module_paiement;

-- 1. Créer la table avoirs
CREATE TABLE IF NOT EXISTS avoirs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paiement_id INT NOT NULL,
    document_id INT COMMENT 'ID du document associé',
    montant DECIMAL(15, 2) NOT NULL DEFAULT 0.00 COMMENT 'Montant de l''avoir',
    reference VARCHAR(100) COMMENT 'Référence de l''avoir',
    action VARCHAR(50) DEFAULT 'vide' COMMENT 'Action disponible pour cet avoir',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_paiement_id (paiement_id),
    INDEX idx_document_id (document_id),
    FOREIGN KEY (paiement_id) REFERENCES paiements(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Ajouter la colonne paiements_non_affectes (IMPORTANT - résout l'erreur)
ALTER TABLE paiements 
ADD COLUMN paiements_non_affectes JSON DEFAULT ('[]') 
COMMENT 'Array de paiements non affectés à un document';

-- 3. Ajouter document_id à lignes_paiement
ALTER TABLE lignes_paiement 
ADD COLUMN document_id INT 
COMMENT 'ID du document associé';

-- 4. Ajouter index pour document_id
ALTER TABLE lignes_paiement 
ADD INDEX idx_document_id (document_id);

-- 5. Ajouter action à lignes_paiement
ALTER TABLE lignes_paiement 
ADD COLUMN action VARCHAR(50) DEFAULT 'vide' 
COMMENT 'Action disponible pour cette ligne de paiement';
```

3. Cliquez sur **"Exécuter"** ou appuyez sur **F9**
4. **Ignorez** les erreurs "Duplicate column name" si elles apparaissent (cela signifie que la colonne existait déjà)

### Étape 4 : Vérifier
Exécutez cette requête pour vérifier :

```sql
-- Vérifier la colonne paiements_non_affectes
DESCRIBE paiements;

-- Vérifier la table avoirs
SHOW TABLES LIKE 'avoirs';
```

Vous devriez voir :
- ✅ `paiements_non_affectes` dans la liste des colonnes de `paiements`
- ✅ La table `avoirs` dans la liste des tables

---

## 📋 Méthode 2 : Via MySQL en ligne de commande

### Windows (PowerShell ou CMD)

```powershell
# Option A : Utiliser le fichier SQL
cd C:\work-space\erp_backend\module-paiement
mysql -u root -p module_paiement < MIGRATION_URGENTE.sql

# Option B : Commande directe (remplacez root et le mot de passe)
mysql -u root -p -e "USE module_paiement; CREATE TABLE IF NOT EXISTS avoirs (id INT AUTO_INCREMENT PRIMARY KEY, paiement_id INT NOT NULL, document_id INT, montant DECIMAL(15, 2) NOT NULL DEFAULT 0.00, reference VARCHAR(100), action VARCHAR(50) DEFAULT 'vide', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX idx_paiement_id (paiement_id), INDEX idx_document_id (document_id), FOREIGN KEY (paiement_id) REFERENCES paiements(id) ON DELETE CASCADE ON UPDATE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci; ALTER TABLE paiements ADD COLUMN paiements_non_affectes JSON DEFAULT ('[]') COMMENT 'Array de paiements non affectés à un document';"
```

### Linux/Mac

```bash
cd /path/to/erp_backend/module-paiement
mysql -u root -p module_paiement < MIGRATION_URGENTE.sql
```

---

## 📋 Méthode 3 : Script Node.js automatique

```bash
cd module-paiement
node execute-migration.js
```

---

## ✅ Après la migration

1. **Redémarrez le serveur de paiement** :
   ```bash
   cd module-paiement
   # Arrêtez le serveur actuel (Ctrl+C)
   node app.js
   ```

2. **Testez l'API** :
   ```bash
   GET http://127.0.0.1:4000/api/paiements/1
   ```

L'erreur devrait être résolue ! 🎉

---

## 🔍 Vérification rapide

Pour vérifier rapidement si la colonne existe :

```sql
SELECT COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'module_paiement' 
AND TABLE_NAME = 'paiements' 
AND COLUMN_NAME = 'paiements_non_affectes';
```

Si cette requête retourne un résultat, la colonne existe ✅


