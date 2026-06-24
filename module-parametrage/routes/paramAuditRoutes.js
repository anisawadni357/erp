const express = require('express');
const router = express.Router();
const { listParamAuditLog } = require('../controllers/paramAuditLogController');

router.get('/', listParamAuditLog);

module.exports = router;
