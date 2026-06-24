const express = require('express');
const router = express.Router();
const banqueController = require('../controllers/banqueController');

router.get('/id/:id_station/:id', banqueController.getBanqueById);
router.get('/:id_station', banqueController.getBanques);
router.post('/:id_station', banqueController.createBanque);
router.put('/:id_station/:id', banqueController.updateBanque);
router.get('/all/banque/get', banqueController.updateBanque);


module.exports = router;