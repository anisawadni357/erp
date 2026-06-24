-- Anciennement : ajoutait UNIQUE (station_id, user_id, ref_externe).
-- Désormais : supprime cette contrainte d'unicité (doublons autorisés côté métier)
-- et assure un index non unique pour les recherches.
-- Exécuter sur erp_document (ou la base où se trouve `documents`).

USE erp_document;

-- Supprimer l'index unique composite s'il existe
SET @exists = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'documents'
      AND INDEX_NAME = 'uniq_documents_station_user_ref_externe'
);

SET @sql = IF(
    @exists > 0,
    'ALTER TABLE `documents` DROP INDEX `uniq_documents_station_user_ref_externe`',
    'SELECT "uniq_documents_station_user_ref_externe déjà absent" AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Ancien index unique sur ref_externe seul (si présent)
SET @idx = (
    SELECT INDEX_NAME FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'documents'
      AND COLUMN_NAME = 'ref_externe'
      AND NON_UNIQUE = 0
    LIMIT 1
);

SET @sql2 = IF(
    @idx IS NOT NULL AND @idx <> '',
    CONCAT('ALTER TABLE `documents` DROP INDEX `', @idx, '`'),
    'SELECT "Pas d\'index unique legacy sur ref_externe" AS message'
);
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- Index composite non unique
SET @has_composite = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'documents'
      AND INDEX_NAME = 'idx_documents_station_user_ref_externe'
);

SET @sql3 = IF(
    @has_composite = 0,
    'ALTER TABLE `documents` ADD INDEX `idx_documents_station_user_ref_externe` (`station_id`, `user_id`, `ref_externe`)',
    'SELECT "idx_documents_station_user_ref_externe déjà présent" AS message'
);
PREPARE stmt3 FROM @sql3;
EXECUTE stmt3;
DEALLOCATE PREPARE stmt3;
