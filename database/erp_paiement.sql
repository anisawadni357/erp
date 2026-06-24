-- =====================================================
-- Script SQL COMPLET pour créer/synchroniser la base de données
-- Module: erp-paiement
-- Date: 2025-01-XX
-- Base de données: erp_paiement
-- =====================================================
-- IMPORTANT: Ce script crée la base de données et toutes les tables
-- =====================================================

-- Créer la base de données si elle n'existe pas
CREATE DATABASE IF NOT EXISTS erp_paiement CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Utiliser la base de données
USE erp_paiement;

-- =====================================================
-- Table: paiements
-- RELATION: Un document peut être payé 1 ou n fois (1 document -> n paiements)
--          Un paiement est attribué pour un seul document (n paiements -> 1 document)
-- =====================================================
CREATE TABLE IF NOT EXISTS paiements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    document_id INT COMMENT 'ID du document associé (référence vers erp_document.documents.id). Relation: 1 document -> n paiements',
    date_paiement DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reference VARCHAR(100),
    montant_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    montant_ttc DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    net_a_payer DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    retenue_source BOOLEAN NOT NULL DEFAULT FALSE,
    Montant_RS DECIMAL(15, 2) DEFAULT 0.00,
    avec_timbre_fiscal BOOLEAN NOT NULL DEFAULT FALSE,
    Taux_RS DECIMAL(10, 4) DEFAULT 0.0000,
    montant_timbre_fiscal DECIMAL(15, 2) DEFAULT 0.00,
    user_id INT NOT NULL,
    station_id INT,
    statut VARCHAR(50) DEFAULT 'en_attente',
    avoir_id INT,
    type VARCHAR(50),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_document_id (document_id),
    INDEX idx_user_id (user_id),
    INDEX idx_station_id (station_id),
    INDEX idx_statut (statut),
    INDEX idx_date_paiement (date_paiement),
    INDEX idx_reference (reference),
    INDEX idx_avoir_id (avoir_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: lignes_paiement
-- =====================================================
CREATE TABLE IF NOT EXISTS lignes_paiement (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paiement_id INT NOT NULL,
    type_paiement ENUM('espece', 'cheque', 'virement', 'traite') NOT NULL,
    montant DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    date_reglement DATETIME,
    solde_primaire DECIMAL(15, 2) DEFAULT 0.00,
    solde_secondaire DECIMAL(15, 2) DEFAULT 0.00,
    porteur VARCHAR(255),
    banque_id INT,
    numero_cheque VARCHAR(100),
    informations_virement TEXT,
    compte_bancaire_id INT,
    compte_source VARCHAR(255),
    numero_traite VARCHAR(100),
    date_echeance DATETIME,
    statut VARCHAR(50) DEFAULT 'en_attente',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_paiement_id (paiement_id),
    INDEX idx_type_paiement (type_paiement),
    INDEX idx_statut (statut),
    INDEX idx_date_reglement (date_reglement),
    INDEX idx_date_echeance (date_echeance),
    FOREIGN KEY (paiement_id) REFERENCES paiements(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Message de confirmation
-- =====================================================
SELECT 'Base de données erp_paiement créée avec succès!' AS message;
SELECT 'Tables créées: paiements, lignes_paiement' AS message;

