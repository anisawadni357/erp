const express = require('express');
const router = express.Router();
const {
    createParamField,
    listParamFields,
    getParamFieldsByTableDb,
    getParamFieldById,
    updateParamField,
    deleteParamField,
    duplicateParamField,
    getParamFieldUsages
} = require('../controllers/paramFieldController');

router.get('/', listParamFields);
router.post('/', createParamField);
router.get('/by-table/:table_db_id', getParamFieldsByTableDb);
router.post('/:id/duplicate', duplicateParamField);
router.get('/:id/usages', getParamFieldUsages);
router.get('/:id', getParamFieldById);
router.put('/:id', updateParamField);
router.delete('/:id', deleteParamField);

module.exports = router;
