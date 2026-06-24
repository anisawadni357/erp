-- Ajouter la colonne applique_sur_tous_document (boolean, défaut true) à la table taxe (erp_parametre)
-- Exécuter sur erp_parametre.

USE erp_parametre;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametre' AND TABLE_NAME = 'taxe' AND COLUMN_NAME = 'applique_sur_tous_document');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `taxe` ADD COLUMN `applique_sur_tous_document` tinyint(1) NOT NULL DEFAULT 1 COMMENT ''Applique sur tous les documents'' AFTER `applique_sur_product`',
    'SELECT "Colonne applique_sur_tous_document existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
