-- Migration "core" : remplacer table_db (string) par table_db_id (ref_data_module.id)
-- Tables concernées : param_table, param_rule, param_audit_log
-- Exécuter sur erp_parametrage.

USE erp_parametrage;

-- ---------------------------------------------------------------------------
-- param_table
-- ---------------------------------------------------------------------------
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'param_table' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `param_table` ADD COLUMN `table_db_id` INT NULL AFTER `id`',
    'SELECT \"Colonne param_table.table_db_id existe déjà\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE param_table pt
LEFT JOIN ref_data_module rdm ON rdm.table_db = pt.table_db
SET pt.table_db_id = rdm.id
WHERE pt.table_db_id IS NULL;

ALTER TABLE param_table
    MODIFY COLUMN table_db_id INT NOT NULL;

-- Remplacer l'unique (si présent) : (station_id, table_db, champ_db) -> (station_id, table_db_id, champ_db)
-- Selon l'historique, le nom peut déjà exister ou varier : à ajuster si nécessaire.
ALTER TABLE param_table DROP INDEX uk_param_table_station_table_champ;
ALTER TABLE param_table ADD UNIQUE KEY uk_param_table_station_table_champ (station_id, table_db_id, champ_db);

ALTER TABLE param_table
    ADD CONSTRAINT fk_param_table_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
    ON DELETE CASCADE ON UPDATE CASCADE;

-- Optionnel (quand tout le code est migré) :
-- ALTER TABLE param_table DROP COLUMN table_db;

-- ---------------------------------------------------------------------------
-- param_rule
-- ---------------------------------------------------------------------------
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'param_rule' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `param_rule` ADD COLUMN `table_db_id` INT NULL AFTER `station_id`',
    'SELECT \"Colonne param_rule.table_db_id existe déjà\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE param_rule pr
LEFT JOIN ref_data_module rdm ON rdm.table_db = pr.table_db
SET pr.table_db_id = rdm.id
WHERE pr.table_db_id IS NULL;

ALTER TABLE param_rule
    MODIFY COLUMN table_db_id INT NOT NULL;

ALTER TABLE param_rule
    ADD INDEX idx_param_rule_station_table_id (station_id, table_db_id);
ALTER TABLE param_rule
    ADD CONSTRAINT fk_param_rule_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
    ON DELETE CASCADE ON UPDATE CASCADE;

-- Optionnel :
-- ALTER TABLE param_rule DROP COLUMN table_db;

-- ---------------------------------------------------------------------------
-- param_audit_log
-- ---------------------------------------------------------------------------
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_parametrage' AND TABLE_NAME = 'param_audit_log' AND COLUMN_NAME = 'table_db_id');
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `param_audit_log` ADD COLUMN `table_db_id` INT NULL AFTER `station_id`',
    'SELECT \"Colonne param_audit_log.table_db_id existe déjà\" AS message');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE param_audit_log pal
LEFT JOIN ref_data_module rdm ON rdm.table_db = pal.table_db
SET pal.table_db_id = rdm.id
WHERE pal.table_db_id IS NULL;

ALTER TABLE param_audit_log
    MODIFY COLUMN table_db_id INT NOT NULL;

ALTER TABLE param_audit_log
    ADD INDEX idx_param_audit_station_table_id (station_id, table_db_id);
ALTER TABLE param_audit_log
    ADD CONSTRAINT fk_param_audit_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
    ON DELETE CASCADE ON UPDATE CASCADE;

-- Optionnel :
-- ALTER TABLE param_audit_log DROP COLUMN table_db;

