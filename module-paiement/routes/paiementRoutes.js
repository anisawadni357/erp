/**
 * =====================================================
 * Routes pour le module Paiement
 * =====================================================
 * Base URL: /api/paiements
 * 
 * Routes disponibles:
 * - POST   /api/paiements                    - Créer un nouveau paiement
 * - GET    /api/paiements                    - Récupérer tous les paiements (avec pagination)
 * - GET    /api/paiements/document/:id      - Récupérer tous les paiements d'un document
 * - GET    /api/paiements/:id                - Récupérer un paiement par ID
 * - PUT    /api/paiements/:id                - Mettre à jour un paiement
 * - DELETE /api/paiements/:id                 - Supprimer un paiement
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const { 
    createPaiement, 
    updatePaiement, 
    getPaiementById, 
    getPaiements,
    getPaiementsByDocumentId,
    deletePaiement 
} = require('../controllers/paiementController');

// =====================================================
// POST /api/paiements
// Créer un nouveau paiement
// =====================================================
/**
 * @route   POST /api/paiements
 * @desc    Créer un nouveau paiement avec ses lignes de paiement
 * @access  Public
 * 
 * @body    {Object} Paiement data
 * @body    {Integer} user_id - ID de l'utilisateur (obligatoire)
 * @body    {Integer} [document_id] - ID du document associé
 * @body    {String} [date_paiement] - Date du paiement (ISO format)
 * @body    {String} [reference] - Référence du paiement
 * @body    {Decimal} [montant_total] - Montant total HT
 * @body    {Decimal} [montant_ttc] - Montant TTC
 * @body    {Decimal} [net_a_payer] - Net à payer
 * @body    {Boolean} [retenue_source] - Retenue à la source
 * @body    {Decimal} [Montant_RS] - Montant de la retenue à la source
 * @body    {Boolean} [avec_timbre_fiscal] - Avec timbre fiscal
 * @body    {Decimal} [Taux_RS] - Taux de retenue à la source
 * @body    {Decimal} [montant_timbre_fiscal] - Montant du timbre fiscal
 * @body    {Integer} [station_id] - ID de la station
 * @body    {String} [statut] - Statut du paiement (défaut: 'en_attente')
 * @body    {Integer} [avoir_id] - ID de l'avoir associé
 * @body    {String} [type] - Type de paiement
 * @body    {Array} [lignes_paiement] - Tableau des lignes de paiement
 * 
 * @returns {Object} 201 - Paiement créé avec succès
 * @returns {Object} 400 - Erreur de validation
 * @returns {Object} 500 - Erreur serveur
 * 
 * @example
 * POST /api/paiements
 * {
 *   "user_id": 1,
 *   "document_id": 10,
 *   "montant_total": 1000.00,
 *   "lignes_paiement": [
 *     {
 *       "type_paiement": "espece",
 *       "montant": 1000.00
 *     }
 *   ]
 * }
 */
router.post('/', createPaiement);

// =====================================================
// GET /api/paiements
// Récupérer tous les paiements avec pagination
// =====================================================
/**
 * @route   GET /api/paiements
 * @desc    Récupérer tous les paiements avec pagination et filtres
 * @access  Public
 * 
 * @query   {Integer} [page=1] - Numéro de page
 * @query   {Integer} [limit=10] - Nombre d'éléments par page
 * @query   {String} [statut] - Filtrer par statut
 * @query   {Integer} [user_id] - Filtrer par utilisateur
 * @query   {Integer} [station_id] - Filtrer par station
 * @query   {Integer} [document_id] - Filtrer par document
 * @query   {String} [date_from] - Date de début (YYYY-MM-DD)
 * @query   {String} [date_to] - Date de fin (YYYY-MM-DD)
 * @query   {String} [reference] - Recherche par référence (partielle)
 * @query   {String} [type] - Filtrer par type
 * @query   {Integer} [avoir_id] - Filtrer par avoir
 * 
 * @returns {Object} 200 - Liste des paiements avec pagination
 * @returns {Object} 500 - Erreur serveur
 * 
 * @example
 * GET /api/paiements?page=1&limit=10&document_id=10
 * GET /api/paiements?statut=en_attente&user_id=1
 */
router.get('/', getPaiements);

// =====================================================
// GET /api/paiements/document/:document_id
// Récupérer tous les paiements d'un document
// =====================================================
/**
 * @route   GET /api/paiements/document/:document_id
 * @desc    Récupérer tous les paiements associés à un document spécifique
 * @access  Public
 * 
 * @param   {Integer} document_id - ID du document
 * 
 * @returns {Object} 200 - Liste des paiements du document
 * @returns {Object} 400 - document_id manquant
 * @returns {Object} 500 - Erreur serveur
 * 
 * @example
 * GET /api/paiements/document/4
 */
router.get('/document/:document_id', getPaiementsByDocumentId);

// =====================================================
// GET /api/paiements/:id
// Récupérer un paiement par son ID
// =====================================================
/**
 * @route   GET /api/paiements/:id
 * @desc    Récupérer un paiement par son ID avec ses lignes de paiement
 * @access  Public
 * 
 * @param   {Integer} id - ID du paiement
 * 
 * @returns {Object} 200 - Paiement récupéré avec succès
 * @returns {Object} 404 - Paiement non trouvé
 * @returns {Object} 500 - Erreur serveur
 * 
 * @example
 * GET /api/paiements/1
 */
router.get('/:id', getPaiementById);

// =====================================================
// PUT /api/paiements/:id
// Mettre à jour un paiement
// =====================================================
/**
 * @route   PUT /api/paiements/:id
 * @desc    Mettre à jour un paiement existant
 * @access  Public
 * 
 * @param   {Integer} id - ID du paiement
 * @body    {Object} Paiement data (même format que POST, tous les champs sont optionnels)
 * 
 * @returns {Object} 200 - Paiement mis à jour avec succès
 * @returns {Object} 404 - Paiement non trouvé
 * @returns {Object} 400 - Erreur de validation
 * @returns {Object} 500 - Erreur serveur
 * 
 * @example
 * PUT /api/paiements/1
 * {
 *   "statut": "valide",
 *   "montant_total": 1500.00
 * }
 */
router.put('/:id', updatePaiement);

// =====================================================
// DELETE /api/paiements/:id
// Supprimer un paiement
// =====================================================
/**
 * @route   DELETE /api/paiements/:id
 * @desc    Supprimer un paiement et ses lignes de paiement associées
 * @access  Public
 * 
 * @param   {Integer} id - ID du paiement
 * 
 * @returns {Object} 200 - Paiement supprimé avec succès
 * @returns {Object} 404 - Paiement non trouvé
 * @returns {Object} 500 - Erreur serveur
 * 
 * @example
 * DELETE /api/paiements/1
 */
router.delete('/:id', deletePaiement);

module.exports = router;





