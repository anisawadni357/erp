-- Si la colonne user_id avait été ajoutée par erreur sur products, la retirer.
-- Optionnel : exécuter une seule fois sur erp_product.

USE erp_product;

SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'user_id');
SET @sql = IF(@exists > 0,
    'ALTER TABLE `products` DROP COLUMN `user_id`',
    'SELECT "Colonne user_id absente, rien à faire" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
