const express = require('express');
const router = express.Router();
const stationController = require('../controllers/stationController');

router.get('/id/:id', stationController.getStationById);
router.get('/:station_id', stationController.getStations);
router.post('/', stationController.createStation);
router.put('/:station_id', stationController.updateStation);


module.exports = router;