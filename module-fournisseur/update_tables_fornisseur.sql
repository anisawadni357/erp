-- Script SQL pour mettre à jour les tables du module fournisseur

-- 1. Supprimer la table information_suplimentaires_fornisseur si elle existe
DROP TABLE IF EXISTS information_suplimentaires_fornisseur;

-- 2. Modifier la table fornisseurs
-- Supprimer la colonne type
ALTER TABLE fornisseurs DROP COLUMN IF EXISTS type;

-- Renommer nom_prenom en nom_entreprise
ALTER TABLE fornisseurs CHANGE COLUMN nom_prenom nom_entreprise VARCHAR(255) NOT NULL;

-- Ajouter numero_identification_fiscale
ALTER TABLE fornisseurs ADD COLUMN numero_identification_fiscale VARCHAR(50) NULL;

-- Ajouter site_web
ALTER TABLE fornisseurs ADD COLUMN site_web VARCHAR(255) NULL;

-- Mettre à jour l'index pour nom_entreprise
DROP INDEX IF EXISTS idx_nom_prenom ON fornisseurs;
ALTER TABLE fornisseurs ADD INDEX idx_nom_entreprise (nom_entreprise);

-- Ajouter des index pour les nouveaux champs
ALTER TABLE fornisseurs ADD INDEX idx_numero_identification_fiscale (numero_identification_fiscale);
ALTER TABLE fornisseurs ADD INDEX idx_site_web (site_web);

-- 3. Script complet pour recréer la table fornisseurs (si nécessaire)
/*
DROP TABLE IF EXISTS fornisseurs;

CREATE TABLE fornisseurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    civilite ENUM('Homme', 'Femme') NOT NULL,
    nom_entreprise VARCHAR(255) NOT NULL,
    numero_identification_fiscale VARCHAR(50) NULL,
    site_web VARCHAR(255) NULL,
    station_id INT NOT NULL,
    user_id INT NOT NULL,
    identifiant_unique VARCHAR(300) NULL,
    is_archive BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Index pour optimiser les requêtes
    INDEX idx_station_id (station_id),
    INDEX idx_user_id (user_id),
    INDEX idx_nom_entreprise (nom_entreprise),
    INDEX idx_numero_identification_fiscale (numero_identification_fiscale),
    INDEX idx_site_web (site_web),
    INDEX idx_is_archive (is_archive),
    INDEX idx_identifiant_unique (identifiant_unique)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
*/
