const express = require('express');
const router = express.Router();
const {
    listExportDestinations,
    updateExportDestination
} = require('../controllers/importExportController');

router.get('/', listExportDestinations);
router.put('/:id', updateExportDestination);

module.exports = router;
