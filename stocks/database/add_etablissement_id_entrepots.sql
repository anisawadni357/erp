-- Lier entrepots → etablissements (erp_stocks)
USE erp_stocks;

SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'entrepots'
      AND COLUMN_NAME = 'etablissement_id'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `entrepots`
      ADD COLUMN `etablissement_id` int(11) DEFAULT NULL COMMENT ''Établissement parent'' AFTER `user_id`,
      ADD KEY `idx_entrepots_etablissement_id` (`etablissement_id`)',
    'SELECT ''Colonne etablissement_id existe déjà sur entrepots'' AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- FK (après création de etablissements)
SET @fk_exists = (
    SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'entrepots'
      AND CONSTRAINT_NAME = 'fk_entrepots_etablissement'
);

SET @sql_fk = IF(@fk_exists = 0,
    'ALTER TABLE `entrepots`
      ADD CONSTRAINT `fk_entrepots_etablissement`
        FOREIGN KEY (`etablissement_id`) REFERENCES `etablissements` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE',
    'SELECT ''FK fk_entrepots_etablissement existe déjà'' AS message');
PREPARE stmt_fk FROM @sql_fk;
EXECUTE stmt_fk;
DEALLOCATE PREPARE stmt_fk;
