-- Script SQL pour créer toutes les tables du module fournisseur

-- 1. Table principale des fournisseurs
CREATE TABLE IF NOT EXISTS fornisseurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('Individuel', 'Professionnel') NOT NULL,
    civilite ENUM('Homme', 'Femme') NOT NULL,
    nom_prenom VARCHAR(255) NOT NULL,
    station_id INT NOT NULL,
    user_id INT NOT NULL,
    identifiant_unique VARCHAR(300) NULL,
    is_archive BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Index pour optimiser les requêtes
    INDEX idx_station_id (station_id),
    INDEX idx_user_id (user_id),
    INDEX idx_nom_prenom (nom_prenom),
    INDEX idx_is_archive (is_archive),
    INDEX idx_identifiant_unique (identifiant_unique)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Table des téléphones des fournisseurs
CREATE TABLE IF NOT EXISTS telephone_fornisseurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    user_id INT NOT NULL,
    fornisseur_id INT NOT NULL,
    type ENUM('fixe', 'mobile', 'whatsapp') NOT NULL,
    num_tel VARCHAR(30) NOT NULL,
    code_pays VARCHAR(10) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clé étrangère vers la table fornisseurs
    FOREIGN KEY (fornisseur_id) REFERENCES fornisseurs(id) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Index pour optimiser les requêtes
    INDEX idx_fornisseur_id (fornisseur_id),
    INDEX idx_user_id (user_id),
    INDEX idx_station_id (station_id),
    INDEX idx_type (type),
    INDEX idx_num_tel (num_tel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Table des adresses des fournisseurs
CREATE TABLE IF NOT EXISTS addresses_fornisseur (
    id INT AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    user_id INT NOT NULL,
    fornisseur_id INT NOT NULL,
    type ENUM('adresse_fac', 'adresse_li') NOT NULL,
    pays VARCHAR(100) NULL,
    region VARCHAR(100) NULL,
    code_postal VARCHAR(20) NULL,
    adresse TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clé étrangère vers la table fornisseurs
    FOREIGN KEY (fornisseur_id) REFERENCES fornisseurs(id) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Index pour optimiser les requêtes
    INDEX idx_fornisseur_id (fornisseur_id),
    INDEX idx_user_id (user_id),
    INDEX idx_station_id (station_id),
    INDEX idx_type (type),
    INDEX idx_pays (pays),
    INDEX idx_region (region)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Table des emails des fournisseurs
CREATE TABLE IF NOT EXISTS email_fornisseur (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    fornisseur_id INT NOT NULL,
    station_id INT NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clé étrangère vers la table fornisseurs
    FOREIGN KEY (fornisseur_id) REFERENCES fornisseurs(id) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Index pour optimiser les requêtes
    INDEX idx_fornisseur_id (fornisseur_id),
    INDEX idx_user_id (user_id),
    INDEX idx_station_id (station_id),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Table des informations supplémentaires des fournisseurs
CREATE TABLE IF NOT EXISTS information_suplimentaires_fornisseur (
    id INT AUTO_INCREMENT PRIMARY KEY,
    encours_atorise VARCHAR(255) NOT NULL,
    prix_id INT NOT NULL,
    type_date ENUM('jours', 'mois', 'annee') NOT NULL,
    nb_date INT NOT NULL,
    fornisseur_id INT NOT NULL,
    station_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clé étrangère vers la table fornisseurs
    FOREIGN KEY (fornisseur_id) REFERENCES fornisseurs(id) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Index pour optimiser les requêtes
    INDEX idx_fornisseur_id (fornisseur_id),
    INDEX idx_user_id (user_id),
    INDEX idx_station_id (station_id),
    INDEX idx_prix_id (prix_id),
    INDEX idx_type_date (type_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
