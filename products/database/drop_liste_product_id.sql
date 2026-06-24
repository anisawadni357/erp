-- Supprime product_id de la table liste (si déjà créée avec l'ancienne version)
USE erp_product;

SET @fk_name = (
    SELECT CONSTRAINT_NAME
    FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'product_id'
      AND REFERENCED_TABLE_NAME IS NOT NULL
    LIMIT 1
);
SET @sql = IF(@fk_name IS NOT NULL,
    CONCAT('ALTER TABLE `liste` DROP FOREIGN KEY `', @fk_name, '`'),
    'SELECT "FK product_id déjà absent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'product_id'
);
SET @sql = IF(@col_exists > 0,
    'ALTER TABLE `liste` DROP COLUMN `product_id`',
    'SELECT "product_id déjà absent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
