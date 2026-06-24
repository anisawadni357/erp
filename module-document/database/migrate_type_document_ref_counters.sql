-- Compteur ref_externe par (station_id, user_id, type_document_id).
-- 1) Créer type_document_ref_counters
-- 2) Backfill depuis documents + ancien type_documents.ref_counter
-- 3) Supprimer type_documents.ref_counter
-- Exécuter sur la base document (ex. erp_document).

-- ---------------------------------------------------------------------------
-- 1) Table
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `type_document_ref_counters` (
    `id` int NOT NULL AUTO_INCREMENT,
    `station_id` int NOT NULL DEFAULT 0 COMMENT '0 = document sans station',
    `user_id` int NOT NULL,
    `type_document_id` int NOT NULL,
    `ref_counter` int NOT NULL DEFAULT 0,
    `created_at` datetime DEFAULT NULL,
    `updated_at` datetime DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_type_doc_ref_station_user_type` (`station_id`, `user_id`, `type_document_id`),
    KEY `idx_tdr_type` (`type_document_id`),
    CONSTRAINT `fk_tdr_type_document` FOREIGN KEY (`type_document_id`) REFERENCES `type_documents` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- 2) Backfill : une ligne par (station, user, type) déjà présents dans documents
--    ref_counter initial = ancienne valeur globale type_documents.ref_counter (meilleure approximation)
-- ---------------------------------------------------------------------------
INSERT INTO `type_document_ref_counters` (`station_id`, `user_id`, `type_document_id`, `ref_counter`, `created_at`, `updated_at`)
SELECT DISTINCT
    COALESCE(d.`station_id`, 0) AS `station_id`,
    d.`user_id`,
    d.`type_document_id`,
    COALESCE(td.`ref_counter`, 0) AS `ref_counter`,
    NOW(),
    NOW()
FROM `documents` d
INNER JOIN `type_documents` td ON td.`id` = d.`type_document_id`
WHERE d.`user_id` IS NOT NULL
ON DUPLICATE KEY UPDATE
    `ref_counter` = GREATEST(`type_document_ref_counters`.`ref_counter`, VALUES(`ref_counter`)),
    `updated_at` = NOW();

-- Types jamais utilisés : pas de ligne (compteur créé à la 1ère création de document)

-- ---------------------------------------------------------------------------
-- 3) Supprimer ref_counter de type_documents (si la colonne existe)
-- ---------------------------------------------------------------------------
SET @col = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'type_documents'
      AND COLUMN_NAME = 'ref_counter'
);
SET @sql = IF(@col > 0,
    'ALTER TABLE `type_documents` DROP COLUMN `ref_counter`',
    'SELECT "Colonne type_documents.ref_counter absente" AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
