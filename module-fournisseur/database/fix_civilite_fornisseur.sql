-- Corriger civilite dans fornisseurs : remplacer avant/apres par Homme/Femme (civilité)
-- Exécuter sur erp_fournisseur (ou le nom de votre base fournisseur).

USE erp_fournisseur;

-- 1. Mettre à jour les valeurs existantes (si la colonne contient encore 'avant'/'apres')
UPDATE fornisseurs SET civilite = 'Homme' WHERE civilite = 'avant';
UPDATE fornisseurs SET civilite = 'Femme' WHERE civilite = 'apres';

-- 2. Modifier le type ENUM de la colonne
ALTER TABLE fornisseurs
MODIFY COLUMN civilite ENUM('Homme', 'Femme') NOT NULL;
