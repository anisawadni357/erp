-- Base: erp_tresorerie
-- Supprime les triggers de sync vers erp_client.clients (basés sur solde_avance_client), puis la table.

DROP TRIGGER IF EXISTS `sync_solde_avance_to_client_after_insert`;
DROP TRIGGER IF EXISTS `sync_solde_avance_to_client_after_update`;
DROP TRIGGER IF EXISTS `sync_solde_avance_to_client_after_delete`;

DROP TABLE IF EXISTS `solde_avance_client`;
