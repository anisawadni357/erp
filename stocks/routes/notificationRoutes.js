const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

router.post('/', notificationController.create);
router.put('/:id', notificationController.update);
router.get('/', notificationController.list);

module.exports = router;
