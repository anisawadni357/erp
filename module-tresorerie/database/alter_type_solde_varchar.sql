-- Base: erp_tresorerie
-- Autorise tout libellé de type de solde (ex. primaire, secondaire, caisse_x, etc.)

ALTER TABLE `solde_tresorerie`
  MODIFY COLUMN `type_solde` VARCHAR(50) NOT NULL COMMENT 'Libellé du type de solde (unique par station)';

ALTER TABLE `historique_solde`
  MODIFY COLUMN `type_solde` VARCHAR(50) NOT NULL;
