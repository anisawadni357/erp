const express = require('express');
const router = express.Router();
const tvaController = require('../controllers/tvaController');

router.get('/id/:id_station/:id', tvaController.getTvaById);
router.get('/:id_station/by-valeur', tvaController.getTvaByStationAndValeur);
router.get('/:id_station', tvaController.getTva);
router.put('/:id_station/:id', tvaController.updateTva);
router.post('/:id_station', tvaController.createTva);

module.exports = router;