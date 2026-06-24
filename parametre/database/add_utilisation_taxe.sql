-- Ajouter utilisation_tous, utilisation_vente, utilisation_achat (boolean, défaut 0) à la table taxe (erp_parametre)
-- Exécuter sur erp_parametre.

USE erp_parametre;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametre' AND TABLE_NAME = 'taxe' AND COLUMN_NAME = 'utilisation_tous');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `taxe` ADD COLUMN `utilisation_tous` tinyint(1) NOT NULL DEFAULT 0 COMMENT ''Utilisation tous'' AFTER `applique_sur_tous_document`',
    'SELECT "Colonne utilisation_tous existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametre' AND TABLE_NAME = 'taxe' AND COLUMN_NAME = 'utilisation_vente');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `taxe` ADD COLUMN `utilisation_vente` tinyint(1) NOT NULL DEFAULT 0 COMMENT ''Utilisation vente'' AFTER `utilisation_tous`',
    'SELECT "Colonne utilisation_vente existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametre' AND TABLE_NAME = 'taxe' AND COLUMN_NAME = 'utilisation_achat');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `taxe` ADD COLUMN `utilisation_achat` tinyint(1) NOT NULL DEFAULT 0 COMMENT ''Utilisation achat'' AFTER `utilisation_vente`',
    'SELECT "Colonne utilisation_achat existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
