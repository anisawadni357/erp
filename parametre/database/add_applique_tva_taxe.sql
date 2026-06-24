-- Ajouter la colonne applique_tva (boolean) à la table taxe (erp_parametre)
-- Exécuter sur erp_parametre.

USE erp_parametre;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametre' AND TABLE_NAME = 'taxe' AND COLUMN_NAME = 'applique_tva');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `taxe` ADD COLUMN `applique_tva` tinyint(1) DEFAULT 1 COMMENT ''Applique TVA'' AFTER `applique_apres_tva`',
    'SELECT "Colonne applique_tva existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
