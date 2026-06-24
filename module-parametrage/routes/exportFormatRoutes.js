const express = require('express');
const router = express.Router();
const {
    listExportFormats,
    getExportFormatsByTableDbId,
    createExportFormat,
    getExportFormatById,
    updateExportFormat,
    deleteExportFormat,
    postExportTest,
    getExportMappings,
    getExportMappingById,
    postExportMapping,
    putExportMapping,
    deleteExportMapping
} = require('../controllers/importExportController');

router.get('/', listExportFormats);
router.get('/by-table/:table_db_id', getExportFormatsByTableDbId);
router.post('/', createExportFormat);
router.get('/:id/mapping/:mappingId', getExportMappingById);
router.get('/:id/mapping', getExportMappings);
router.post('/:id/mapping', postExportMapping);
router.put('/:id/mapping', putExportMapping);
router.delete('/:id/mapping/:mappingId', deleteExportMapping);
router.get('/:id', getExportFormatById);
router.put('/:id', updateExportFormat);
router.delete('/:id', deleteExportFormat);
router.post('/:id/test', postExportTest);

module.exports = router;
