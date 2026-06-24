-- Options par type de document (liées à parametre_document)
-- Un enregistrement par couple (parametre_document, type_document_id).

CREATE TABLE IF NOT EXISTS `vente_achat` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `parametre_document_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `type_document_id` int(11) NOT NULL COMMENT 'ID type_documents (erp_document)',
  `aff_montant_totaux` tinyint(1) NOT NULL DEFAULT 1,
  `aff_inf_contact` tinyint(1) NOT NULL DEFAULT 1,
  `aff_inf` tinyint(1) NOT NULL DEFAULT 0,
  `aff_courte_desp` tinyint(1) NOT NULL DEFAULT 1,
  `aff_num_bn_liv` tinyint(1) NOT NULL DEFAULT 1,
  `note` text DEFAULT NULL,
  `label` varchar(500) DEFAULT NULL,
  `couleur` varchar(50) DEFAULT NULL COMMENT 'ex: #RRGGBB',
  `date_paiement` enum('jours','mois','annee') DEFAULT 'jours',
  `nb_date` int(11) DEFAULT NULL,
  `insr_orig_artcl` tinyint(1) NOT NULL DEFAULT 0,
  `insr_qr_cd` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_parametre_type_document` (`parametre_document_id`,`type_document_id`),
  KEY `idx_station_id` (`station_id`),
  KEY `idx_type_document_id` (`type_document_id`),
  CONSTRAINT `fk_vente_achat_parametre_document` FOREIGN KEY (`parametre_document_id`) REFERENCES `parametre_document` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
