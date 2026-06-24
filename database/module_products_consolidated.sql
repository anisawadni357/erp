-- =====================================================
-- Script SQL consolidé pour le module products
-- Dossier: database
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL du module products du dossier database
-- =====================================================

USE erp_product;

-- =====================================================
-- SECTION 1: Ajout de colonne stock à la table products
-- =====================================================

-- Vérifier si la colonne stock existe déjà
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'products' 
    AND COLUMN_NAME = 'stock');

-- Vérifier si la colonne produit_avec_numero_serie existe pour déterminer la position
SET @col_serie_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'products' 
    AND COLUMN_NAME = 'produit_avec_numero_serie');

SET @sql = IF(@col_exists = 0,
    IF(@col_serie_exists > 0,
        'ALTER TABLE `products` ADD COLUMN `stock` INT(11) NOT NULL DEFAULT 0 AFTER `produit_avec_numero_serie`',
        'ALTER TABLE `products` ADD COLUMN `stock` INT(11) NOT NULL DEFAULT 0'
    ),
    'SELECT "Colonne stock existe déjà" AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT '✅ Script SQL consolidé module-products exécuté avec succès!' as message;

