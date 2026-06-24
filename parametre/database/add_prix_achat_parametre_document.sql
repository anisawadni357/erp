-- Ajouter prix_achat_produit et base_calcul_prix_achat à parametre_document (erp_parametre)
-- Booléens tinyint(1), défaut 0 (false). Idempotent.

USE erp_parametre;

SET @db = DATABASE();

-- prix_achat_produit
SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = 'prix_achat_produit'
);
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `parametre_document` ADD COLUMN `prix_achat_produit` tinyint(1) NOT NULL DEFAULT 0 COMMENT ''Prix achat produit''',
    'SELECT ''Colonne prix_achat_produit existe déjà'' AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- base_calcul_prix_achat
SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = 'base_calcul_prix_achat'
);
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `parametre_document` ADD COLUMN `base_calcul_prix_achat` tinyint(1) NOT NULL DEFAULT 0 COMMENT ''Base calcul prix achat''',
    'SELECT ''Colonne base_calcul_prix_achat existe déjà'' AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT 'Migration prix_achat parametre_document terminée' AS message;
