const express = require('express');
const router = express.Router();
const { getExportMappingsByExportFormatId } = require('../controllers/importExportController');

router.get('/by-export-format/:export_format_id', getExportMappingsByExportFormatId);

module.exports = router;

