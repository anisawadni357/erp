-- =====================================================
-- FIX: "Unknown column 'solde_client' in 'NEW'"
-- =====================================================
-- Ce script corrige les deux causes possibles :
--
-- A) Base erp_client : si la table clients n'a pas les colonnes
--    solde_avance / solde_client, un trigger qui fait SET NEW.solde_client
--    provoque l'erreur. On ajoute les colonnes si manquantes.
--
-- B) Base erp_tresorerie : suppression des triggers liés à l'ancienne table
--    solde_avance_client (supprimée ; synchro désormais par l'API depuis tresorerie).
--
-- Exécuter avec un utilisateur MySQL ayant accès à erp_client ET erp_tresorerie.
--
-- Comment exécuter (une seule fois) :
--   mysql -u USER -p < fix_solde_avance_triggers.sql
-- (ne pas spécifier de base : le script fait USE erp_client puis USE erp_tresorerie)
-- =====================================================

-- ---------------------------------------------------------------------------
-- ÉTAPE 0 : S'assurer que erp_client.clients a solde_avance et solde_client
-- ---------------------------------------------------------------------------

USE erp_client;

SET @col_exists_solde_avance = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_client' AND TABLE_NAME = 'clients' AND COLUMN_NAME = 'solde_avance');
SET @sql = IF(@col_exists_solde_avance = 0,
    'ALTER TABLE `clients` ADD COLUMN `solde_avance` DECIMAL(15,3) NOT NULL DEFAULT 0.000 COMMENT ''Solde avance agrégé (aligné sur tresorerie / API)''',
    'SELECT "Colonne solde_avance existe déjà" AS msg');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col_exists_solde_client = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'erp_client' AND TABLE_NAME = 'clients' AND COLUMN_NAME = 'solde_client');
SET @sql = IF(@col_exists_solde_client = 0,
    'ALTER TABLE `clients` ADD COLUMN `solde_client` DECIMAL(15,3) NOT NULL DEFAULT 0.000 COMMENT ''Solde client calculé''',
    'SELECT "Colonne solde_client existe déjà" AS msg');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ---------------------------------------------------------------------------
-- Base erp_tresorerie : supprimer les anciens triggers (table solde_avance_client supprimée)
-- ---------------------------------------------------------------------------

USE erp_tresorerie;

DROP TRIGGER IF EXISTS `sync_solde_avance_to_client_after_insert`;
DROP TRIGGER IF EXISTS `sync_solde_avance_to_client_after_update`;
DROP TRIGGER IF EXISTS `sync_solde_avance_to_client_after_delete`;
DROP TRIGGER IF EXISTS `sync_solde_client_after_solde_avance_insert`;
DROP TRIGGER IF EXISTS `sync_solde_client_after_solde_avance_update`;
DROP TRIGGER IF EXISTS `sync_solde_client_after_solde_avance_delete`;

SELECT 'Triggers solde_avance_client supprimés (synchro côté application). Voir drop_solde_avance_client.sql' AS message;
