-- =====================================================
-- Script SQL consolidé pour le module-paiement
-- Dossier: database
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module-paiement du dossier database
-- =====================================================

USE module_paiement;

-- =====================================================
-- SECTION 1: Migration relation Document <-> Paiement
-- =====================================================
-- RELATION :
--   - Un document peut être payé 1 ou n fois (1 document -> n paiements)
--   - Un paiement est attribué pour un seul document (n paiements -> 1 document)
-- IMPORTANT: 
--   - La table 'documents' est dans la base 'erp_document'
--   - La table 'paiements' est dans la base 'module_paiement'
--   - Comme les bases sont séparées, on ne peut pas créer une vraie FK
--   - On utilise document_id comme référence logique avec index
-- =====================================================

-- Vérifier si l'index existe déjà
SET @index_exists = (
    SELECT COUNT(*) 
    FROM information_schema.STATISTICS 
    WHERE TABLE_SCHEMA = 'module_paiement' 
    AND TABLE_NAME = 'paiements' 
    AND INDEX_NAME = 'idx_document_id'
);

-- Ajouter l'index sur document_id s'il n'existe pas
SET @sql = IF(@index_exists = 0,
    'ALTER TABLE paiements ADD INDEX idx_document_id (document_id)',
    'SELECT "Index idx_document_id existe déjà" AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Ajouter un commentaire sur la colonne document_id pour documenter la relation
ALTER TABLE paiements 
MODIFY COLUMN document_id INT COMMENT 'ID du document associé (référence vers erp_document.documents.id). Relation: 1 document -> n paiements';

SELECT '✅ Script SQL consolidé module-paiement exécuté avec succès!' as message;

