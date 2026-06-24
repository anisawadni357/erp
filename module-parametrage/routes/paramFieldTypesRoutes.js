const express = require('express');
const router = express.Router();
const { listParamFieldTypes } = require('../controllers/paramFieldTypesController');

router.get('/', listParamFieldTypes);

module.exports = router;
