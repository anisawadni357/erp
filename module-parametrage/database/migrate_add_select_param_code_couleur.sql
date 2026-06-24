-- Ajouter code et couleur à select_param (bases déjà créées sans ces colonnes).
-- Adapter USE si besoin.

SET @db = DATABASE();

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'select_param' AND COLUMN_NAME = 'code');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `select_param` ADD COLUMN `code` VARCHAR(255) NULL AFTER `libelle`',
    'SELECT "Colonne code existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'select_param' AND COLUMN_NAME = 'couleur');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `select_param` ADD COLUMN `couleur` VARCHAR(64) NULL AFTER `code`',
    'SELECT "Colonne couleur existe déjà" AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
