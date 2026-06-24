-- Supprimer les triggers sur la table tresorerie qui appellent calculate_solde_client (fonction absente).
-- La mise à jour de solde_client est gérée par l'application (tresorerieController -> updateSoldeClient).
-- Exécuter sur erp_tresorerie.

USE erp_tresorerie;

DROP TRIGGER IF EXISTS `sync_solde_client_after_tresorerie_insert`;
DROP TRIGGER IF EXISTS `sync_solde_client_after_tresorerie_update`;
DROP TRIGGER IF EXISTS `sync_solde_client_after_tresorerie_delete`;

SELECT 'Triggers tresorerie (solde_client) supprimés. POST trésorerie fonctionne sans la fonction calculate_solde_client.' AS message;
