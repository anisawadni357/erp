-- Table parametre_document (paramètres globaux par station)
-- Les options d'affichage par type de document sont dans la table vente_achat.

CREATE TABLE IF NOT EXISTS `parametre_document` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `station_id` int(11) NOT NULL,
  `modele` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1 ou 2',
  `langue` enum('francais','anglais','arabe') NOT NULL DEFAULT 'francais',
  `active_bon_liv` tinyint(1) NOT NULL DEFAULT 0,
  `image_cachet` longtext DEFAULT NULL COMMENT 'URL ou contenu image (base64)',
  `modele_reference` int(11) DEFAULT NULL COMMENT 'ID reference_model_config (erp_document)',
  `document_category` enum('vente','achat') NOT NULL DEFAULT 'vente',
  `prix_achat_produit` tinyint(1) NOT NULL DEFAULT 0,
  `base_calcul_prix_achat` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_station_parametre_document` (`station_id`),
  KEY `idx_modele_reference` (`modele_reference`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
