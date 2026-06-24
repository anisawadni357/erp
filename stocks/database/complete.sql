-- =====================================================
-- Script SQL COMPLET consolidé pour le module stocks
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module stocks
-- =====================================================

-- Table: products
CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) DEFAULT NULL COMMENT 'ID du produit dans le module product (erp_product.products)',
  `ref_interne` varchar(100) NOT NULL COMMENT 'Référence interne du produit',
  `nom` varchar(255) NOT NULL COMMENT 'Nom du produit',
  `prix_achat` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Prix d''achat du produit',
  `prix_vente` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Prix de vente du produit',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_ref_interne` (`ref_interne`),
  KEY `idx_nom` (`nom`),
  KEY `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: stock
CREATE TABLE IF NOT EXISTS `stock` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `entrepot_id` int(11) NOT NULL COMMENT 'ID de l''entrepôt',
  `product_id` int(11) NOT NULL COMMENT 'ID du produit',
  `quantity` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Quantité en stock',
  `station_id` int(11) NOT NULL COMMENT 'Station (traçabilité)',
  `user_id` int(11) NOT NULL COMMENT 'Utilisateur (traçabilité)',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_entrepot_product` (`entrepot_id`, `product_id`),
  KEY `idx_entrepot_id` (`entrepot_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_stock_station_id` (`station_id`),
  KEY `idx_stock_user_id` (`user_id`),
  CONSTRAINT `fk_stock_product` FOREIGN KEY (`product_id`) 
    REFERENCES `products` (`id`) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: mouvement_stock
CREATE TABLE IF NOT EXISTS `mouvement_stock` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL COMMENT 'ID du produit',
  `entrepot_id` int(11) NOT NULL COMMENT 'ID de l''entrepôt',
  `station_id` int(11) NOT NULL COMMENT 'Station (alignée sur entrepots.station_id)',
  `user_id` int(11) NOT NULL COMMENT 'Utilisateur (aligné sur entrepots.user_id)',
  `type` varchar(50) NOT NULL COMMENT 'Type de mouvement (ex: BON RECEPTION, BON LIVRAISON, AVOIR, BON TRANSFERT, INVENTAIRE)',
  `quantite` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Quantité du mouvement',
  `stock_avant` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Stock avant le mouvement',
  `stock_apres` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Stock après le mouvement',
  `date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Date du mouvement',
  `reference_document` varchar(100) DEFAULT NULL COMMENT 'Référence du document associé',
  `document_id` int(11) DEFAULT NULL COMMENT 'ID du document associé',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_entrepot_id` (`entrepot_id`),
  KEY `idx_mouvement_stock_station_id` (`station_id`),
  KEY `idx_mouvement_stock_user_id` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_date` (`date`),
  KEY `idx_document_id` (`document_id`),
  CONSTRAINT `fk_mouvement_stock_product` FOREIGN KEY (`product_id`) 
    REFERENCES `products` (`id`) 
    ON DELETE RESTRICT 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table: user_notification (alertes stock / utilisateur)
CREATE TABLE IF NOT EXISTS `user_notification` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `titre` varchar(255) NOT NULL DEFAULT '',
  `message` text,
  `type` varchar(50) NOT NULL DEFAULT 'stock_minimum',
  `lu` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `erp_product_id` int(11) DEFAULT NULL,
  `stock_product_id` int(11) DEFAULT NULL,
  `entrepot_id` int(11) DEFAULT NULL,
  `stock_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_un_user_station` (`user_id`,`station_id`,`lu`),
  KEY `idx_un_client_station` (`client_id`,`station_id`),
  KEY `idx_un_erp_entrepot` (`erp_product_id`,`entrepot_id`,`station_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT '✅ Script SQL consolidé exécuté avec succès!' as message;

