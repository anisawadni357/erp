-- =====================================================
-- Script SQL COMPLET consolidé pour le module-tresorerie
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module-tresorerie
-- =====================================================

USE erp_tresorerie;

-- =====================================================
-- ÉTAPE 1: Créer les tables principales
-- =====================================================

-- Table: categorie_tresorerie
CREATE TABLE IF NOT EXISTS `categorie_tresorerie` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `code` varchar(50) DEFAULT NULL,
  `type_categorie` enum('depense','recette','les_deux') NOT NULL DEFAULT 'les_deux',
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_station_id` (`station_id`),
  KEY `idx_type_categorie` (`type_categorie`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: solde_tresorerie
CREATE TABLE IF NOT EXISTS `solde_tresorerie` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `type_solde` varchar(50) NOT NULL COMMENT 'Libellé du type de solde (unique par station)',
  `montant_total` decimal(15,3) NOT NULL DEFAULT 0.000,
  `montant_retenue` decimal(15,3) NOT NULL DEFAULT 0.000,
  `montant_traites` decimal(15,3) NOT NULL DEFAULT 0.000,
  `montant_cheques` decimal(15,3) NOT NULL DEFAULT 0.000,
  `montant_espece` decimal(15,3) NOT NULL DEFAULT 0.000,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `date_derniere_maj` datetime DEFAULT NULL,
  `dernier_mouvement_id` int(11) DEFAULT NULL COMMENT 'ID de la dernière transaction qui a modifié ce solde',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_station_type_solde` (`station_id`,`type_solde`),
  KEY `idx_station_id` (`station_id`),
  KEY `idx_type_solde` (`type_solde`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: remise_banque
CREATE TABLE IF NOT EXISTS `remise_banque` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `numero_remise` varchar(100) NOT NULL,
  `date_remise` datetime NOT NULL,
  `date_banque` datetime NOT NULL,
  `montant_total` decimal(15,3) NOT NULL DEFAULT 0.000,
  `type_remise` enum('traites','cheque','espece') NOT NULL,
  `compte_bancaire_id` int(11) NOT NULL,
  `banque_id` int(11) NOT NULL COMMENT 'ID de la banque (référence vers parametre.banques.id)',
  `nom_compte` varchar(200) DEFAULT NULL,
  `nom_banque` varchar(200) DEFAULT NULL,
  `code_bancaire` varchar(50) DEFAULT NULL,
  `iban` varchar(50) DEFAULT NULL,
  `statut` enum('en_attente','valide','rejete','annule') NOT NULL DEFAULT 'en_attente',
  `note` text DEFAULT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `numero_remise` (`numero_remise`),
  KEY `idx_statut` (`statut`),
  KEY `idx_station_id` (`station_id`),
  KEY `idx_date_remise` (`date_remise`),
  KEY `idx_banque_id` (`banque_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: tresorerie
CREATE TABLE IF NOT EXISTS `tresorerie` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `date_operation` datetime NOT NULL,
  `type_operation` enum('depense','recette','remise_banque','operation_manuelle') NOT NULL,
  `type_paiement` enum('debit','credit') NOT NULL,
  `montant` decimal(15,3) NOT NULL DEFAULT 0.000,
  `montant_ttc` decimal(15,3) DEFAULT NULL,
  `categorie_id` int(11) DEFAULT NULL,
  `methode_paiement` enum('espece','cheque','virement','traite') NOT NULL,
  `document_id` int(11) DEFAULT NULL COMMENT 'ID du document associé (référence vers erp_document.documents.id)',
  `document_reference` varchar(100) DEFAULT NULL,
  `document_type` varchar(50) DEFAULT NULL,
  `fournisseur_id` int(11) DEFAULT NULL COMMENT 'ID du fournisseur',
  `depuis_avoir` tinyint(1) DEFAULT 0 COMMENT 'Indique si l''opération provient d''un avoir',
  `solde_primaire` decimal(15,3) DEFAULT NULL,
  `solde_secondaire` decimal(15,3) DEFAULT NULL,
  `solde_type` enum('primaire','secondaire') DEFAULT NULL,
  `numero_cheque` varchar(50) DEFAULT NULL,
  `numero_traite` varchar(50) DEFAULT NULL,
  `date_echeance` datetime DEFAULT NULL,
  `porteur` varchar(200) DEFAULT NULL,
  `banque_id` int(11) DEFAULT NULL COMMENT 'ID de la banque (référence vers parametre.banques.id)',
  `compte_bancaire_id` int(11) DEFAULT NULL,
  `informations_virement` text DEFAULT NULL,
  `remise_banque_id` int(11) DEFAULT NULL,
  `numero_remise` varchar(50) DEFAULT NULL,
  `date_banque` datetime DEFAULT NULL,
  `note` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `statut` enum('actif','annule','valide','non_paye','en_cours_paye','paye') NOT NULL DEFAULT 'actif',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_date_operation` (`date_operation`),
  KEY `idx_type_operation` (`type_operation`),
  KEY `idx_type_paiement` (`type_paiement`),
  KEY `idx_statut` (`statut`),
  KEY `idx_station_id` (`station_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_document_id` (`document_id`),
  KEY `idx_categorie_id` (`categorie_id`),
  KEY `idx_remise_banque_id` (`remise_banque_id`),
  CONSTRAINT `fk_tresorerie_categorie` FOREIGN KEY (`categorie_id`) REFERENCES `categorie_tresorerie` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tresorerie_remise_banque` FOREIGN KEY (`remise_banque_id`) REFERENCES `remise_banque` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: remise_banque_ligne
CREATE TABLE IF NOT EXISTS `remise_banque_ligne` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `remise_banque_id` int(11) NOT NULL,
  `tresorerie_id` int(11) DEFAULT NULL COMMENT 'ID de l''opération de trésorerie associée',
  `type_ligne` enum('cheque','traite','espece') NOT NULL,
  `numero` varchar(50) DEFAULT NULL,
  `montant` decimal(15,3) NOT NULL DEFAULT 0.000,
  `date_echeance` datetime DEFAULT NULL,
  `porteur` varchar(200) DEFAULT NULL,
  `statut` enum('en_attente','valide','rejete') NOT NULL DEFAULT 'en_attente',
  `date_rejet` datetime DEFAULT NULL,
  `motif_rejet` text DEFAULT NULL COMMENT 'Si un chèque revient impayé',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_remise_banque_id` (`remise_banque_id`),
  KEY `idx_tresorerie_id` (`tresorerie_id`),
  KEY `idx_statut` (`statut`),
  KEY `idx_type_ligne` (`type_ligne`),
  CONSTRAINT `fk_remise_banque_ligne_remise` FOREIGN KEY (`remise_banque_id`) REFERENCES `remise_banque` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_remise_banque_ligne_tresorerie` FOREIGN KEY (`tresorerie_id`) REFERENCES `tresorerie` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: historique_solde
CREATE TABLE IF NOT EXISTS `historique_solde` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tresorerie_id` int(11) NOT NULL,
  `solde_tresorerie_id` int(11) DEFAULT NULL COMMENT 'ID du solde de trésorerie modifié',
  `type_solde` varchar(50) NOT NULL,
  `solde_avant` decimal(15,3) NOT NULL DEFAULT 0.000,
  `solde_apres` decimal(15,3) NOT NULL DEFAULT 0.000,
  `montant_mouvement` decimal(15,3) NOT NULL DEFAULT 0.000,
  `type_mouvement` enum('debit','credit') NOT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_tresorerie_solde` (`tresorerie_id`, `solde_tresorerie_id`),
  KEY `idx_tresorerie_id` (`tresorerie_id`),
  KEY `idx_solde_tresorerie_id` (`solde_tresorerie_id`),
  KEY `idx_type_solde` (`type_solde`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_historique_tresorerie` FOREIGN KEY (`tresorerie_id`) REFERENCES `tresorerie` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_historique_solde_tresorerie` FOREIGN KEY (`solde_tresorerie_id`) REFERENCES `solde_tresorerie` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- (solde_avance_client retiré : solde d'avance dérivé des lignes tresorerie type_operation = avance_espece)

-- Ajouter les colonnes si elles n'existent pas
SET @col_exists_fournisseur = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'tresorerie' 
    AND COLUMN_NAME = 'fournisseur_id');

SET @sql_fournisseur = IF(@col_exists_fournisseur = 0,
    'ALTER TABLE `tresorerie` ADD COLUMN `fournisseur_id` int(11) DEFAULT NULL COMMENT ''ID du fournisseur'' AFTER `document_type`',
    'SELECT "Colonne fournisseur_id existe déjà" AS message');
PREPARE stmt_fournisseur FROM @sql_fournisseur;
EXECUTE stmt_fournisseur;
DEALLOCATE PREPARE stmt_fournisseur;

SET @col_exists_avoir = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'tresorerie' 
    AND COLUMN_NAME = 'depuis_avoir');

SET @sql_avoir = IF(@col_exists_avoir = 0,
    'ALTER TABLE `tresorerie` ADD COLUMN `depuis_avoir` tinyint(1) DEFAULT 0 COMMENT ''Indique si l''opération provient d''un avoir'' AFTER `fournisseur_id`',
    'SELECT "Colonne depuis_avoir existe déjà" AS message');
PREPARE stmt_avoir FROM @sql_avoir;
EXECUTE stmt_avoir;
DEALLOCATE PREPARE stmt_avoir;

-- =====================================================
-- ÉTAPE 2: Pas de triggers sur solde_avance_client (table supprimée).
-- Synchronisation solde_avance : API / agrégat tresorerie (avance_espece, actif).
-- =====================================================

-- Synchroniser les totaux existants (depuis tresorerie)
UPDATE `erp_client`.`clients` c
SET c.solde_avance = COALESCE((
    SELECT SUM(
        CASE WHEN t.type_paiement = 'credit' THEN t.montant ELSE -t.montant END
    )
    FROM `erp_tresorerie`.`tresorerie` t
    WHERE t.client_id = c.id
      AND t.type_operation = 'avance_espece'
      AND t.statut = 'actif'
), 0),
c.updated_at = NOW();

SELECT '✅ Script SQL consolidé exécuté avec succès!' as message;

