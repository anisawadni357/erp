const express = require('express');
const router = express.Router();
const {
    create,
    getByStation,
    getByEntrepot,
    getByCodeBarre,
    getProductAttributes,
    getById,
    update,
    updateArchive,
    createMultiple,
    updateValeurUnitaire
} = require('../controllers/productController');

/** GET /api/products/attributes — en premier pour ne pas être capté par GET /:id */
router.get('/attributes', getProductAttributes);

// POST /api/products
router.post('/', create);

// POST /api/products/bulk
router.post('/bulk', createMultiple);

// GET /api/products/station/:station_id?page=1&limit=10
router.get('/station/:station_id', getByStation);

// GET /api/products/entrepot/:entrepot_id/station/:station_id?page=1&limit=10
router.get('/entrepot/:entrepot_id/station/:station_id', getByEntrepot);

// GET /api/products/by-code-barre?code_barre=...&station_id=...&user_id=... (avant /:id)
router.get('/by-code-barre', getByCodeBarre);

// GET /api/products/:id
router.get('/:id', getById);

// PUT /api/products/:id
router.put('/:id', update);

// PATCH /api/products/:id/archive (doit être avant /:id pour éviter les conflits)
router.patch('/:id/archive', updateArchive);

// PATCH /api/products/:id - Mettre à jour uniquement valeur_unitaire
router.patch('/:id', updateValeurUnitaire);

module.exports = router;
