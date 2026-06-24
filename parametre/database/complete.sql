-- =====================================================
-- Script SQL COMPLET consolidé pour le module parametre
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module parametre
-- =====================================================

USE erp_parametre;

-- Table: coordonnees_station
CREATE TABLE IF NOT EXISTS `coordonnees_station` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `station_id` INT NOT NULL,
    `nom_entreprise` VARCHAR(255) NULL COMMENT 'Nom de l''entreprise',
    `adresse` TEXT NULL,
    `telephone` VARCHAR(20) NULL,
    `email` VARCHAR(100) NULL,
    `site_web` VARCHAR(255) NULL COMMENT 'Site web de l''entreprise',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_station_id` (`station_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT '✅ Script SQL consolidé exécuté avec succès!' as message;

