const express = require('express');
const router = express.Router();
const { create, listActive, getArchivedByStation, getByStation, getById, updateArchive, update, sendFornisseurByEmail } = require('../controllers/fornisseurController');

// POST /api/fornisseurs
router.post('/', create);

// GET /api/fornisseurs (active only)
router.get('/', listActive);

// GET /api/fornisseurs/station/:station_id?page=1&limit=10
router.get('/station/:station_id', getByStation);

// GET /api/fornisseurs/station/:station_id/archive?page=1&limit=10
router.get('/station/:station_id/archive', getArchivedByStation);

// GET /api/fornisseurs/:id
router.get('/:id', getById);

// PATCH /api/fornisseurs/:id/archive
router.patch('/:id/archive', updateArchive);

// PUT /api/fornisseurs/:id
router.put('/:id', update);

// POST /api/fornisseurs/:id/send-email
router.post('/:id/send-email', sendFornisseurByEmail);

module.exports = router;
