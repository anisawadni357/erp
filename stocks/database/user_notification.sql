-- Table notifications utilisateur (module stocks / erp_stocks)
-- Exécuter sur la même base que stock (DB_NAME).

CREATE TABLE IF NOT EXISTS `user_notification` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `titre` varchar(255) NOT NULL DEFAULT '',
  `message` text,
  `type` varchar(50) NOT NULL DEFAULT 'stock_minimum' COMMENT 'ex: stock_minimum, alerte',
  `lu` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0 = non lu, 1 = lu',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `erp_product_id` int(11) DEFAULT NULL COMMENT 'ID produit module erp_product.products',
  `stock_product_id` int(11) DEFAULT NULL COMMENT 'ID produit local erp_stocks.products',
  `entrepot_id` int(11) DEFAULT NULL,
  `stock_id` int(11) DEFAULT NULL COMMENT 'Ligne stock concernée',
  PRIMARY KEY (`id`),
  KEY `idx_un_user_station` (`user_id`,`station_id`,`lu`),
  KEY `idx_un_client_station` (`client_id`,`station_id`),
  KEY `idx_un_erp_entrepot` (`erp_product_id`,`entrepot_id`,`station_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
