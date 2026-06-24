-- Ajoute table_db_id (ref_data_module.id) aux tables d’import/export.
-- Objectif : migrer progressivement depuis table_db (string) vers un identifiant stable.
-- Exécuter sur la base erp_parametrage.

USE erp_parametrage;

-- data_import_format
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'data_import_format' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `data_import_format` ADD COLUMN `table_db_id` INT NULL AFTER `station_id`',
    'SELECT \"Colonne data_import_format.table_db_id existe déjà\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE data_import_format dif
LEFT JOIN ref_data_module rdm ON rdm.table_db = dif.table_db
SET dif.table_db_id = rdm.id
WHERE dif.table_db_id IS NULL;

ALTER TABLE data_import_format
    ADD INDEX idx_import_format_station_table_id (station_id, table_db_id);
ALTER TABLE data_import_format
    ADD CONSTRAINT fk_import_format_table_db_id
    FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
    ON DELETE SET NULL ON UPDATE CASCADE;

-- data_export_format
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'data_export_format' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `data_export_format` ADD COLUMN `table_db_id` INT NULL AFTER `station_id`',
    'SELECT \"Colonne data_export_format.table_db_id existe déjà\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE data_export_format def
LEFT JOIN ref_data_module rdm ON rdm.table_db = def.table_db
SET def.table_db_id = rdm.id
WHERE def.table_db_id IS NULL;

ALTER TABLE data_export_format
    ADD INDEX idx_export_format_station_table_id (station_id, table_db_id);
ALTER TABLE data_export_format
    ADD CONSTRAINT fk_export_format_table_db_id
    FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
    ON DELETE SET NULL ON UPDATE CASCADE;

-- data_export_destination
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'data_export_destination' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `data_export_destination` ADD COLUMN `table_db_id` INT NULL AFTER `station_id`',
    'SELECT \"Colonne data_export_destination.table_db_id existe déjà\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE data_export_destination ded
LEFT JOIN ref_data_module rdm ON rdm.table_db = ded.table_db
SET ded.table_db_id = rdm.id
WHERE ded.table_db_id IS NULL;

ALTER TABLE data_export_destination
    ADD INDEX idx_export_dest_station_table_id (station_id, table_db_id);
ALTER TABLE data_export_destination
    ADD CONSTRAINT fk_export_dest_table_db_id
    FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
    ON DELETE SET NULL ON UPDATE CASCADE;

