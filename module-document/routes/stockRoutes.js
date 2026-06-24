const express = require('express');
const router = express.Router();
const { getStock } = require('../controllers/stockController');

/**
 * @route GET /api/stock
 * @desc Récupérer le stock d'un produit dans un entrepôt
 * @access Public
 * 
 * Query parameters:
 * - product_id: ID du produit (obligatoire)
 * - entrepot_id: ID de l'entrepôt (obligatoire)
 * 
 * Exemple: GET /api/stock?product_id=9&entrepot_id=10
 */
router.get('/', getStock);

module.exports = router;
