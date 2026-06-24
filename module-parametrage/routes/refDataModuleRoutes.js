const express = require('express');
const router = express.Router();
const { listDataModules } = require('../controllers/refDataModuleController');

router.get('/', listDataModules);

module.exports = router;
