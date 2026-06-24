const express = require('express');
const router = express.Router();
const {
    listImportFormats,
    createImportFormat,
    updateImportFormat,
    deleteImportFormat,
    getImportMapping,
    postImportMapping,
    putImportMapping,
    postImportPreview,
    postImportSimulate,
    postImportExecute
} = require('../controllers/importExportController');

router.get('/', listImportFormats);
router.post('/', createImportFormat);
router.put('/:id', updateImportFormat);
router.delete('/:id', deleteImportFormat);
router.get('/:id/mapping', getImportMapping);
router.post('/:id/mapping', postImportMapping);
router.put('/:id/mapping', putImportMapping);
router.post('/:id/preview', postImportPreview);
router.post('/:id/simulate', postImportSimulate);
router.post('/:id/execute', postImportExecute);

module.exports = router;
