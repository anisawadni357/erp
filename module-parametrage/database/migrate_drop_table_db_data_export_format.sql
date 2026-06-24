-- data_export_format : suppression de la colonne table_db (on garde uniquement table_db_id).
-- Exécuter sur erp_parametrage après avoir backfill table_db_id.

USE erp_parametrage;

-- S'assurer que table_db_id existe
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'data_export_format' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'SELECT \"Colonne data_export_format.table_db_id absente : exécuter la migration d\\\"ajout\\\" d\\\"abord\" AS message',
    'SELECT \"OK\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Rendre table_db_id NOT NULL (si encore NULLable)
ALTER TABLE data_export_format MODIFY COLUMN table_db_id INT NOT NULL;

-- Drop index sur table_db s'il existe (nom variable)
SET @idx_name = (
  SELECT s.INDEX_NAME
  FROM information_schema.STATISTICS s
  WHERE s.TABLE_SCHEMA = 'erp_parametrage'
    AND s.TABLE_NAME = 'data_export_format'
    AND s.COLUMN_NAME = 'table_db'
  LIMIT 1
);
SET @sql = IF(@idx_name IS NOT NULL,
  CONCAT('ALTER TABLE `data_export_format` DROP INDEX `', @idx_name, '`'),
  'SELECT \"Aucun index sur table_db à supprimer\" AS message'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Drop colonne table_db si elle existe
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'data_export_format' AND COLUMN_NAME = 'table_db');
SET @sql = IF(@col_exists = 1,
    'ALTER TABLE `data_export_format` DROP COLUMN `table_db`',
    'SELECT \"Colonne table_db déjà supprimée\" AS message'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

