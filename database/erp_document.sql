-- =====================================================
-- Script SQL COMPLET pour créer/synchroniser la base de données
-- Module: erp-document
-- Date: 2025-01-XX
-- Ce script fusionne tous les scripts de migration :
--   - erp_document.sql (base)
--   - add_boolean_attributes_to_documents.sql
--   - add_type_initial_to_documents.sql
--   - add_date_echeance_color_to_documents.sql
--   - add_hidden_fields_to_documents.sql
--   - create_ajout_ligne_table.sql
--   - create_parametrage_doc_simple.sql
--   - modify_identifiant_unique_length.sql
--   - modify_ajout_ligne_all_optional.sql
--   - modify_rubrique_nullable.sql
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

-- =====================================================
-- ÉTAPE 3: Créer la table documents avec toutes les colonnes
-- =====================================================

CREATE TABLE IF NOT EXISTS `documents` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ref_externe` varchar(50) NOT NULL,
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
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_documents_station_user_ref_externe` (`station_id`, `user_id`, `ref_externe`),
  KEY `idx_type_document_id` (`type_document_id`),
  KEY `idx_statut_id` (`statut_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_entrepot_id` (`entrepot_id`),
  KEY `idx_entrepot_dest_id` (`entrepot_dest_id`),
  KEY `idx_type_initial` (`type_initial`),
  CONSTRAINT `fk_documents_type_document` FOREIGN KEY (`type_document_id`) REFERENCES `type_documents` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_documents_statut` FOREIGN KEY (`statut_id`) REFERENCES `statut_documents` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Ajouter type_initial si la table existe déjà mais pas la colonne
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

-- Ajouter hidden_client_fields si la table existe déjà mais pas la colonne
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

-- Ajouter hidden_fournisseur_fields si la table existe déjà mais pas la colonne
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

-- =====================================================
-- ÉTAPE 4: Créer les tables liées
-- =====================================================

-- Table: lignes_document
CREATE TABLE IF NOT EXISTS `lignes_document` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `libelle` varchar(500) NOT NULL,
  `qnt` decimal(10,3) NOT NULL DEFAULT 0.000,
  `prix_ht` decimal(15,2) NOT NULL DEFAULT 0.00,
  `remise` decimal(5,2) DEFAULT 0.00,
  `tva` decimal(5,2) NOT NULL DEFAULT 0.00,
  `total_ht` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total_ttc` decimal(15,2) NOT NULL DEFAULT 0.00,
  `document_id` int(11) NOT NULL,
  `product_id` int(11) DEFAULT NULL,
  `taxe_id` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_document_id` (`document_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_taxe_id` (`taxe_id`),
  CONSTRAINT `fk_lignes_document_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Ajouter product_id si la colonne n'existe pas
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

-- Ajouter taxe_id si la colonne n'existe pas
SET @taxe_col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'lignes_document' 
    AND COLUMN_NAME = 'taxe_id');

-- Vérifier si product_id existe pour déterminer la position de taxe_id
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

-- Modifier ajout_ligne pour rendre tous les champs optionnels (sauf id et ligne_document_id)
-- Si la table existe déjà, modifier les colonnes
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

CREATE TRIGGER `generate_ref_externe` BEFORE INSERT ON `documents` FOR EACH ROW BEGIN
    IF NEW.ref_externe IS NULL OR NEW.ref_externe = '' THEN
        SET NEW.ref_externe = CONCAT('DOC-', YEAR(NOW()) % 100, '-', NEW.id);
    END IF;
END$$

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
-- ÉTAPE 6: Insérer les données initiales (si elles n'existent pas)
-- =====================================================

-- Insérer les types de documents de base

INSERT INTO `type_documents` (`id`, `titre`, `description`, `created_at`, `updated_at`) VALUES
(7, 'DEVIS', 'Document de proposition commerciale avec prix et conditions', NULL, NULL),
(8, 'COMMANDE CLIENT', 'Commande passée par un client pour des produits/services', NULL, NULL),
(9, 'BON DE SORTIE', 'Document autorisant la sortie de marchandises du stock', NULL, NULL),
(10, 'BON DE LIVRAISON', 'Document attestant la livraison de marchandises au client', NULL, NULL),
(11, 'FACTURE', 'Document de facturation pour la vente de produits/services', NULL, NULL),
(12, 'COMMANDE FOURNISSEUR', 'Commande passée auprès d\'un fournisseur', NULL, NULL),
(13, 'BON RECEPTION', 'Document attestant la réception de marchandises d\'un fournisseur', NULL, NULL),
(14, 'FACTURE FOURNISSEUR', 'Facture reçue d\'un fournisseur pour des achats', NULL, NULL);

-- Insérer les statuts de documents de base
INSERT INTO `statut_documents` (`id`, `titre`, `description`, `couleur`, `created_at`, `updated_at`) VALUES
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

-- =====================================================
-- FIN DU SCRIPT
-- =====================================================
-- Vérification: Exécutez ces requêtes pour vérifier que tout est correct
-- SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('documents', 'lignes_document', 'ajout_ligne', 'parametrage_doc', 'type_documents', 'statut_documents', 'clients_document', 'fornisseurs', 'entreprises', 'projets', 'coordonnees_bancaires');
-- SHOW TRIGGERS;
-- SELECT * FROM type_documents;
-- SELECT * FROM statut_documents;
-- =====================================================
