const express = require('express');
const router = express.Router();
const taxeController = require('../controllers/taxeController');

router.get('/id/:id_station/:id', taxeController.getTaxeById);
router.get('/:id_station/by-valeur', taxeController.getTaxesByStationAndValeur);
router.get('/:id_station', taxeController.getTaxes);
router.post('/:id_station', taxeController.createTaxe);
router.put('/:id_station/:id', taxeController.updateTaxe);

module.exports = router;