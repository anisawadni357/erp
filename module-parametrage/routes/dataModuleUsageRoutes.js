const express = require('express');
const router = express.Router();
const { getModuleUsage, putModuleUsage } = require('../controllers/dataModuleUsageController');

router.get('/', getModuleUsage);
router.put('/', putModuleUsage);

module.exports = router;
