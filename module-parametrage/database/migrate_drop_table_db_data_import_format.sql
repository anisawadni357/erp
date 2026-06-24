-- data_import_format : suppression de la colonne table_db (on garde uniquement table_db_id).
-- Exécuter sur erp_parametrage après avoir backfill table_db_id.

USE erp_parametrage;

-- Ajouter table_db_id si absent
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'data_import_format' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `data_import_format` ADD COLUMN `table_db_id` INT NULL AFTER `station_id`',
    'SELECT \"Colonne data_import_format.table_db_id existe déjà\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Backfill depuis table_db (string) -> ref_data_module.id
UPDATE data_import_format dif
LEFT JOIN ref_data_module rdm ON rdm.table_db = dif.table_db
SET dif.table_db_id = rdm.id
WHERE dif.table_db_id IS NULL;

-- Si des NULL restent : il manque un mapping dans ref_data_module
-- SELECT * FROM data_import_format WHERE table_db_id IS NULL;

-- Rendre NOT NULL
ALTER TABLE data_import_format MODIFY COLUMN table_db_id INT NOT NULL;

-- Drop index sur table_db s'il existe (nom variable)
SET @idx_name = (
  SELECT s.INDEX_NAME
  FROM information_schema.STATISTICS s
  WHERE s.TABLE_SCHEMA = 'erp_parametrage'
    AND s.TABLE_NAME = 'data_import_format'
    AND s.COLUMN_NAME = 'table_db'
  LIMIT 1
);
SET @sql = IF(@idx_name IS NOT NULL,
  CONCAT('ALTER TABLE `data_import_format` DROP INDEX `', @idx_name, '`'),
  'SELECT \"Aucun index sur table_db à supprimer\" AS message'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Ajouter index + FK sur table_db_id (si absents)
ALTER TABLE data_import_format
  ADD INDEX idx_import_format_station_table_id (station_id, table_db_id);

ALTER TABLE data_import_format
  ADD CONSTRAINT fk_import_format_table_db_id
  FOREIGN KEY (table_db_id) REFERENCES ref_data_module(id)
  ON DELETE CASCADE ON UPDATE CASCADE;

-- Drop colonne table_db si elle existe
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'data_import_format' AND COLUMN_NAME = 'table_db');
SET @sql = IF(@col_exists = 1,
    'ALTER TABLE `data_import_format` DROP COLUMN `table_db`',
    'SELECT \"Colonne table_db déjà supprimée\" AS message'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

