-- Attributs produits : code_barre (unique), couleur, taille, rayon, famille, sous_famille
-- Exécuter sur erp_product.

USE erp_product;

SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'code_barre');
SET @sql = IF(@exists = 0,
    'ALTER TABLE `products` ADD COLUMN `code_barre` varchar(255) DEFAULT NULL COMMENT ''Code-barres unique'' AFTER `ref_fabricant`',
    'SELECT "code_barre déjà présent" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @ix = (SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND INDEX_NAME = 'products_code_barre_unique');
SET @sql2 = IF(@ix = 0,
    'CREATE UNIQUE INDEX `products_code_barre_unique` ON `products` (`code_barre`)',
    'SELECT "Index products_code_barre_unique déjà présent" AS info');
PREPARE s2 FROM @sql2; EXECUTE s2; DEALLOCATE PREPARE s2;

SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'couleur');
SET @sql = IF(@exists = 0, 'ALTER TABLE `products` ADD COLUMN `couleur` varchar(255) DEFAULT NULL AFTER `code_barre`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'taille');
SET @sql = IF(@exists = 0, 'ALTER TABLE `products` ADD COLUMN `taille` varchar(255) DEFAULT NULL COMMENT ''Libellé taille (texte)'' AFTER `couleur`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'rayon');
SET @sql = IF(@exists = 0, 'ALTER TABLE `products` ADD COLUMN `rayon` varchar(255) DEFAULT NULL AFTER `taille`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'famille');
SET @sql = IF(@exists = 0, 'ALTER TABLE `products` ADD COLUMN `famille` varchar(255) DEFAULT NULL AFTER `rayon`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'sous_famille');
SET @sql = IF(@exists = 0, 'ALTER TABLE `products` ADD COLUMN `sous_famille` varchar(255) DEFAULT NULL AFTER `famille`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
