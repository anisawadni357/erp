const express = require('express');
const router = express.Router();
const {
    createCoordinateParam,
    listCoordinateParams,
    getCoordinateParamsByParamTableAndProduct,
    getCoordinateParamById,
    updateCoordinateParam
} = require('../controllers/coordinateParamController');

router.post('/', createCoordinateParam);
router.get('/', listCoordinateParams);
router.get('/by-param-table/:param_table_id/product/:product_id', getCoordinateParamsByParamTableAndProduct);
router.get('/:id', getCoordinateParamById);
router.put('/:id', updateCoordinateParam);

module.exports = router;
