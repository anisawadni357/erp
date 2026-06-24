const express = require('express');
const router = express.Router();
const {
    getUniteById,
    getUnitesByStation,
    getUnitesByUserAndStation,
    createUnite,
    updateUnite,

} = require('../controllers/uniteController');

router.get('/id/:id', getUniteById);
// By user and station (like categories)
router.get('/:user_id/:station_id', getUnitesByUserAndStation);
router.get('/:station_id', getUnitesByStation);
router.post('/', createUnite);
router.put('/:id', updateUnite);

module.exports = router;