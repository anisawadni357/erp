-- Base: erp_tresorerie
-- Supprime la table journal des mouvements d'avance client (remplacée par la traçabilité via tresorerie.type_operation = 'avance_espece').

DROP TABLE IF EXISTS `historique_avance_client`;
