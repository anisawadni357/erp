const express = require('express');
const router = express.Router();
const {
    getMarqueById,
    getMarquesByStation,
    getMarquesByUserAndStation,
    createMarque,
    updateMarque
} = require('../controllers/marqueController');

router.get('/id/:id', getMarqueById);
// By user and station
router.get('/:user_id/:station_id', getMarquesByUserAndStation);
// By station
router.get('/:station_id', getMarquesByStation);
router.post('/', createMarque);
router.put('/:id', updateMarque);

module.exports = router;