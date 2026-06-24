const express = require('express');
const router = express.Router();
const {
    createEntrepot,
    getAllEntrepots,
    getEntrepotById,
    updateEntrepot,
    deleteEntrepot
} = require('../controllers/entrepotsController');
const { resetStockByEntrepot } = require('../controllers/stockController');

// POST /api/entrepots - Créer un entrepôt
router.post('/', createEntrepot);

// POST /api/entrepots/:entrepot_id/reset-stock — remise à zéro du stock (mot de passe obligatoire)
router.post('/:entrepot_id/reset-stock', resetStockByEntrepot);

// GET /api/entrepots - Récupérer tous les entrepôts (groupés par user_id et station_id)
// Requiert: ?user_id=XXX&station_id=XXX
router.get('/', getAllEntrepots);

// GET /api/entrepots/:id - Récupérer un entrepôt par ID
// Requiert: ?user_id=XXX&station_id=XXX
router.get('/:id', getEntrepotById);

// PUT /api/entrepots/:id - Mettre à jour un entrepôt
// Requiert: ?user_id=XXX&station_id=XXX
router.put('/:id', updateEntrepot);

// DELETE /api/entrepots/:id - Supprimer un entrepôt
// Requiert: ?user_id=XXX&station_id=XXX
router.delete('/:id', deleteEntrepot);

module.exports = router;

