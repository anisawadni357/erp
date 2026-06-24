-- Ajoute station_id et user_id à la table liste
USE erp_product;

SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'station_id'
);
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `liste` ADD COLUMN `station_id` int(11) NULL AFTER `product_id`',
    'SELECT "station_id déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'user_id'
);
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `liste` ADD COLUMN `user_id` int(11) NULL AFTER `station_id`',
    'SELECT "user_id déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

UPDATE `liste`
SET `station_id` = COALESCE(`station_id`, 1),
    `user_id` = COALESCE(`user_id`, 1)
WHERE `station_id` IS NULL OR `user_id` IS NULL;

SET @col_nullable = (
    SELECT IS_NULLABLE FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'station_id'
);
SET @sql = IF(@col_nullable = 'YES',
    'ALTER TABLE `liste` MODIFY COLUMN `station_id` int(11) NOT NULL',
    'SELECT "station_id déjà NOT NULL" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @col_nullable = (
    SELECT IS_NULLABLE FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'user_id'
);
SET @sql = IF(@col_nullable = 'YES',
    'ALTER TABLE `liste` MODIFY COLUMN `user_id` int(11) NOT NULL',
    'SELECT "user_id déjà NOT NULL" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @idx_exists = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND INDEX_NAME = 'idx_liste_station_id'
);
SET @sql = IF(@idx_exists = 0,
    'ALTER TABLE `liste` ADD KEY `idx_liste_station_id` (`station_id`)',
    'SELECT "idx_liste_station_id déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @idx_exists = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND INDEX_NAME = 'idx_liste_user_id'
);
SET @sql = IF(@idx_exists = 0,
    'ALTER TABLE `liste` ADD KEY `idx_liste_user_id` (`user_id`)',
    'SELECT "idx_liste_user_id déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
