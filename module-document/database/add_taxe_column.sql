-- Migration: table taxe (comme dans parametre) + table de liaison lignes_document_taxe
-- Exécuter sur la base erp_document (ou votre nom de base).
-- La table taxe a les mêmes champs que le module parametre : client_id, station_id, nom, label, valeur, etc.
-- La liaison ligne <-> taxes est dans lignes_document_taxe.

USE erp_document;

-- Table taxe (client_id, station_id, nom, label, valeur, valeur_fixe, valeur_pourcentage, type, statut, ... comme parametre)
CREATE TABLE IF NOT EXISTS `taxe` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `client_id` int(11) DEFAULT NULL,
  `station_id` int(11) DEFAULT NULL,
  `nom` varchar(350) DEFAULT NULL,
  `label` varchar(350) DEFAULT NULL,
  `valeur` double DEFAULT NULL,
  `valeur_fixe` tinyint(1) DEFAULT 1,
  `valeur_pourcentage` tinyint(1) DEFAULT 0,
  `applique_avant_tva` tinyint(1) DEFAULT 1,
  `applique_apres_tva` tinyint(1) DEFAULT 0,
  `taxe_applique_sur_produits` tinyint(1) DEFAULT 1,
  `type` varchar(10) DEFAULT NULL,
  `applique_sur_product` tinyint(1) DEFAULT 0,
  `statut` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_taxe_station_id` (`station_id`),
  KEY `idx_taxe_client_id` (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table de liaison lignes_document <-> taxe (plusieurs taxes par ligne)
CREATE TABLE IF NOT EXISTS `lignes_document_taxe` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ligne_document_id` int(11) NOT NULL,
  `taxe_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_ligne_taxe` (`ligne_document_id`,`taxe_id`),
  KEY `idx_ldt_ligne_document_id` (`ligne_document_id`),
  KEY `idx_ldt_taxe_id` (`taxe_id`),
  CONSTRAINT `fk_ldt_ligne` FOREIGN KEY (`ligne_document_id`) REFERENCES `lignes_document` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ldt_taxe` FOREIGN KEY (`taxe_id`) REFERENCES `taxe` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
