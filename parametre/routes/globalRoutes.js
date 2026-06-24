const express = require('express');
const router = express.Router();
const globalController = require('../controllers/globalController');

router.get('/banques', globalController.getBanquesListes);


module.exports = router;