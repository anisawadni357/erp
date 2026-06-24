-- Supprime l'unicité (station_id, user_id, ref_externe) qui provoque ER_DUP_ENTRY
-- lors de créations concurrentes ou doublons de référence.
-- Remplace par un index non unique pour les filtres.
-- Exécuter sur la base du module document (ex. erp_document).

USE erp_document;

SET @exists = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'documents'
      AND INDEX_NAME = 'uniq_documents_station_user_ref_externe'
);

SET @sql = IF(
    @exists > 0,
    'ALTER TABLE `documents` DROP INDEX `uniq_documents_station_user_ref_externe`',
    'SELECT "Index uniq_documents_station_user_ref_externe déjà absent" AS info'
);
PREPARE s FROM @sql;
EXECUTE s;
DEALLOCATE PREPARE s;

-- Index de recherche (non unique) si absent
SET @idx = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'documents'
      AND INDEX_NAME = 'idx_documents_station_user_ref_externe'
);

SET @sql2 = IF(
    @idx = 0,
    'ALTER TABLE `documents` ADD INDEX `idx_documents_station_user_ref_externe` (`station_id`, `user_id`, `ref_externe`)',
    'SELECT "idx_documents_station_user_ref_externe existe déjà" AS info'
);
PREPARE s2 FROM @sql2;
EXECUTE s2;
DEALLOCATE PREPARE s2;
