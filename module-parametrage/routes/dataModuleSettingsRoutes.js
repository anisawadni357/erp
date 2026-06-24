const express = require('express');
const router = express.Router();
const { getModuleSettings, putModuleSettings } = require('../controllers/dataModuleSettingsController');

router.get('/', getModuleSettings);
router.put('/', putModuleSettings);

module.exports = router;
