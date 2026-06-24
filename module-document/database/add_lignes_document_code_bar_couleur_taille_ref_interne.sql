-- lignes_document : code_bar, couleur, taille, ref_interne
-- Exécuter sur la base du module document (ex. erp_document).

SET @db = DATABASE();

SET @e = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'code_bar');
SET @sql = IF(@e = 0, 'ALTER TABLE `lignes_document` ADD COLUMN `code_bar` varchar(255) DEFAULT NULL AFTER `prix_achat`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @e = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'couleur');
SET @sql = IF(@e = 0, 'ALTER TABLE `lignes_document` ADD COLUMN `couleur` varchar(255) DEFAULT NULL AFTER `code_bar`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @e = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'taille');
SET @sql = IF(@e = 0, 'ALTER TABLE `lignes_document` ADD COLUMN `taille` varchar(255) DEFAULT NULL COMMENT ''Libellé taille (texte)'' AFTER `couleur`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @e = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'ref_interne');
SET @sql = IF(@e = 0, 'ALTER TABLE `lignes_document` ADD COLUMN `ref_interne` varchar(100) DEFAULT NULL COMMENT ''Référence interne article (snapshot ligne)'' AFTER `taille`', 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
