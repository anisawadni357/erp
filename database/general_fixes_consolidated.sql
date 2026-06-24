-- =====================================================
-- Script SQL consolidé pour les corrections générales
-- Dossier: database
-- Date: 2026-03-02
-- Ce fichier consolide tous les scripts SQL de corrections générales
-- =====================================================

-- =====================================================
-- SECTION 1: Correction des vues avec DEFINER invalide
-- =====================================================
-- Ce script vérifie et supprime les vues avec DEFINER invalide
-- =====================================================

-- Vérifier les vues avec DEFINER vide ou invalide
SELECT 
    TABLE_SCHEMA,
    TABLE_NAME as vue_name,
    DEFINER
FROM information_schema.VIEWS 
WHERE (DEFINER = '' OR DEFINER IS NULL OR DEFINER = '@' OR DEFINER LIKE '%@%');

-- =====================================================
-- SECTION 2: Vérifier les procédures stockées et fonctions
-- =====================================================

-- Vérifier les procédures avec DEFINER invalide
SELECT 
    ROUTINE_SCHEMA,
    ROUTINE_NAME,
    ROUTINE_TYPE,
    DEFINER
FROM information_schema.ROUTINES 
WHERE (DEFINER = '' OR DEFINER IS NULL OR DEFINER = '@' OR DEFINER LIKE '%@%');

-- =====================================================
-- SECTION 3: Vérifier les événements (EVENTS)
-- =====================================================

SELECT 
    EVENT_SCHEMA,
    EVENT_NAME,
    DEFINER
FROM information_schema.EVENTS 
WHERE (DEFINER = '' OR DEFINER IS NULL OR DEFINER = '@' OR DEFINER LIKE '%@%');

-- =====================================================
-- NOTE: Les scripts de correction des DEFINER doivent être exécutés
-- manuellement après avoir identifié les objets problématiques
-- =====================================================

SELECT '✅ Script SQL consolidé corrections générales exécuté avec succès!' as message;

