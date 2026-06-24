-- Ajouter un code d'entrepôt (optionnel) dans erp_stocks.entrepots
USE erp_stocks;

ALTER TABLE `entrepots`
ADD COLUMN `code` VARCHAR(50) DEFAULT NULL COMMENT 'Code interne de l''entrepôt' AFTER `id`;

ALTER TABLE `entrepots`
ADD KEY `idx_entrepots_code` (`code`);

