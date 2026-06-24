-- =====================================================
-- Script SQL consolidé pour le module-document
-- Dossier: database
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module-document du dossier database
-- =====================================================

USE erp_document;

-- =====================================================
-- SECTION 1: Ajout de colonnes à la table documents
-- =====================================================

-- Ajouter type_initial si la colonne n'existe pas
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'type_initial');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `documents` ADD COLUMN `type_initial` INT(11) DEFAULT NULL AFTER `statut_id`, ADD INDEX `idx_type_initial` (`type_initial`)',
    'SELECT "Colonne type_initial existe déjà" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Ajouter hidden_client_fields si la colonne n'existe pas
SET @col_exists_client = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'hidden_client_fields');

SET @sql_client = IF(@col_exists_client = 0,
    'ALTER TABLE `documents` ADD COLUMN `hidden_client_fields` JSON DEFAULT NULL AFTER `type_initial`',
    'SELECT "Colonne hidden_client_fields existe déjà" AS message');
PREPARE stmt_client FROM @sql_client;
EXECUTE stmt_client;
DEALLOCATE PREPARE stmt_client;

-- Ajouter hidden_fournisseur_fields si la colonne n'existe pas
SET @col_exists_fournisseur = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'hidden_fournisseur_fields');

SET @sql_fournisseur = IF(@col_exists_fournisseur = 0,
    'ALTER TABLE `documents` ADD COLUMN `hidden_fournisseur_fields` JSON DEFAULT NULL AFTER `hidden_client_fields`',
    'SELECT "Colonne hidden_fournisseur_fields existe déjà" AS message');
PREPARE stmt_fournisseur FROM @sql_fournisseur;
EXECUTE stmt_fournisseur;
DEALLOCATE PREPARE stmt_fournisseur;

-- =====================================================
-- SECTION 2: Modification de la table clients_document
-- =====================================================

-- Modifier identifiant_unique pour permettre jusqu'à 255 caractères
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'clients_document' 
    AND COLUMN_NAME = 'identifiant_unique');

SET @sql = IF(@col_exists > 0,
    'ALTER TABLE `clients_document` MODIFY COLUMN `identifiant_unique` varchar(255) DEFAULT NULL',
    'SELECT "Colonne identifiant_unique n''existe pas encore" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- SECTION 3: Création et modification de la table ajout_ligne
-- =====================================================

-- Créer la table ajout_ligne si elle n'existe pas
CREATE TABLE IF NOT EXISTS `ajout_ligne` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `contenu_text` varchar(500) DEFAULT NULL,
  `rubrique` varchar(500) DEFAULT NULL,
  `separateur` tinyint(1) DEFAULT 0,
  `sous_total` int(11) DEFAULT 0,
  `order` int(11) DEFAULT 0,
  `ligne_document_id` int(11) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ajout_ligne_ligne_document_id` (`ligne_document_id`),
  CONSTRAINT `ajout_ligne_ibfk_1` FOREIGN KEY (`ligne_document_id`) REFERENCES `lignes_document` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Modifier ajout_ligne pour rendre tous les champs optionnels (sauf id et ligne_document_id)
SET @table_exists = (SELECT COUNT(*) FROM information_schema.TABLES 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'ajout_ligne');

SET @sql = IF(@table_exists > 0,
    'ALTER TABLE `ajout_ligne` 
     MODIFY COLUMN `contenu_text` varchar(500) DEFAULT NULL,
     MODIFY COLUMN `rubrique` varchar(500) DEFAULT NULL,
     MODIFY COLUMN `separateur` tinyint(1) DEFAULT 0,
     MODIFY COLUMN `sous_total` int(11) DEFAULT 0,
     MODIFY COLUMN `order` int(11) DEFAULT 0',
    'SELECT "Table ajout_ligne n''existe pas encore" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- SECTION 4: Création de la table parametrage_doc
-- =====================================================

-- Créer la table parametrage_doc si elle n'existe pas
CREATE TABLE IF NOT EXISTS `parametrage_doc` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `document_id` int(11) NOT NULL,
  `date_echeance` enum('jours','mois','annee') DEFAULT NULL,
  `nbr_date` int(11) NOT NULL DEFAULT 0,
  `color` varchar(255) DEFAULT NULL,
  `label` varchar(255) DEFAULT NULL,
  `aff_montant_ttc` tinyint(1) NOT NULL DEFAULT 0,
  `aff_code_bar` tinyint(1) NOT NULL DEFAULT 0,
  `aff_date_echeance` tinyint(1) NOT NULL DEFAULT 0,
  `aff_date_liv` tinyint(1) NOT NULL DEFAULT 0,
  `aff_montant_total` tinyint(1) NOT NULL DEFAULT 0,
  `aff_coordonnees` tinyint(1) NOT NULL DEFAULT 0,
  `reference` tinyint(1) NOT NULL DEFAULT 0,
  `quantite` tinyint(1) NOT NULL DEFAULT 0,
  `unite` tinyint(1) NOT NULL DEFAULT 0,
  `prix_unitaire` tinyint(1) NOT NULL DEFAULT 0,
  `tva` tinyint(1) NOT NULL DEFAULT 0,
  `remise` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `document_id` (`document_id`),
  KEY `idx_document_id` (`document_id`),
  CONSTRAINT `fk_parametrage_doc_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- SECTION 5: Ajout de taxe_id à lignes_document
-- =====================================================

-- Ajouter taxe_id si la colonne n'existe pas
SET @taxe_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'taxe_id');

SET @product_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'product_id');

SET @sql_taxe = IF(
    @taxe_col_exists = 0,
    IF(
        @product_exists > 0,
        'ALTER TABLE `lignes_document` ADD COLUMN `taxe_id` int(11) DEFAULT NULL AFTER `product_id`, ADD INDEX `idx_taxe_id` (`taxe_id`)',
        'ALTER TABLE `lignes_document` ADD COLUMN `taxe_id` int(11) DEFAULT NULL AFTER `document_id`, ADD INDEX `idx_taxe_id` (`taxe_id`)'
    ),
    'SELECT "Colonne taxe_id existe déjà" AS message'
);
PREPARE stmt_taxe FROM @sql_taxe;
EXECUTE stmt_taxe;
DEALLOCATE PREPARE stmt_taxe;

SELECT '✅ Script SQL consolidé module-document exécuté avec succès!' as message;

