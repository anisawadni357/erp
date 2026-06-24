const express = require('express');
const router = express.Router();
const parametreDocumentController = require('../controllers/parametreDocumentController');

// Route plus spécifique avant GET /:station_id
router.get(
    '/:station_id/vente-achat/:type_document_id',
    parametreDocumentController.getVenteAchatByTypeDocumentId
);

router.get('/:station_id', parametreDocumentController.getByStationId);
router.post('/:station_id', parametreDocumentController.create);
router.put('/:station_id', parametreDocumentController.update);

module.exports = router;
