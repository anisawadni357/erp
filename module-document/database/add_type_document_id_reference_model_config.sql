-- Rollback : retirer type_document_id de reference_model_config
-- Une seule config par model_type pour tous les types de document ; le préfixe vient de type_documents.
-- Exécuter sur erp_document uniquement si la colonne type_document_id a été ajoutée auparavant.

USE erp_document;

-- Supprimer la contrainte unique (model_type, type_document_id) si elle existe
ALTER TABLE reference_model_config DROP INDEX unique_model_type_document;

-- Supprimer la colonne type_document_id si elle existe
ALTER TABLE reference_model_config DROP COLUMN type_document_id;

-- Restaurer l'unicité sur model_type seul
ALTER TABLE reference_model_config ADD UNIQUE KEY unique_model_type (model_type);
