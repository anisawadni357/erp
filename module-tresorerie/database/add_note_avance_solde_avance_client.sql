-- OBSOLÈTE : la table erp_tresorerie.solde_avance_client a été supprimée (voir drop_solde_avance_client.sql).
-- Ajouter la colonne note_avance à solde_avance_client si elle n'existe pas
-- (utile si la table a été créée sans cette colonne)
-- Exécuter sur erp_tresorerie.

USE erp_tresorerie;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_tresorerie' AND TABLE_NAME = 'solde_avance_client' AND COLUMN_NAME = 'note_avance');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `solde_avance_client` ADD COLUMN `note_avance` TEXT DEFAULT NULL COMMENT ''Note relative aux avances en espèce'' AFTER `solde_avance`',
    'SELECT "Colonne note_avance existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
