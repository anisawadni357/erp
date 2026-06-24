-- =====================================================
-- Script SQL COMPLET consolidé pour le module products
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module products
-- =====================================================

-- Table: products
CREATE TABLE IF NOT EXISTS `products` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `type` ENUM('matériel', 'service') NOT NULL,
    `nom` VARCHAR(255) NOT NULL,
    `tva_id` INT NULL,
    `taxe_id` INT NULL,
    `prix_unitaires` DECIMAL(10,2) NULL,
    `image` VARCHAR(500) NULL,
    `marque_id` INT NULL,
    `categories_id` INT NULL,
    `unite_id` INT NULL,
    `ref_interne` VARCHAR(100) NULL,
    `ref_fabricant` VARCHAR(100) NULL,
    `code_barre` VARCHAR(255) NULL COMMENT 'Code-barres unique par station et client',
    `couleur` VARCHAR(255) NULL,
    `taille` VARCHAR(255) NULL COMMENT 'Libellé taille (texte)',
    `rayon` VARCHAR(255) NULL,
    `famille` VARCHAR(255) NULL,
    `sous_famille` VARCHAR(255) NULL,
    `description` TEXT NULL,
    `station_id` INT NOT NULL,
    `client_id` INT NOT NULL,
    `quantity` DECIMAL(15,3) DEFAULT 0.000 COMMENT 'Quantité en stock',
    `valeur_unitaire` DECIMAL(15,3) DEFAULT 0.000 COMMENT 'Valeur unitaire',
    `autoriser_vente_stock_vide` BOOLEAN DEFAULT FALSE COMMENT 'Autoriser la vente même si le stock est vide',
    `result_ht` DECIMAL(15,2) NULL COMMENT 'Résultat HT',
    `result_ttc` DECIMAL(15,2) NULL COMMENT 'Résultat TTC',
    `numero_serie` VARCHAR(100) NULL COMMENT 'Numéro de série',
    `is_archive` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_products_type` (`type`),
    INDEX `idx_products_marque` (`marque_id`),
    INDEX `idx_products_categorie` (`categories_id`),
    INDEX `idx_products_ref_interne` (`ref_interne`),
    INDEX `idx_products_ref_fabricant` (`ref_fabricant`),
    UNIQUE KEY `products_station_client_code_barre_unique` (`station_id`, `client_id`, `code_barre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: liste_prix_product
CREATE TABLE IF NOT EXISTS `liste_prix_product` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `prix_id` INT NOT NULL,
    `bascul_calcul` ENUM('prix_public', 'arbitraires') NOT NULL,
    `regles` ENUM('fixe', 'pourcentage') NOT NULL,
    `montant` DECIMAL(10,2) NOT NULL,
    `result_ttc` DECIMAL(10,2) NULL,
    `result_ht` DECIMAL(10,2) NULL,
    `product_id` INT NOT NULL,
    `client_id` INT NOT NULL,
    `station_id` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_product_id` (`product_id`),
    INDEX `idx_client_id` (`client_id`),
    INDEX `idx_station_id` (`station_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: information_logistique
CREATE TABLE IF NOT EXISTS `information_logistique` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `entrepot_id` INT NOT NULL,
    `minimum` INT NULL,
    `maximum` INT NULL,
    `is_active_alert` BOOLEAN NOT NULL DEFAULT FALSE,
    `product_id` INT NOT NULL,
    `client_id` INT NOT NULL,
    `station_id` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_product_id` (`product_id`),
    INDEX `idx_client_id` (`client_id`),
    INDEX `idx_station_id` (`station_id`),
    INDEX `idx_entrepot_id` (`entrepot_id`),
    INDEX `idx_info_logistique_alert` (`is_active_alert`, `minimum`, `maximum`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: liste
CREATE TABLE IF NOT EXISTS `liste` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `type` VARCHAR(255) NOT NULL,
    `nom_gamme` VARCHAR(255) NOT NULL,
    `descrip` TEXT NULL,
    `product_id` INT NOT NULL,
    `station_id` INT NOT NULL,
    `user_id` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_liste_product_id` (`product_id`),
    INDEX `idx_liste_station_id` (`station_id`),
    INDEX `idx_liste_user_id` (`user_id`),
    CONSTRAINT `fk_liste_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: taxes
CREATE TABLE IF NOT EXISTS `taxes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `nom` VARCHAR(100) NOT NULL,
    `taux` DECIMAL(5,2) NOT NULL,
    `product_id` INT NULL COMMENT 'ID du produit associé',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT '✅ Script SQL consolidé exécuté avec succès!' as message;

