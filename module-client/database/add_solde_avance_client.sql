-- Table solde_avance_client dans la base erp_client (module client)
-- Traçabilité : chaque POST avance = une nouvelle ligne (pas d'unicité client_id+station_id).
-- Exécuter sur erp_client.

USE erp_client;

CREATE TABLE IF NOT EXISTS `solde_avance_client` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `client_id` int(11) NOT NULL COMMENT 'ID du client',
  `station_id` int(11) NOT NULL COMMENT 'ID de la station',
  `solde_avance` decimal(15,3) NOT NULL DEFAULT 0.000 COMMENT 'Montant de l''avance (chaque ligne = un enregistrement)',
  `note_avance` text DEFAULT NULL COMMENT 'Note relative à cette avance',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_client_id` (`client_id`),
  KEY `idx_station_id` (`station_id`),
  KEY `idx_client_station` (`client_id`, `station_id`),
  KEY `idx_solde_avance` (`solde_avance`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
