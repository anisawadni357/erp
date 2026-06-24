const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');

router.get('/id/:id_station/:id', projectController.getProjectById);
router.get('/:id_station', projectController.getProjects);
router.put('/:id_station/:id', projectController.updateProject);
router.post('/:id_station', projectController.createProjects);

module.exports = router;