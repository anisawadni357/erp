const express = require('express');
const router = express.Router();
const prixController = require('../controllers/prixController');

router.get('/:id_station/:id', prixController.getPrixById);
router.get('/:id_station', prixController.getPrix);
router.put('/:id_station/:id', prixController.updatePrix);
router.post('/:id_station', prixController.createPrix);

module.exports = router;