-- Base: erp_stocks
-- station_id et user_id obligatoires sur mouvement_stock (alignés sur entrepots).
-- Exécuter après que la table entrepots existe et contient station_id / user_id.

USE erp_stocks;

ALTER TABLE `mouvement_stock`
  ADD COLUMN `station_id` int(11) NULL COMMENT 'Station (doit correspondre à entrepots.station_id)' AFTER `entrepot_id`,
  ADD COLUMN `user_id` int(11) NULL COMMENT 'Utilisateur (doit correspondre à entrepots.user_id)' AFTER `station_id`;

UPDATE `mouvement_stock` ms
INNER JOIN `entrepots` e ON e.id = ms.entrepot_id
SET ms.station_id = e.station_id,
    ms.user_id = e.user_id
WHERE ms.station_id IS NULL OR ms.user_id IS NULL;

-- Si des lignes restent sans station/user (entrepôt manquant), corriger les données avant la suite.

ALTER TABLE `mouvement_stock`
  MODIFY `station_id` int(11) NOT NULL,
  MODIFY `user_id` int(11) NOT NULL;

ALTER TABLE `mouvement_stock`
  ADD KEY `idx_mouvement_stock_station_id` (`station_id`),
  ADD KEY `idx_mouvement_stock_user_id` (`user_id`);
