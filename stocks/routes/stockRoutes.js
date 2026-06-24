const express = require('express');
const router = express.Router();
const {
    createOrUpdateStock,
    getAllStocks,
    getStockById,
    updateStock,
    deleteStock,
    getStocksByEntrepot,
    getStocksByProduct,
    getTotalQuantityByProduct,
    setStockQuantity,
    transferStockBetweenEntrepots
} = require('../controllers/stockController');
const { getAllMouvementsStock } = require('../controllers/mouvementStockController');

// POST /api/stock - Créer ou mettre à jour un stock
router.post('/', createOrUpdateStock);

// POST /api/stock/set-quantity - Définir directement la quantité du stock (remplace la valeur, ne l'incrémente pas)
router.post('/set-quantity', setStockQuantity);

// POST /api/stock/transfer - Transférer une quantité de stock d'un entrepôt vers un autre
router.post('/transfer', transferStockBetweenEntrepots);

// GET /api/stock - Récupérer tous les stocks
router.get('/', getAllStocks);

// GET /api/stock/mouvements — liste paginée de tous les mouvements_stock (même logique que GET /api/mouvements-stock)
router.get('/mouvements', getAllMouvementsStock);

// Routes spécifiques AVANT les routes génériques pour éviter les conflits
// GET /api/stock/entrepot/:entrepot_id - Récupérer les stocks d'un entrepôt
router.get('/entrepot/:entrepot_id', getStocksByEntrepot);

// GET /api/stock/product/:product_id - Récupérer la quantité totale en stock d'un produit
router.get('/product/:product_id', getTotalQuantityByProduct);

// GET /api/stock/:id - Récupérer un stock par ID (doit être après les routes spécifiques)
router.get('/:id', getStockById);

// PUT /api/stock/:id - Mettre à jour un stock
router.put('/:id', updateStock);

// DELETE /api/stock/:id - Supprimer un stock
router.delete('/:id', deleteStock);

module.exports = router;
