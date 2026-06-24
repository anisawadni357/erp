const express = require('express');
const router = express.Router();
const {
    getCategorieById,
    getCategoriesByStation,
    getCategoriesByUserAndStation,
    createCategorie,
    updateCategorie,

} = require('../controllers/categorieController');

router.get('/id/:id', getCategorieById);
router.get('/:user_id/:station_id', getCategoriesByUserAndStation);
router.get('/:station_id', getCategoriesByStation);
router.post('/', createCategorie);
router.put('/:id', updateCategorie);


module.exports = router;