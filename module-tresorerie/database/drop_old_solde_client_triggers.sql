-- =====================================================
-- (OBSOLÈTE - Utiliser fix_solde_avance_triggers.sql à la place)
-- Suppression des anciens triggers qui référencent solde_client
-- =====================================================
-- Si l'erreur "Unknown column 'solde_client' in 'NEW'" persiste,
-- exécuter le script fix_solde_avance_triggers.sql qui supprime
-- TOUS les triggers sur solde_avance_client puis recrée les bons.
-- =====================================================

USE erp_tresorerie;

DROP TRIGGER IF EXISTS `sync_solde_client_after_solde_avance_insert`;
DROP TRIGGER IF EXISTS `sync_solde_client_after_solde_avance_update`;
DROP TRIGGER IF EXISTS `sync_solde_client_after_solde_avance_delete`;

SELECT 'Anciens triggers supprimés. Si erreur persiste, exécuter fix_solde_avance_triggers.sql' AS message;
