-- Ajouter aff_inf (boolean, défaut 0) à vente_achat (erp_parametre)
USE erp_parametre;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametre' AND TABLE_NAME = 'vente_achat' AND COLUMN_NAME = 'aff_inf');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `vente_achat` ADD COLUMN `aff_inf` tinyint(1) NOT NULL DEFAULT 0 COMMENT ''Affichage info'' AFTER `aff_inf_contact`',
    'SELECT "Colonne aff_inf existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
