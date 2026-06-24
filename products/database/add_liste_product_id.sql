-- Ajoute product_id à la table liste (si absente)
USE erp_product;

SET @col_exists = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'product_id'
);
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `liste` ADD COLUMN `product_id` int(11) NULL AFTER `descrip`',
    'SELECT "product_id déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

UPDATE `liste`
SET `product_id` = (SELECT MIN(`id`) FROM `products`)
WHERE `product_id` IS NULL
  AND EXISTS (SELECT 1 FROM `products`);

SET @col_nullable = (
    SELECT IS_NULLABLE FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND COLUMN_NAME = 'product_id'
);
SET @sql = IF(@col_nullable = 'YES',
    'ALTER TABLE `liste` MODIFY COLUMN `product_id` int(11) NOT NULL',
    'SELECT "product_id déjà NOT NULL" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @idx_exists = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND INDEX_NAME = 'idx_liste_product_id'
);
SET @sql = IF(@idx_exists = 0,
    'ALTER TABLE `liste` ADD KEY `idx_liste_product_id` (`product_id`)',
    'SELECT "idx_liste_product_id déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @fk_exists = (
    SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'liste'
      AND CONSTRAINT_NAME = 'fk_liste_product'
);
SET @sql = IF(@fk_exists = 0,
    'ALTER TABLE `liste` ADD CONSTRAINT `fk_liste_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE',
    'SELECT "fk_liste_product déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
