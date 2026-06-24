-- Migration : station_id et user_id sur la table stock (traçabilité)
-- Exécuter sur la base erp_stocks

ALTER TABLE `stock`
  ADD COLUMN `station_id` int(11) NULL COMMENT 'Station (traçabilité)' AFTER `quantity`,
  ADD COLUMN `user_id` int(11) NULL COMMENT 'Utilisateur (traçabilité)' AFTER `station_id`;

UPDATE `stock` s
INNER JOIN `entrepots` e ON s.entrepot_id = e.id
SET s.station_id = e.station_id, s.user_id = e.user_id;

ALTER TABLE `stock`
  MODIFY `station_id` int(11) NOT NULL,
  MODIFY `user_id` int(11) NOT NULL;

ALTER TABLE `stock`
  ADD KEY `idx_stock_station_id` (`station_id`),
  ADD KEY `idx_stock_user_id` (`user_id`);
