const express = require('express');
const router = express.Router();
const {
    createEtablissement,
    getAllEtablissements,
    getEtablissementById,
    getEntrepotsByEtablissement,
    updateEtablissement,
    deleteEtablissement
} = require('../controllers/etablissementsController');

router.post('/', createEtablissement);
// GET — query obligatoires : user_id, station_id (optionnel : include_entrepots=true)
router.get('/', getAllEtablissements);
router.get('/:id/entrepots', getEntrepotsByEtablissement);
router.get('/:id', getEtablissementById);
router.put('/:id', updateEtablissement);
router.delete('/:id', deleteEtablissement);

module.exports = router;
