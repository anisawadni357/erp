const express = require('express');
const router = express.Router();
const { create, getByStation, getById, update } = require('../controllers/entrepotController');

// POST /api/entrepots
router.post('/', create);

// GET /api/entrepots/station/:station_id?page=1&limit=10
router.get('/station/:station_id', getByStation);

// GET /api/entrepots/:id
router.get('/:id', getById);

// PUT /api/entrepots/:id
router.put('/:id', update);

module.exports = router;
