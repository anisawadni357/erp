-- Matricule fiscal sur entrepots (erp_stocks)
USE erp_stocks;

SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'entrepots'
      AND COLUMN_NAME = 'matricule_fiscal'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `entrepots` ADD COLUMN `matricule_fiscal` text DEFAULT NULL COMMENT ''Matricule fiscal'' AFTER `pays`',
    'SELECT ''Colonne matricule_fiscal existe déjà sur entrepots'' AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
