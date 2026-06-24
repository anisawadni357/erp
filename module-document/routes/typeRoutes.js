const express = require('express');
const router = express.Router();
const { getAllType, getByTypeId } = require('../controllers/typeController');

/**
 * @route GET /api/type-documents
 * @desc Récupérer tous les types de documents
 * @access Public
 * 
 * Exemple: GET /api/type-documents
 */
router.get('/', getAllType);

/**
 * @route GET /api/type-documents/:id
 * @desc Récupérer un type de document par son ID
 * @access Public
 * 
 * Exemple: GET /api/type-documents/1
 */
router.get('/:id', getByTypeId);

module.exports = router;




