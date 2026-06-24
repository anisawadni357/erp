const express = require('express');
const router = express.Router();
const { getParamValues, putParamValues } = require('../controllers/paramValuesController');

router.get('/', getParamValues);
router.put('/', putParamValues);

module.exports = router;
