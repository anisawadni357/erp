-- Champs personnalisés au niveau document (nom / valeur)
USE erp_document;

CREATE TABLE IF NOT EXISTS `champs_ajoutes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `document_id` int(11) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `valeur` text DEFAULT NULL,
  `ordre` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_champs_ajoutes_document_nom` (`document_id`, `nom`),
  KEY `idx_champs_ajoutes_document_id` (`document_id`),
  CONSTRAINT `fk_champs_ajoutes_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
 