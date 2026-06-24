-- Ajoute le booléen avoir sur statut_documents (module document).
-- Exécuter sur la base document (ex. erp_document).

USE erp_document;

ALTER TABLE statut_documents
ADD COLUMN avoir TINYINT(1) NOT NULL DEFAULT 0
COMMENT 'Indique si ce statut correspond à un contexte avoir'
AFTER couleur;
