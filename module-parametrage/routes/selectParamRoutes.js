const express = require('express');
const router = express.Router();
const {
    createSelectParam,
    listSelectParams,
    getSelectParamsByParamTableId,
    getSelectParamById,
    updateSelectParam
} = require('../controllers/selectParamController');

router.post('/', createSelectParam);
router.get('/', listSelectParams);
router.get('/param-table/:param_table_id', getSelectParamsByParamTableId);
router.get('/:id', getSelectParamById);
router.put('/:id', updateSelectParam);

module.exports = router;
