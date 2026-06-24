const express = require('express');
const router = express.Router();
const {
    createMouvementStock,
    getAllMouvementsStock,
    getMouvementStockById,
    deleteMouvementStock,
    getMouvementsByProduct,
    getMouvementsByEntrepot,
    getTypesDisponibles
} = require('../controllers/mouvementStockController');

// POST /api/mouvements-stock - Créer un mouvement de stock
router.post('/', createMouvementStock);

// GET /api/mouvements-stock/types - Récupérer les types de documents disponibles
router.get('/types', getTypesDisponibles);

// GET /api/mouvements-stock - Récupérer tous les mouvements de stock
router.get('/', getAllMouvementsStock);

// GET /api/mouvements-stock/product/:product_id - Récupérer les mouvements d'un produit
router.get('/product/:product_id', getMouvementsByProduct);

// GET /api/mouvements-stock/entrepot/:entrepot_id - Récupérer les mouvements d'un entrepôt
router.get('/entrepot/:entrepot_id', getMouvementsByEntrepot);

// GET /api/mouvements-stock/:id - Récupérer un mouvement de stock par ID
router.get('/:id', getMouvementStockById);

// DELETE /api/mouvements-stock/:id - Supprimer un mouvement de stock
router.delete('/:id', deleteMouvementStock);

module.exports = router;
