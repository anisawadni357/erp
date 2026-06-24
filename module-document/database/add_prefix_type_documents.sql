-- Ajouter l'attribut prefix à la table type_documents (préfixe pour ref_externe selon le type)
-- Exécuter sur erp_document.

USE erp_document;

ALTER TABLE type_documents
ADD COLUMN prefix VARCHAR(20) DEFAULT NULL COMMENT 'Préfixe pour ref_externe (ex: DEV, FAC, CMC, BR)' AFTER titre;

-- Valeurs suggérées selon les types existants (adapter si besoin)
UPDATE type_documents SET prefix = 'DEV'  WHERE titre = 'DEVIS';
UPDATE type_documents SET prefix = 'CMC'  WHERE titre = 'COMMANDE CLIENT';
UPDATE type_documents SET prefix = 'BS'   WHERE titre = 'BON DE SORTIE';
UPDATE type_documents SET prefix = 'BL'   WHERE titre = 'BON DE LIVRAISON';
UPDATE type_documents SET prefix = 'FAC'  WHERE titre = 'FACTURE';
UPDATE type_documents SET prefix = 'CMF'  WHERE titre = 'COMMANDE FOURNISSEUR';
UPDATE type_documents SET prefix = 'BR'   WHERE titre = 'BON RECEPTION';
UPDATE type_documents SET prefix = 'FAF'  WHERE titre = 'FACTURE FOURNISSEUR';
UPDATE type_documents SET prefix = 'INV'  WHERE titre = 'INVENTAIRE';
UPDATE type_documents SET prefix = 'BT'   WHERE titre = 'BON TRANSFERT';
