const express = require('express');
const router = express.Router();
const { getAllStatut, getByStatutId } = require('../controllers/statutController');

/**
 * @route GET /api/statut-documents
 * @desc Récupérer tous les statuts de documents
 * @access Public
 * 
 * Exemple: GET /api/statut-documents
 */
router.get('/', getAllStatut);

/**
 * @route GET /api/statut-documents/:id
 * @desc Récupérer un statut de document par son ID
 * @access Public
 * 
 * Exemple: GET /api/statut-documents/1
 */
router.get('/:id', getByStatutId);

module.exports = router;




