-- Remplace l'unicité globale sur code_barre par (station_id, client_id, code_barre)
-- pour permettre le même fichier d'import (mêmes codes-barres) sur plusieurs stations.
-- Exécuter sur erp_product.

USE erp_product;

SET @ix = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND INDEX_NAME = 'products_code_barre_unique'
);
SET @sql = IF(
    @ix > 0,
    'ALTER TABLE `products` DROP INDEX `products_code_barre_unique`',
    'SELECT "Index products_code_barre_unique déjà absent" AS info'
);
PREPARE s FROM @sql;
EXECUTE s;
DEALLOCATE PREPARE s;

SET @ix2 = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND INDEX_NAME = 'products_station_client_code_barre_unique'
);
SET @sql2 = IF(
    @ix2 = 0,
    'ALTER TABLE `products` ADD UNIQUE KEY `products_station_client_code_barre_unique` (`station_id`, `client_id`, `code_barre`)',
    'SELECT "Index products_station_client_code_barre_unique déjà présent" AS info'
);
PREPARE s2 FROM @sql2;
EXECUTE s2;
DEALLOCATE PREPARE s2;
