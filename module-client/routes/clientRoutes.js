const express = require('express');
const router = express.Router();
const { create, listActive, getArchivedByStation, getByStation, getById, updateArchive, update, sendClientByEmail, updateSoldeClient, createSoldeAvanceClient, getAvancesClient } = require('../controllers/clientController');

// POST /api/clients
router.post('/', create);

// POST /api/clients/solde-avance-client (avant /:id pour ne pas être capté comme id)
router.post('/solde-avance-client', createSoldeAvanceClient);

// GET /api/clients/avances/client/:client_id/station/:station_id (avant /:id)
router.get('/avances/client/:client_id/station/:station_id', getAvancesClient);

// GET /api/clients (active only)
router.get('/', listActive);

// GET /api/clients/station/:station_id?page=1&limit=10
router.get('/station/:station_id', getByStation);

// GET /api/clients/station/:station_id/archive?page=1&limit=10
router.get('/station/:station_id/archive', getArchivedByStation);

// Évite que GET /api/clients/station (sans id) soit pris pour GET /:id → 404 « Client introuvable »
router.get('/station', (req, res) => {
    return res.status(400).json({
        message: 'station_id manquant dans l’URL',
        hint: 'Utilisez GET /api/clients/station/:station_id?page=1&limit=10 (ex. /api/clients/station/11?page=1&limit=10)'
    });
});

// GET /api/clients/:id
router.get('/:id', getById);

// PATCH /api/clients/:id/archive
router.patch('/:id/archive', updateArchive);

// PUT /api/clients/:id
router.put('/:id', update);

// POST /api/clients/:id/send-email
router.post('/:id/send-email', sendClientByEmail);

// PUT /api/clients/:id/solde-client
router.put('/:id/solde-client', updateSoldeClient);

module.exports = router;