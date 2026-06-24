const express = require('express');
const router = express.Router();
const { getImportMappingsByImportFormatId } = require('../controllers/importExportController');

router.get('/by-import-format/:import_format_id', getImportMappingsByImportFormatId);

module.exports = router;

