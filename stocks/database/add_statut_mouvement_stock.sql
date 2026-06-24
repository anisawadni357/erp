-- Libellé du statut du document lié (affichage / traçabilité)
-- Exécuter sur la base stocks (ex. erp_stocks).

USE erp_stocks;

ALTER TABLE mouvement_stock
ADD COLUMN statut VARCHAR(100) DEFAULT NULL
COMMENT 'statut_documents.titre pour documents.id (via documents.statut_id)'
AFTER document_id;
