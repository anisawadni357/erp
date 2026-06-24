const express = require('express');
const router = express.Router();
const { create, createBulk } = require('../controllers/listeController');

// POST /api/products/liste/bulk
router.post('/bulk', createBulk);

// POST /api/products/liste
router.post('/', create);

module.exports = router;
