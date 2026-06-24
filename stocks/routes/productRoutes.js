const express = require('express');
const router = express.Router();
const {
    createProduct,
    getAllProducts,
    getProductByProductId,
    updateProductByProductId,
    deleteProductByProductId,
    getProductById,
    updateProduct,
    deleteProduct,
    getStockProductIdByProductId
} = require('../controllers/productController');

// POST /api/products - Créer un produit
router.post('/', createProduct);

// GET /api/products - Récupérer tous les produits
router.get('/', getAllProducts);

// GET /api/products/by-product-id/:product_id - Récupérer l'ID du produit dans stock par product_id
router.get('/by-product-id/:product_id', getStockProductIdByProductId);

// CRUD par colonne products.product_id uniquement (= ID erp_product), pas par PK id
router.get('/product-id/:product_id', getProductByProductId);
router.put('/product-id/:product_id', updateProductByProductId);
router.delete('/product-id/:product_id', deleteProductByProductId);

// GET /api/products/:id - Récupérer un produit par ID
router.get('/:id', getProductById);

// PUT /api/products/:id - Mettre à jour un produit
router.put('/:id', updateProduct);

// DELETE /api/products/:id - Supprimer un produit
router.delete('/:id', deleteProduct);

module.exports = router;
