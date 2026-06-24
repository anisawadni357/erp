-- Compteur de référence (ref_externe) par type de document : chaque type_document a sa propre séquence.
-- Exécuter sur la base document (ex. erp_document).

USE erp_document;

ALTER TABLE type_documents
ADD COLUMN ref_counter INT NOT NULL DEFAULT 0
COMMENT 'Dernier numéro séquentiel utilisé pour ref_externe (incrémenté par type)'
AFTER prefix;

-- Après déploiement : si des documents existent déjà, vous pouvez ajuster manuellement ref_counter
-- par type pour éviter les doublons de ref_externe (selon votre ancien format).
