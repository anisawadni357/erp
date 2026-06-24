-- Ajouter applique_sur_tous_document à la table taxe (erp_document), alignée sur parametre
-- Exécuter sur erp_document.

USE erp_document;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_document' AND TABLE_NAME = 'taxe' AND COLUMN_NAME = 'applique_sur_tous_document');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `taxe` ADD COLUMN `applique_sur_tous_document` tinyint(1) NOT NULL DEFAULT 1 COMMENT ''Applique sur tous les documents'' AFTER `applique_sur_product`',
    'SELECT "Colonne applique_sur_tous_document existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
