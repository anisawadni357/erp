-- =====================================================
-- Script SQL COMPLET consolidé pour le module-document
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module-document
-- =====================================================
-- IMPORTANT: Remplacez 'erp_document' par le nom réel de votre base de données
-- =====================================================

USE erp_document;

-- =====================================================
-- ÉTAPE 1: Supprimer les triggers existants
-- =====================================================

DROP TRIGGER IF EXISTS `generate_ref_externe`;
DROP TRIGGER IF EXISTS `calculate_ligne_totals`;
DROP TRIGGER IF EXISTS `calculate_ligne_totals_update`;
DROP TRIGGER IF EXISTS `update_document_totals`;
DROP TRIGGER IF EXISTS `update_document_totals_on_delete`;
DROP TRIGGER IF EXISTS `update_document_totals_on_update`;

-- =====================================================
-- ÉTAPE 2: Créer les tables de référence
-- =====================================================

-- Table: type_documents
CREATE TABLE IF NOT EXISTS `type_documents` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titre` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: statut_documents
CREATE TABLE IF NOT EXISTS `statut_documents` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titre` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `couleur` varchar(20) DEFAULT '#007bff',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: reference_model_config
CREATE TABLE IF NOT EXISTS `reference_model_config` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `model_type` int(11) NOT NULL DEFAULT 1 COMMENT 'Type de modèle (1-5)',
  `current_counter` int(11) NOT NULL DEFAULT 0 COMMENT 'Compteur actuel pour générer les références',
  `prefix` varchar(50) DEFAULT NULL COMMENT 'Préfixe optionnel (ex: FAC)',
  `description` varchar(255) DEFAULT NULL COMMENT 'Description du modèle',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_model_type` (`model_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- ÉTAPE 3: Créer la table documents avec toutes les colonnes
-- =====================================================

CREATE TABLE IF NOT EXISTS `documents` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ref_externe` varchar(50) NOT NULL,
  `reference_model_type` int(11) DEFAULT 1 COMMENT 'Modèle de référence utilisé (1-5)',
  `date` datetime NOT NULL,
  `date_livraison` datetime DEFAULT NULL,
  `note` text DEFAULT NULL,
  `total_ht` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total_tva` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total_ttc` decimal(15,2) NOT NULL DEFAULT 0.00,
  `timbre_fiscal` decimal(15,2) NOT NULL DEFAULT 0.00,
  `net_payer` decimal(15,2) NOT NULL DEFAULT 0.00,
  `user_id` int(11) NOT NULL,
  `station_id` int(11) DEFAULT NULL,
  `entrepot_id` int(11) DEFAULT NULL COMMENT 'ID de l''entrepôt source',
  `entrepot_dest_id` int(11) DEFAULT NULL COMMENT 'ID de l''entrepôt de destination (pour les documents de type BON TRANSFERT)',
  `type_document_id` int(11) NOT NULL,
  `statut_id` int(11) NOT NULL,
  `type_initial` int(11) DEFAULT NULL,
  `hidden_client_fields` json DEFAULT NULL,
  `hidden_fournisseur_fields` json DEFAULT NULL,
  `document_original_id` int(11) DEFAULT NULL COMMENT 'ID du document original (pour les avoirs)',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_documents_station_user_ref_externe` (`station_id`, `user_id`, `ref_externe`),
  KEY `idx_type_document_id` (`type_document_id`),
  KEY `idx_statut_id` (`statut_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_entrepot_id` (`entrepot_id`),
  KEY `idx_entrepot_dest_id` (`entrepot_dest_id`),
  KEY `idx_type_initial` (`type_initial`),
  KEY `idx_documents_reference_model_type` (`reference_model_type`),
  CONSTRAINT `fk_documents_type_document` FOREIGN KEY (`type_document_id`) REFERENCES `type_documents` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_documents_statut` FOREIGN KEY (`statut_id`) REFERENCES `statut_documents` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Ajouter les colonnes si elles n'existent pas déjà
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'type_initial');

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `documents` ADD COLUMN `type_initial` int(11) DEFAULT NULL AFTER `statut_id`, ADD INDEX `idx_type_initial` (`type_initial`)',
    'SELECT "Colonne type_initial existe déjà" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @col_exists_client = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'hidden_client_fields');

SET @sql_client = IF(@col_exists_client = 0,
    'ALTER TABLE `documents` ADD COLUMN `hidden_client_fields` json DEFAULT NULL AFTER `type_initial`',
    'SELECT "Colonne hidden_client_fields existe déjà" AS message');
PREPARE stmt_client FROM @sql_client;
EXECUTE stmt_client;
DEALLOCATE PREPARE stmt_client;

SET @col_exists_fournisseur = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'hidden_fournisseur_fields');

SET @sql_fournisseur = IF(@col_exists_fournisseur = 0,
    'ALTER TABLE `documents` ADD COLUMN `hidden_fournisseur_fields` json DEFAULT NULL AFTER `hidden_client_fields`',
    'SELECT "Colonne hidden_fournisseur_fields existe déjà" AS message');
PREPARE stmt_fournisseur FROM @sql_fournisseur;
EXECUTE stmt_fournisseur;
DEALLOCATE PREPARE stmt_fournisseur;

SET @col_exists_ref_model = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'reference_model_type');

SET @sql_ref_model = IF(@col_exists_ref_model = 0,
    'ALTER TABLE `documents` ADD COLUMN `reference_model_type` INT(11) NULL DEFAULT 1 COMMENT ''Modèle de référence utilisé (1-5)'' AFTER `ref_externe`, ADD INDEX `idx_documents_reference_model_type` (`reference_model_type`)',
    'SELECT "Colonne reference_model_type existe déjà" AS message');
PREPARE stmt_ref_model FROM @sql_ref_model;
EXECUTE stmt_ref_model;
DEALLOCATE PREPARE stmt_ref_model;

SET @col_exists_original = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'documents' 
    AND COLUMN_NAME = 'document_original_id');

SET @sql_original = IF(@col_exists_original = 0,
    'ALTER TABLE `documents` ADD COLUMN `document_original_id` int(11) DEFAULT NULL COMMENT ''ID du document original (pour les avoirs)'' AFTER `hidden_fournisseur_fields`',
    'SELECT "Colonne document_original_id existe déjà" AS message');
PREPARE stmt_original FROM @sql_original;
EXECUTE stmt_original;
DEALLOCATE PREPARE stmt_original;

-- =====================================================
-- ÉTAPE 4: Créer les tables liées
-- =====================================================

-- Table: clients_document (avec identifiant_unique de 255 caractères)
CREATE TABLE IF NOT EXISTS `clients_document` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom_client` varchar(200) NOT NULL,
  `identifiant_unique` varchar(255) DEFAULT NULL,
  `adresse` text DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `telephone` varchar(20) DEFAULT NULL,
  `client_id` int(11) NOT NULL,
  `document_id` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `identifiant_unique` (`identifiant_unique`),
  KEY `idx_client_id` (`client_id`),
  KEY `idx_document_id` (`document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Modifier identifiant_unique pour permettre jusqu'à 255 caractères
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'clients_document' 
    AND COLUMN_NAME = 'identifiant_unique');

SET @sql = IF(@col_exists > 0,
    'ALTER TABLE `clients_document` MODIFY COLUMN `identifiant_unique` varchar(255) DEFAULT NULL',
    'SELECT "Colonne identifiant_unique n''existe pas encore, sera créée avec la bonne longueur" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Ajouter client_id si nécessaire
SET @col_exists_client_id = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'clients_document' 
    AND COLUMN_NAME = 'client_id');

SET @sql_client_id = IF(@col_exists_client_id = 0,
    'ALTER TABLE `clients_document` ADD COLUMN `client_id` INT(11) NOT NULL AFTER `telephone`',
    'SELECT "Colonne client_id existe déjà" AS message');
PREPARE stmt_client_id FROM @sql_client_id;
EXECUTE stmt_client_id;
DEALLOCATE PREPARE stmt_client_id;

-- Table: fornisseurs
CREATE TABLE IF NOT EXISTS `fornisseurs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom_entreprise` varchar(200) NOT NULL,
  `numero_identification_fiscale` varchar(50) DEFAULT NULL,
  `responsable` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `adresse` text DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `fournisseur_id` int(11) DEFAULT NULL,
  `document_id` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_fournisseur_id` (`fournisseur_id`),
  KEY `idx_document_id` (`document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Ajouter fournisseur_id si nécessaire
SET @col_exists_fournisseur_id = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'fornisseurs' 
    AND COLUMN_NAME = 'fournisseur_id');

SET @sql_fournisseur_id = IF(@col_exists_fournisseur_id = 0,
    'ALTER TABLE `fornisseurs` ADD COLUMN `fournisseur_id` INT(11) NULL AFTER `email`',
    'SELECT "Colonne fournisseur_id existe déjà" AS message');
PREPARE stmt_fournisseur_id FROM @sql_fournisseur_id;
EXECUTE stmt_fournisseur_id;
DEALLOCATE PREPARE stmt_fournisseur_id;

-- Table: lignes_document
CREATE TABLE IF NOT EXISTS `lignes_document` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `libelle` varchar(500) NOT NULL,
  `description` text DEFAULT NULL,
  `qnt` decimal(10,3) NOT NULL DEFAULT 0.000,
  `prix_ht` decimal(15,2) NOT NULL DEFAULT 0.00,
  `remise` decimal(5,2) DEFAULT 0.00,
  `tva` decimal(5,2) NOT NULL DEFAULT 0.00,
  `total_ht` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total_ttc` decimal(15,2) NOT NULL DEFAULT 0.00,
  `document_id` int(11) NOT NULL,
  `product_id` int(11) DEFAULT NULL,
  `taxe_id` int(11) DEFAULT NULL,
  `reference` varchar(100) DEFAULT NULL COMMENT 'Référence interne du produit (ref_interne)',
  `prix_vente` decimal(15,2) DEFAULT NULL COMMENT 'Prix de vente du produit',
  `prix_achat` decimal(15,2) DEFAULT NULL COMMENT 'Prix d''achat du produit',
  `code_bar` varchar(255) DEFAULT NULL,
  `couleur` varchar(255) DEFAULT NULL,
  `taille` varchar(255) DEFAULT NULL COMMENT 'Libellé taille (texte)',
  `ref_interne` varchar(100) DEFAULT NULL COMMENT 'Référence interne article (snapshot ligne)',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_document_id` (`document_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_taxe_id` (`taxe_id`),
  KEY `idx_lignes_document_reference` (`reference`),
  CONSTRAINT `fk_lignes_document_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Ajouter les colonnes si elles n'existent pas
SET @product_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'product_id');

SET @sql_product = IF(@product_col_exists = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `product_id` int(11) DEFAULT NULL AFTER `document_id`, ADD INDEX `idx_product_id` (`product_id`)',
    'SELECT "Colonne product_id existe déjà" AS message');
PREPARE stmt_product FROM @sql_product;
EXECUTE stmt_product;
DEALLOCATE PREPARE stmt_product;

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

SET @remise_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'remise');

SET @sql_remise = IF(@remise_col_exists = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `remise` DECIMAL(5, 2) NULL DEFAULT 0.00 AFTER `prix_ht`',
    'SELECT "Colonne remise existe déjà" AS message');
PREPARE stmt_remise FROM @sql_remise;
EXECUTE stmt_remise;
DEALLOCATE PREPARE stmt_remise;

SET @description_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'description');

SET @sql_description = IF(@description_col_exists = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `description` TEXT NULL AFTER `libelle`',
    'SELECT "Colonne description existe déjà" AS message');
PREPARE stmt_description FROM @sql_description;
EXECUTE stmt_description;
DEALLOCATE PREPARE stmt_description;

-- Table taxe (comme dans parametre) + table de liaison lignes_document_taxe
-- Voir add_taxe_column.sql pour la création détaillée si les tables n'existent pas encore.
SET @taxe_table_exists = (SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'taxe');
SET @ldt_table_exists = (SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lignes_document_taxe');

SET @reference_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'reference');

SET @sql_reference = IF(@reference_col_exists = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `reference` VARCHAR(100) NULL COMMENT ''Référence interne du produit (ref_interne)'' AFTER `product_id`, ADD INDEX `idx_lignes_document_reference` (`reference`)',
    'SELECT "Colonne reference existe déjà" AS message');
PREPARE stmt_reference FROM @sql_reference;
EXECUTE stmt_reference;
DEALLOCATE PREPARE stmt_reference;

SET @prix_vente_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'prix_vente');

SET @sql_prix_vente = IF(@prix_vente_col_exists = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `prix_vente` DECIMAL(15, 2) NULL DEFAULT NULL COMMENT ''Prix de vente du produit'' AFTER `reference`',
    'SELECT "Colonne prix_vente existe déjà" AS message');
PREPARE stmt_prix_vente FROM @sql_prix_vente;
EXECUTE stmt_prix_vente;
DEALLOCATE PREPARE stmt_prix_vente;

SET @prix_achat_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'prix_achat');

SET @sql_prix_achat = IF(@prix_achat_col_exists = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `prix_achat` DECIMAL(15, 2) NULL DEFAULT NULL COMMENT ''Prix d''achat du produit'' AFTER `prix_vente`',
    'SELECT "Colonne prix_achat existe déjà" AS message');
PREPARE stmt_prix_achat FROM @sql_prix_achat;
EXECUTE stmt_prix_achat;
DEALLOCATE PREPARE stmt_prix_achat;

SET @code_bar_ld = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'code_bar');
SET @sql_code_bar_ld = IF(@code_bar_ld = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `code_bar` varchar(255) DEFAULT NULL AFTER `prix_achat`',
    'SELECT "Colonne code_bar lignes_document existe déjà" AS message');
PREPARE stmt_code_bar_ld FROM @sql_code_bar_ld;
EXECUTE stmt_code_bar_ld;
DEALLOCATE PREPARE stmt_code_bar_ld;

SET @couleur_ld = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'couleur');
SET @sql_couleur_ld = IF(@couleur_ld = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `couleur` varchar(255) DEFAULT NULL AFTER `code_bar`',
    'SELECT "Colonne couleur lignes_document existe déjà" AS message');
PREPARE stmt_couleur_ld FROM @sql_couleur_ld;
EXECUTE stmt_couleur_ld;
DEALLOCATE PREPARE stmt_couleur_ld;

SET @taille_ld = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'taille');
SET @sql_taille_ld = IF(@taille_ld = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `taille` varchar(255) DEFAULT NULL COMMENT ''Libellé taille (texte)'' AFTER `couleur`',
    'SELECT "Colonne taille lignes_document existe déjà" AS message');
PREPARE stmt_taille_ld FROM @sql_taille_ld;
EXECUTE stmt_taille_ld;
DEALLOCATE PREPARE stmt_taille_ld;

SET @ref_interne_ld = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lignes_document' AND COLUMN_NAME = 'ref_interne');
SET @sql_ref_interne_ld = IF(@ref_interne_ld = 0,
    'ALTER TABLE `lignes_document` ADD COLUMN `ref_interne` varchar(100) DEFAULT NULL COMMENT ''Référence interne article (snapshot ligne)'' AFTER `taille`',
    'SELECT "Colonne ref_interne lignes_document existe déjà" AS message');
PREPARE stmt_ref_interne_ld FROM @sql_ref_interne_ld;
EXECUTE stmt_ref_interne_ld;
DEALLOCATE PREPARE stmt_ref_interne_ld;

-- Table: ajout_ligne (tous les champs optionnels sauf id et ligne_document_id)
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

-- Modifier ajout_ligne pour rendre tous les champs optionnels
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
    'SELECT "Table ajout_ligne n''existe pas encore, sera créée avec les bonnes valeurs par défaut" AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Table: parametrage_doc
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

-- Table: entreprises
CREATE TABLE IF NOT EXISTS `entreprises` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom_entreprise` varchar(200) NOT NULL,
  `adresse` text DEFAULT NULL,
  `matricule_fiscale` varchar(50) DEFAULT NULL,
  `telephone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `document_id` int(11) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_document_id` (`document_id`),
  CONSTRAINT `fk_entreprises_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: projets
CREATE TABLE IF NOT EXISTS `projets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `id_projet` varchar(50) DEFAULT NULL,
  `titre` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `document_id` int(11) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_document_id` (`document_id`),
  CONSTRAINT `fk_projets_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: coordonnees_bancaires
CREATE TABLE IF NOT EXISTS `coordonnees_bancaires` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) NOT NULL,
  `rib` varchar(50) NOT NULL,
  `banque` varchar(100) DEFAULT NULL,
  `agence` varchar(100) DEFAULT NULL,
  `document_id` int(11) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_document_id` (`document_id`),
  CONSTRAINT `fk_coordonnees_bancaires_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =====================================================
-- ÉTAPE 5: Recréer les triggers (sans DEFINER)
-- =====================================================

DELIMITER $$

CREATE TRIGGER `calculate_ligne_totals` BEFORE INSERT ON `lignes_document` FOR EACH ROW BEGIN
    DECLARE remise DECIMAL(5,2) DEFAULT 0;
    DECLARE total_avant_remise DECIMAL(15,2);
    DECLARE montant_remise DECIMAL(15,2);
    
    SET remise = COALESCE(NEW.remise, 0);
    SET total_avant_remise = NEW.qnt * NEW.prix_ht;
    SET montant_remise = total_avant_remise * (remise / 100);
    SET NEW.total_ht = total_avant_remise - montant_remise;
    SET NEW.total_ttc = NEW.total_ht + (NEW.total_ht * NEW.tva / 100);
END$$

CREATE TRIGGER `calculate_ligne_totals_update` BEFORE UPDATE ON `lignes_document` FOR EACH ROW BEGIN
    DECLARE remise DECIMAL(5,2) DEFAULT 0;
    DECLARE total_avant_remise DECIMAL(15,2);
    DECLARE montant_remise DECIMAL(15,2);
    
    SET remise = COALESCE(NEW.remise, 0);
    SET total_avant_remise = NEW.qnt * NEW.prix_ht;
    SET montant_remise = total_avant_remise * (remise / 100);
    SET NEW.total_ht = total_avant_remise - montant_remise;
    SET NEW.total_ttc = NEW.total_ht + (NEW.total_ht * NEW.tva / 100);
END$$

CREATE TRIGGER `update_document_totals` AFTER INSERT ON `lignes_document` FOR EACH ROW BEGIN
    UPDATE documents 
    SET total_ht = (
        SELECT COALESCE(SUM(total_ht), 0) 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    ),
    total_tva = (
        SELECT COALESCE(SUM(total_ttc - total_ht), 0) 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    ),
    total_ttc = (
        SELECT COALESCE(SUM(total_ttc), 0) 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    ),
    net_payer = (
        SELECT COALESCE(SUM(total_ttc), 0) + timbre_fiscal 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    )
    WHERE id = NEW.document_id;
END$$

CREATE TRIGGER `update_document_totals_on_delete` AFTER DELETE ON `lignes_document` FOR EACH ROW BEGIN
    UPDATE documents 
    SET total_ht = (
        SELECT COALESCE(SUM(total_ht), 0) 
        FROM lignes_document 
        WHERE document_id = OLD.document_id
    ),
    total_tva = (
        SELECT COALESCE(SUM(total_ttc - total_ht), 0) 
        FROM lignes_document 
        WHERE document_id = OLD.document_id
    ),
    total_ttc = (
        SELECT COALESCE(SUM(total_ttc), 0) 
        FROM lignes_document 
        WHERE document_id = OLD.document_id
    ),
    net_payer = (
        SELECT COALESCE(SUM(total_ttc), 0) + timbre_fiscal 
        FROM lignes_document 
        WHERE document_id = OLD.document_id
    )
    WHERE id = OLD.document_id;
END$$

CREATE TRIGGER `update_document_totals_on_update` AFTER UPDATE ON `lignes_document` FOR EACH ROW BEGIN
    UPDATE documents 
    SET total_ht = (
        SELECT COALESCE(SUM(total_ht), 0) 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    ),
    total_tva = (
        SELECT COALESCE(SUM(total_ttc - total_ht), 0) 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    ),
    total_ttc = (
        SELECT COALESCE(SUM(total_ttc), 0) 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    ),
    net_payer = (
        SELECT COALESCE(SUM(total_ttc), 0) + timbre_fiscal 
        FROM lignes_document 
        WHERE document_id = NEW.document_id
    )
    WHERE id = NEW.document_id;
END$$

DELIMITER ;

-- =====================================================
-- ÉTAPE 6: Insérer les données initiales
-- =====================================================

-- Insérer les types de documents de base
INSERT IGNORE INTO `type_documents` (`id`, `titre`, `description`, `created_at`, `updated_at`) VALUES
(7, 'DEVIS', 'Document de proposition commerciale avec prix et conditions', NULL, NULL),
(8, 'COMMANDE CLIENT', 'Commande passée par un client pour des produits/services', NULL, NULL),
(9, 'BON DE SORTIE', 'Document autorisant la sortie de marchandises du stock', NULL, NULL),
(10, 'BON DE LIVRAISON', 'Document attestant la livraison de marchandises au client', NULL, NULL),
(11, 'FACTURE', 'Document de facturation pour la vente de produits/services', NULL, NULL),
(12, 'COMMANDE FOURNISSEUR', 'Commande passée auprès d\'un fournisseur', NULL, NULL),
(13, 'BON RECEPTION', 'Document attestant la réception de marchandises d\'un fournisseur', NULL, NULL),
(14, 'FACTURE FOURNISSEUR', 'Facture reçue d\'un fournisseur pour des achats', NULL, NULL);

-- Insérer les statuts de documents de base
INSERT IGNORE INTO `statut_documents` (`id`, `titre`, `description`, `couleur`, `created_at`, `updated_at`) VALUES
(1, 'Brouillon', 'Document en cours de création', '#6c757d', '2025-10-22 08:11:07', '2025-10-22 08:11:07'),
(2, 'En attente', 'Document en attente de validation', '#ffc107', '2025-10-22 08:11:07', '2025-10-22 08:11:07'),
(3, 'Accepté', 'accepté', '#28a745', '2025-10-22 08:11:07', '2025-10-22 08:11:07'),
(5, 'Payé', 'Document payé', '#28a745', '2025-10-22 08:11:07', '2025-10-22 08:11:07'),
(6, 'Annulé', 'Document annulé', '#dc3545', '2025-10-22 08:11:07', '2025-10-22 08:11:07'),
(8, 'Négociation', 'négociation', '#007bff', NULL, NULL),
(9, 'Crée', NULL, '#007bff', NULL, NULL),
(10, 'Valide', NULL, '#007bff', NULL, NULL),
(11, 'Livré', NULL, '#007bff', NULL, NULL),
(12, 'Non payé', NULL, '#007bff', NULL, NULL),
(13, 'Fermé', NULL, '#007bff', NULL, NULL),
(14, 'Reçu', NULL, '#007bff', NULL, NULL);

-- Insérer les modèles de référence
INSERT INTO `reference_model_config` (`model_type`, `current_counter`, `prefix`, `description`, `created_at`, `updated_at`) VALUES
(1, 0, 'FAC', 'Modèle 1: FAC-00000X', NOW(), NOW()),
(2, 0, 'FAC', 'Modèle 2: FAC-2026-00000X', NOW(), NOW()),
(3, 0, NULL, 'Modèle 3: 2026-00000X', NOW(), NOW()),
(4, 0, NULL, 'Modèle 4: 202600000X', NOW(), NOW()),
(5, 0, NULL, 'Modèle 5: 00000X', NOW(), NOW())
ON DUPLICATE KEY UPDATE 
    `current_counter` = VALUES(`current_counter`),
    `prefix` = VALUES(`prefix`),
    `description` = VALUES(`description`),
    `updated_at` = NOW();

-- =====================================================
-- ÉTAPE 7: Créer les index pour optimiser les performances
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_documents_station_id ON documents(station_id);
CREATE INDEX IF NOT EXISTS idx_documents_type_document_id ON documents(type_document_id);
CREATE INDEX IF NOT EXISTS idx_documents_statut_id ON documents(statut_id);
CREATE INDEX IF NOT EXISTS idx_documents_ref_externe ON documents(ref_externe);
CREATE INDEX IF NOT EXISTS idx_lignes_document_document_id ON lignes_document(document_id);
CREATE INDEX IF NOT EXISTS idx_projets_document_id ON projets(document_id);
CREATE INDEX IF NOT EXISTS idx_entreprises_document_id ON entreprises(document_id);
CREATE INDEX IF NOT EXISTS idx_coordonnees_bancaires_document_id ON coordonnees_bancaires(document_id);
CREATE INDEX IF NOT EXISTS idx_clients_document_identifiant_unique ON clients_document(identifiant_unique);
CREATE INDEX IF NOT EXISTS idx_clients_document_document_id ON clients_document(document_id);
CREATE INDEX IF NOT EXISTS idx_fornisseurs_nom_entreprise ON fornisseurs(nom_entreprise);
CREATE INDEX IF NOT EXISTS idx_fornisseurs_document_id ON fornisseurs(document_id);

-- =====================================================
-- FIN DU SCRIPT
-- =====================================================
SELECT '✅ Script SQL consolidé exécuté avec succès!' as message;

