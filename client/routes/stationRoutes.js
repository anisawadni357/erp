const express = require('express');
const router = express.Router();
const {
    verifyStation,
    getStationsByClient,
    getStationById
} = require('../controllers/stationController');

// 🔍 Routes pour les stations

// GET /api/users/stations/verify - Vérifier l'existence d'une station
router.get('/verify', verifyStation);

// GET /api/users/stations/client/:client_id - Récupérer toutes les stations d'un client
router.get('/client/:client_id', getStationsByClient);

// GET /api/users/stations/:id - Récupérer une station par ID
router.get('/:id', getStationById);

module.exports = router;