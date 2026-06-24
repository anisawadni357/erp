-- =====================================================
-- Script SQL COMPLET consolidé pour le module-client
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module-client
-- =====================================================

USE erp_client;

-- Ajouter les colonnes si elles n'existent pas
SET @col_exists_nom_entreprise = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'clients' 
    AND COLUMN_NAME = 'nom_entreprise');

SET @sql_nom_entreprise = IF(@col_exists_nom_entreprise = 0,
    'ALTER TABLE `clients` ADD COLUMN `nom_entreprise` VARCHAR(255) NULL AFTER `nom_prenom`',
    'SELECT "Colonne nom_entreprise existe déjà" AS message');
PREPARE stmt_nom_entreprise FROM @sql_nom_entreprise;
EXECUTE stmt_nom_entreprise;
DEALLOCATE PREPARE stmt_nom_entreprise;

SET @col_exists_numero_identification = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'clients' 
    AND COLUMN_NAME = 'numero_identification_fiscale');

SET @sql_numero_identification = IF(@col_exists_numero_identification = 0,
    'ALTER TABLE `clients` ADD COLUMN `numero_identification_fiscale` VARCHAR(50) NULL AFTER `nom_entreprise`',
    'SELECT "Colonne numero_identification_fiscale existe déjà" AS message');
PREPARE stmt_numero_identification FROM @sql_numero_identification;
EXECUTE stmt_numero_identification;
DEALLOCATE PREPARE stmt_numero_identification;

SET @col_exists_site_web = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'clients' 
    AND COLUMN_NAME = 'site_web');

SET @sql_site_web = IF(@col_exists_site_web = 0,
    'ALTER TABLE `clients` ADD COLUMN `site_web` VARCHAR(255) NULL AFTER `numero_identification_fiscale`',
    'SELECT "Colonne site_web existe déjà" AS message');
PREPARE stmt_site_web FROM @sql_site_web;
EXECUTE stmt_site_web;
DEALLOCATE PREPARE stmt_site_web;

-- Table: email_client
CREATE TABLE IF NOT EXISTS `email_client` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `client_id` INT NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `is_principal` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_client_id` (`client_id`),
    FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT '✅ Script SQL consolidé exécuté avec succès!' as message;

