-- Permettre plusieurs lignes par (client_id, station_id) pour la traçabilité
-- À exécuter sur erp_client si la table a déjà été créée avec UNIQUE (client_id, station_id).

USE erp_client;

-- Supprimer la contrainte UNIQUE pour permettre plusieurs avances (une ligne par POST)
ALTER TABLE `solde_avance_client` DROP INDEX `unique_client_station`;

-- Optionnel : index pour les requêtes par (client_id, station_id) si pas déjà présent
-- ALTER TABLE `solde_avance_client` ADD INDEX `idx_client_station` (`client_id`, `station_id`);
