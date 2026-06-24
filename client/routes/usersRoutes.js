const express = require('express');
const router = express.Router();
const userController = require('../controllers/usersController');
const { authenticateToken } = require('../middleware/auth');

// Route publique - Connexion (retourne le token _token)
router.post('/login', userController.login);

// Route publique - Création d'utilisateur
router.post('/', userController.createUser);

// Route publique - Envoi d'email
router.post('/email', userController.email);

// Route publique - Vérification de token
router.post('/veriftoken', userController.veriftoken);

// Route publique - Création de station
router.post('/create_station', userController.createStation);

// Route protégée - Récupérer tous les utilisateurs (nécessite le token)
// Exemple d'utilisation du middleware d'authentification
router.get('/', authenticateToken, userController.getUsers);

module.exports = router;