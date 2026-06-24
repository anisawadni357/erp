-- Traçabilité bon de transfert : entrepôt de destination sur le mouvement
USE erp_stocks;

ALTER TABLE `mouvement_stock`
ADD COLUMN `entrepot_dest_id` int(11) DEFAULT NULL COMMENT 'Entrepôt de destination (ex. BON TRANSFERT)' AFTER `entrepot_id`;

ALTER TABLE `mouvement_stock`
ADD KEY `idx_entrepot_dest_id` (`entrepot_dest_id`);
