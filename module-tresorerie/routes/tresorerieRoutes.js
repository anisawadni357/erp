const express = require('express');
const router = express.Router();

// Route de test pour vérifier que le router fonctionne
router.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'Route de test fonctionnelle',
        timestamp: new Date().toISOString()
    });
});

const tresorerieController = require('../controllers/tresorerieController');
const soldeController = require('../controllers/soldeTresorerieController');
const categorieController = require('../controllers/categorieTresorerieController');
const remiseBanqueController = require('../controllers/remiseBanqueController');
const avanceEspeceController = require('../controllers/avanceEspeceController');
const chequeTraiteController = require('../controllers/chequeTraiteController');

// Routes pour les opérations de trésorerie
router.get('/', (req, res, next) => {
    console.log('🎯 Route GET / appelée dans le router');
    next();
}, tresorerieController.getTresoreries);

router.get('/compte-bancaire/:compte_bancaire_id', tresorerieController.getTresoreriesByCompteBancaire);

router.get('/client/:client_id', tresorerieController.getTresoreriesByClientId);

router.get('/fournisseur/:fournisseur_id', tresorerieController.getTresoreriesByFournisseurId);

router.post('/', tresorerieController.createTresorerie);

// Routes pour les soldes (DOIT être avant /:id)
router.post('/soldes', soldeController.createSolde);
router.get('/soldes/list', soldeController.getSoldes);
router.get('/soldes/station/:station_id/user/:user_id', soldeController.getSoldesByStationAndUser);
router.get('/soldes/station/:station_id', soldeController.getSoldesByStation);
router.get('/soldes/user/:user_id', soldeController.getSoldesByUser);
router.get('/soldes/:id', soldeController.getSoldeById);

// Routes pour les catégories (DOIT être avant /:id)
router.post('/categories', categorieController.createCategorie);
router.get('/categories', categorieController.getCategories);
router.get('/categories/:id', categorieController.getCategorieById);
router.put('/categories/:id', categorieController.updateCategorie);
router.delete('/categories/:id', categorieController.deleteCategorie);

// Routes pour les remises en banque (DOIT être avant /:id)
router.post('/remises-banque', remiseBanqueController.createRemiseBanque);
router.get('/remises-banque', remiseBanqueController.getRemisesBanque);
router.get('/remises-banque/compte-bancaire/:compte_bancaire_id', remiseBanqueController.getRemisesBanqueByCompteBancaire);
router.get('/remises-banque/:id', remiseBanqueController.getRemiseBanqueById);
router.put('/remises-banque/:id', remiseBanqueController.updateRemiseBanque);
router.post('/remises-banque/lignes/:ligne_id/rejeter', remiseBanqueController.rejeterLigneRemise);

// Routes pour les avances en espèce (DOIT être avant /:id)
router.post('/avances-espece', avanceEspeceController.createAvanceEspece);
router.get('/avances-espece/client/:client_id/station/:station_id', avanceEspeceController.getSoldeAvanceClient);
router.patch('/avances-espece/client/:client_id/station/:station_id', avanceEspeceController.updateSoldeAvanceClient);
router.get('/avances-espece/client/:client_id/station/:station_id/historique', avanceEspeceController.getHistoriqueAvancesClient);

// Route pour récupérer les paiements non affectés
router.get('/paiements-non-affectes/client/:client_id/station/:station_id', avanceEspeceController.getPaiementsNonAffectes);

// Routes pour les chèques/traites (DOIT être avant /:id)
router.post('/cheques-traites', chequeTraiteController.createChequeTraite);
router.get('/cheques-traites', chequeTraiteController.getAllChequesTraites);
router.get('/cheques-traites/:id', chequeTraiteController.getChequeTraiteById);
router.patch('/cheques-traites/:id/statut', chequeTraiteController.updateChequeTraiteStatut);
router.delete('/cheques-traites/:id', chequeTraiteController.deleteChequeTraite);

// Routes pour les opérations de trésorerie par ID (DOIT être en dernier)
router.get('/:id', tresorerieController.getTresorerieById);
router.put('/:id', tresorerieController.updateTresorerie);
router.delete('/:id', tresorerieController.deleteTresorerie);

module.exports = router;

