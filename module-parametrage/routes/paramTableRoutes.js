const express = require('express');
const router = express.Router();
const {
    createParamTable,
    listParamTables,
    getParamTablesByTableDb,
    getParamTableById,
    updateParamTable
} = require('../controllers/paramTableController');

router.post('/', createParamTable);
router.get('/', listParamTables);
router.get('/by-table/:table_db_id', getParamTablesByTableDb);
router.get('/:id', getParamTableById);
router.put('/:id', updateParamTable);

module.exports = router;
