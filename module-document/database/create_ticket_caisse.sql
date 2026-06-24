-- Tickets de caisse (vente POS)
USE erp_document;

CREATE TABLE IF NOT EXISTS `ticket_caisse` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `date` datetime NOT NULL,
  `entrepot_id` int(11) NOT NULL,
  `caisse_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `client_id` int(11) DEFAULT NULL,
  `client_email` varchar(255) DEFAULT NULL,
  `client_phone` varchar(50) DEFAULT NULL,
  `type` varchar(50) NOT NULL DEFAULT 'ticket_vente',
  `origine` varchar(50) DEFAULT NULL,
  `reglement` varchar(50) DEFAULT NULL,
  `statut` varchar(50) DEFAULT NULL,
  `subtotal` decimal(15,2) NOT NULL DEFAULT 0.00,
  `tva` decimal(15,2) NOT NULL DEFAULT 0.00,
  `taxe` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total` decimal(15,2) NOT NULL DEFAULT 0.00,
  `remise` decimal(15,2) NOT NULL DEFAULT 0.00,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ticket_caisse_station_user` (`station_id`, `user_id`),
  KEY `idx_ticket_caisse_caisse` (`caisse_id`),
  KEY `idx_ticket_caisse_entrepot` (`entrepot_id`),
  KEY `idx_ticket_caisse_client` (`client_id`),
  KEY `idx_ticket_caisse_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `ticket_caisse_document_commercial` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ticket_caisse_id` int(11) NOT NULL,
  `commercial_id` int(11) NOT NULL,
  `user_name_commercial` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tcdc_ticket_caisse_id` (`ticket_caisse_id`),
  CONSTRAINT `fk_tcdc_ticket_caisse` FOREIGN KEY (`ticket_caisse_id`) REFERENCES `ticket_caisse` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `ticket_caisse_lignes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ticket_caisse_id` int(11) NOT NULL,
  `libelle` varchar(500) NOT NULL,
  `prix` decimal(15,2) NOT NULL DEFAULT 0.00,
  `qnt` decimal(10,3) NOT NULL DEFAULT 1.000,
  `remise` decimal(15,2) NOT NULL DEFAULT 0.00,
  `code_barre` varchar(255) DEFAULT NULL,
  `couleur` varchar(255) DEFAULT NULL,
  `taille` varchar(255) DEFAULT NULL,
  `product_id` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tcl_ticket_caisse_id` (`ticket_caisse_id`),
  KEY `idx_tcl_product_id` (`product_id`),
  CONSTRAINT `fk_tcl_ticket_caisse` FOREIGN KEY (`ticket_caisse_id`) REFERENCES `ticket_caisse` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `ticket_caisse_modes_paiement` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ticket_caisse_id` int(11) NOT NULL,
  `type_mode_paiment_id` int(11) NOT NULL,
  `montant` decimal(15,2) NOT NULL DEFAULT 0.00,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tcmp_ticket_caisse_id` (`ticket_caisse_id`),
  CONSTRAINT `fk_tcmp_ticket_caisse` FOREIGN KEY (`ticket_caisse_id`) REFERENCES `ticket_caisse` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
