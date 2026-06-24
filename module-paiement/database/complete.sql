-- =====================================================
-- Script SQL COMPLET consolidé pour le module-paiement
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module-paiement
-- =====================================================

CREATE DATABASE IF NOT EXISTS module_paiement;
USE module_paiement;

-- Table: paiements
CREATE TABLE IF NOT EXISTS `paiements` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `document_id` INT COMMENT 'ID du document associé (référence vers erp_document.documents.id)',
    `date_paiement` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `reference` VARCHAR(100),
    `montant_total` DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    `montant_ttc` DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    `net_a_payer` DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    `retenue_source` BOOLEAN NOT NULL DEFAULT FALSE,
    `Montant_RS` DECIMAL(15, 2) DEFAULT 0.00,
    `avec_timbre_fiscal` BOOLEAN NOT NULL DEFAULT FALSE,
    `Taux_RS` DECIMAL(10, 4) DEFAULT 0.0000,
    `montant_timbre_fiscal` DECIMAL(15, 2) DEFAULT 0.00,
    `user_id` INT NOT NULL,
    `station_id` INT,
    `statut` VARCHAR(50) DEFAULT 'en_attente',
    `avoir_id` INT,
    `type` VARCHAR(50),
    `paiements_non_affectes` DECIMAL(15, 2) DEFAULT 0.00 COMMENT 'Montant des paiements non affectés',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_document_id` (`document_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_station_id` (`station_id`),
    INDEX `idx_statut` (`statut`),
    INDEX `idx_date_paiement` (`date_paiement`),
    INDEX `idx_reference` (`reference`),
    INDEX `idx_avoir_id` (`avoir_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: lignes_paiement
CREATE TABLE IF NOT EXISTS `lignes_paiement` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `paiement_id` INT NOT NULL,
    `document_id` INT COMMENT 'ID du document associé',
    `type_paiement` ENUM('espece', 'cheque', 'virement', 'traite', 'avoir') NOT NULL,
    `montant` DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    `date_reglement` DATETIME,
    `solde_primaire` DECIMAL(15, 2) DEFAULT 0.00,
    `solde_secondaire` DECIMAL(15, 2) DEFAULT 0.00,
    `porteur` VARCHAR(255),
    `banque_id` INT,
    `numero_cheque` VARCHAR(100),
    `informations_virement` TEXT,
    `compte_bancaire_id` INT,
    `compte_source` VARCHAR(255),
    `numero_traite` VARCHAR(100),
    `date_echeance` DATETIME,
    `statut` VARCHAR(50) DEFAULT 'en_attente',
    `action` VARCHAR(50) DEFAULT 'vide' COMMENT 'Action disponible pour cette ligne de paiement',
    `fichier` VARCHAR(500) NULL COMMENT 'Chemin ou nom du fichier associé à cette ligne de paiement',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_paiement_id` (`paiement_id`),
    INDEX `idx_type_paiement` (`type_paiement`),
    INDEX `idx_statut` (`statut`),
    INDEX `idx_date_reglement` (`date_reglement`),
    INDEX `idx_date_echeance` (`date_echeance`),
    INDEX `idx_document_id` (`document_id`),
    FOREIGN KEY (`paiement_id`) REFERENCES `paiements`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: avoirs
CREATE TABLE IF NOT EXISTS `avoirs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `paiement_id` INT NOT NULL,
    `document_id` INT COMMENT 'ID du document associé',
    `montant` DECIMAL(15, 2) NOT NULL DEFAULT 0.00 COMMENT 'Montant de l''avoir',
    `reference` VARCHAR(100) COMMENT 'Référence de l''avoir',
    `action` VARCHAR(50) DEFAULT 'vide' COMMENT 'Action disponible pour cet avoir',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_paiement_id` (`paiement_id`),
    INDEX `idx_document_id` (`document_id`),
    FOREIGN KEY (`paiement_id`) REFERENCES `paiements`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: paiements_non_affectes
CREATE TABLE IF NOT EXISTS `paiements_non_affectes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `paiement_id` INT NOT NULL,
    `document_id` INT COMMENT 'ID du document associé',
    `date` DATE NOT NULL COMMENT 'Date du paiement non affecté',
    `type` VARCHAR(50) NOT NULL COMMENT 'Type de paiement: espece, cheque, virement, traite',
    `numero` VARCHAR(100) COMMENT 'Numéro du paiement (chèque, traite, etc.)',
    `montant` DECIMAL(15, 2) NOT NULL DEFAULT 0.00 COMMENT 'Montant du paiement non affecté',
    `reference` VARCHAR(100) COMMENT 'Référence du paiement non affecté',
    `action` VARCHAR(50) DEFAULT 'vide' COMMENT 'Action disponible pour ce paiement non affecté',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_paiement_id` (`paiement_id`),
    INDEX `idx_document_id` (`document_id`),
    INDEX `idx_date` (`date`),
    INDEX `idx_type` (`type`),
    FOREIGN KEY (`paiement_id`) REFERENCES `paiements`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ajouter les colonnes si elles n'existent pas
SET @col_exists_pna = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'paiements' 
    AND COLUMN_NAME = 'paiements_non_affectes');

SET @sql_pna = IF(@col_exists_pna = 0,
    'ALTER TABLE `paiements` ADD COLUMN `paiements_non_affectes` DECIMAL(15, 2) DEFAULT 0.00 COMMENT ''Montant des paiements non affectés'' AFTER `type`',
    'SELECT "Colonne paiements_non_affectes existe déjà" AS message');
PREPARE stmt_pna FROM @sql_pna;
EXECUTE stmt_pna;
DEALLOCATE PREPARE stmt_pna;

SELECT '✅ Script SQL consolidé exécuté avec succès!' as message;

