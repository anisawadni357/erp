const express = require('express');
const router = express.Router();
const { createDocument, updateDocument, updateDocumentStatut, duplicateDocument, getDocumentById, getDocuments, getDocumentsByStatut, getDocumentsByStation, getDocumentsByClient, getDocumentsByClientId, getDocumentsByClientIdAndStatut, getDocumentsByFournisseurId, getDocumentsByFournisseur, getDocumentsByFournisseurTypeAndStatut, getDocumentsByFournisseurIdAndStatut, getFacturesStatsByClientId, getFacturesStatsByFournisseurId, getFacturesStatsGlobales, getFacturesFournisseurStatsGlobales, getDocumentsByProjet, filterDocuments, filterDocumentsByClient, filterDocumentsByFournisseur, getDocumentsCountByType, getDocumentsCountByTypeWithFilters, getDocumentsCountByStatutForStationAndType, getDocumentsCountByStatutForStationAndTypeWithFilters, getDocumentsVenteByProductId, getLignesDocumentsVente, getLignesDocumentsAchat, getDocumentsAchatByProductId, getLastPrixHtByProductId, getParametrageDocByDocumentId, sendDocumentByEmail, getReferenceModelConfig, getReferenceModelConfigById, getAllReferenceModels, updateReferenceModelConfig, resetReferenceCounter, getDernierRefExterne, getTypeDocumentRefCounter, incrementTypeDocumentRefCounter } = require('../controllers/documentController');

/**
 * @route POST /api/documents
 * @desc Créer un nouveau document
 * @access Public (pour l'instant)
 * 
 * Body attendu:
 * {
 *   "date": "2024-01-15",
 *   "date_livraison": "2024-01-20",
 *   "note": "Document de test",
 *   "timbre_fiscal": 1.00,
 *   "user_id": 1,
 *   "client_id": 1, // ou client_data pour créer un nouveau client
 *   "type_document_id": 1,
 *   "statut_id": 1,
 *   "reference_model_type": 1, // OPTIONNEL: Modèle de référence (1-5). Si non fourni, utilise le modèle par défaut
 *   "ref_externe": "FAC-000001", // OPTIONNEL: Si fourni, sera utilisé tel quel. Sinon, généré selon le modèle
 *   "lignes_document": [
 *     {
 *       "libelle": "Produit 1",
 *       "qnt": 2,
 *       "prix_ht": 100.00,
 *       "tva": 19.00,
 *       "code_bar": "3760123456789",
 *       "code_barre": "alias de code_bar",
 *       "couleur": "Bleu",
 *       "taille": "M",
 *       "ref_interne": "REF-001"
 *     }
 *   ],
 *   "projets": [
 *     {
 *       "id_projet": "PROJ-001",
 *       "titre": "Projet Test",
 *       "description": "Description du projet"
 *     }
 *   ],
 *   "entreprises": [
 *     {
 *       "nom_entreprise": "Mon Entreprise",
 *       "adresse": "123 Rue Test",
 *       "matricule_fiscale": "123456789",
 *       "telephone": "0123456789",
 *       "email": "contact@entreprise.com"
 *     }
 *   ],
 *   "coordonnees_bancaires": [
 *     {
 *       "nom": "Compte Principal",
 *       "rib": "12345678901234567890123",
 *       "banque": "Banque Test",
 *       "agence": "Agence Centrale"
 *     }
 *   ]
 * }
 * 
 * Modèles de référence disponibles:
 * - 1: FAC-00000X (ex: FAC-000001)
 * - 2: FAC-2026-00000X (ex: FAC-2026-000001)
 * - 3: 2026-00000X (ex: 2026-000001)
 * - 4: 202600000X (ex: 2026000001)
 * - 5: 00000X (ex: 000001)
 * 
 * Le modèle choisi sera stocké dans reference_model_type du document créé.
 */
router.post('/', createDocument);

/**
 * @route GET /api/documents
 * @desc Récupérer tous les documents avec pagination et filtres
 * @access Public
 * 
 * Query parameters:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - type_document_id: Filtrer par type de document
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: GET /api/documents?page=1&limit=5&type_document_id=1&user_id=1
 */
router.get('/', getDocuments);

/**
 * @route GET /api/documents/filter
 * @desc API de filtrage flexible des documents selon des attributs sélectionnés
 * @access Public
 * 
 * Query parameters disponibles:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * 
 * Filtres sur le document:
 * - id: ID du document (exact)
 * - ref_externe: Référence externe (recherche partielle)
 * - station_id: ID de la station
 * - type_document_id: ID du type de document
 * - statut_id: ID du statut
 * - user_id: ID de l'utilisateur
 * - entrepot_id: ID de l'entrepôt
 * - type_initial: Type initial du document (ou 'null' pour les valeurs null)
 * 
 * Filtres de date:
 * - date_from: Date de début (YYYY-MM-DD)
 * - date_to: Date de fin (YYYY-MM-DD)
 * - date_livraison_from: Date de livraison de début (YYYY-MM-DD)
 * - date_livraison_to: Date de livraison de fin (YYYY-MM-DD)
 * 
 * Filtres de montant:
 * - total_ht_min: Montant HT minimum
 * - total_ht_max: Montant HT maximum
 * - total_ttc_min: Montant TTC minimum
 * - total_ttc_max: Montant TTC maximum
 * - net_payer_min: Net à payer minimum
 * - net_payer_max: Net à payer maximum
 * 
 * Filtres sur les relations:
 * - client_id: ID du client
 * - fournisseur_id: ID du fournisseur
 * - projet_id: ID du projet
 * 
 * Recherche textuelle:
 * - search: Recherche dans ref_externe et note
 * - note: Recherche dans la note (recherche partielle)
 * 
 * Tri:
 * - sort_by: Champ de tri (id, ref_externe, date, date_livraison, total_ht, total_ttc, net_payer, created_at, updated_at)
 * - sort_order: Ordre de tri (ASC ou DESC, défaut: DESC)
 * 
 * Exemples:
 * - GET /api/documents/filter?station_id=8&type_document_id=7&statut_id=1
 * - GET /api/documents/filter?date_from=2024-01-01&total_ttc_min=100&sort_by=date&sort_order=DESC
 * - GET /api/documents/filter?client_id=178&station_id=8&type_document_id=7
 * - GET /api/documents/filter?search=DOC-24&sort_by=created_at&sort_order=DESC
 */
router.get('/filter', filterDocuments);

/**
 * @route GET /api/documents/filter/client
 * @desc API de filtrage des documents selon client_id, projet_id, statut_id, date_creation, type_document_id et station_id
 * Tous les paramètres sont optionnels (peuvent être null)
 * @access Public
 * 
 * Query parameters (tous optionnels):
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - client_id: ID du client (optionnel)
 * - projet_id: ID du projet (optionnel)
 * - statut_id: ID du statut (optionnel)
 * - date_creation: Date de création (YYYY-MM-DD) (optionnel)
 * - type_document_id: ID du type de document (optionnel)
 * - station_id: ID de la station (optionnel)
 * - sort_by: Champ de tri (date, ref_externe, total_ttc, created_at, etc.) (défaut: created_at)
 * - sort_order: Ordre de tri (ASC ou DESC, défaut: DESC)
 * 
 * Exemples:
 * - GET /api/documents/filter/client?client_id=178&station_id=8&type_document_id=7
 * - GET /api/documents/filter/client?client_id=178&statut_id=1&date_creation=2024-01-01
 * - GET /api/documents/filter/client?station_id=8&type_document_id=7&projet_id=5
 */
router.get('/filter/client', filterDocumentsByClient);

/**
 * @route GET /api/documents/filter/fournisseur
 * @desc API de filtrage des documents selon fournisseur_id, projet_id, statut_id, date_creation, type_document_id et station_id
 * Tous les paramètres sont optionnels (peuvent être null)
 * @access Public
 * 
 * Query parameters (tous optionnels):
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - fournisseur_id: ID du fournisseur (optionnel)
 * - projet_id: ID du projet (optionnel)
 * - statut_id: ID du statut (optionnel)
 * - date_creation: Date de création (YYYY-MM-DD) (optionnel)
 * - type_document_id: ID du type de document (optionnel)
 * - station_id: ID de la station (optionnel)
 * - sort_by: Champ de tri (date, ref_externe, total_ttc, created_at, etc.) (défaut: created_at)
 * - sort_order: Ordre de tri (ASC ou DESC, défaut: DESC)
 * 
 * Exemples:
 * - GET /api/documents/filter/fournisseur?fournisseur_id=84&station_id=8&type_document_id=12
 * - GET /api/documents/filter/fournisseur?fournisseur_id=84&statut_id=1&date_creation=2024-01-01
 * - GET /api/documents/filter/fournisseur?station_id=8&type_document_id=12&projet_id=5
 */
router.get('/filter/fournisseur', filterDocumentsByFournisseur);

/**
 * @route GET /api/documents/dernier-ref/:type_document_id
 * @desc Récupérer le dernier ref_externe selon le type de document
 * @query station_id (optionnel) - filtrer par station
 * Exemple: GET /api/documents/dernier-ref/7
 * Exemple: GET /api/documents/dernier-ref/7?station_id=8
 */
router.get('/dernier-ref/:type_document_id', getDernierRefExterne);

/**
 * @route GET /api/documents/ref-counter/:type_document_id
 * @desc ref_counter depuis type_document_ref_counters — query obligatoires: station_id, user_id
 * @query station_id (obligatoire), user_id (obligatoire)
 */
router.get('/ref-counter/:type_document_id', getTypeDocumentRefCounter);

/**
 * @route PUT /api/documents/ref-counter/increment
 * @desc Incrémente ref_counter de 1 pour type_document_ref_counters (crée la ligne si besoin)
 * @body { type_document_id, user_id, station_id? }
 */
router.put('/ref-counter/increment', incrementTypeDocumentRefCounter);

/**
 * @route GET /api/documents/lignes-document/last-prix-ht/:product_id
 * @desc Dernière ligne_document pour un product_id : prix_ht, prix_achat, etc.
 * Retourne la ligne avec l'id le plus élevé (la plus récente)
 * @access Public
 * 
 * Exemple: GET /api/documents/lignes-document/last-prix-ht/123
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "data": {
 *     "id": 456,
 *     "product_id": 123,
 *     "prix_ht": 150.50,
 *     "prix_achat": 120.00,
 *     "document_id": 789,
 *     "created_at": "2024-01-15T10:30:00.000Z",
 *     "updated_at": "2024-01-15T10:30:00.000Z"
 *   }
 * }
 */
router.get('/lignes-document/last-prix-ht/:product_id', getLastPrixHtByProductId);

/**
 * @route GET /api/documents/lignes/vente
 * @desc Lignes (lignes_document) des documents de vente — filtres optionnels product_id et/ou client_id (contact). Sans les deux : toutes les lignes vente (pagination fortement conseillée).
 * @query product_id?, client_id? | contact_id?, page, limit, statut_id, station_id, user_id, date_from, date_to, ref_externe
 * @example GET /api/documents/lignes/vente?page=1&limit=100
 * @example GET /api/documents/lignes/vente?client_id=12&page=1&limit=50
 * @example GET /api/documents/lignes/vente?product_id=5&client_id=12
 */
router.get('/lignes/vente', getLignesDocumentsVente);

/**
 * @route GET /api/documents/lignes/achat
 * @desc Lignes (lignes_document) des documents d'achat — filtre optionnel product_id et/ou fournisseur_id. Sans filtre : toutes les lignes achat (voir aussi GET /achat/lignes).
 * @query product_id?, fournisseur_id? | fornisseur_id?, page, limit, statut_id, station_id, user_id, date_from, date_to, ref_externe
 */
router.get('/lignes/achat', getLignesDocumentsAchat);

/**
 * @route GET /api/documents/lignes-document/achat
 * @desc Même chose que /lignes/achat : lignes des documents d'achat, filtre product_id et/ou fournisseur_id (query).
 * @query product_id?, fournisseur_id? | fornisseur_id?, page, limit, statut_id, station_id, user_id, date_from, date_to, ref_externe
 * @example GET /api/documents/lignes-document/achat?fournisseur_id=3&page=1&limit=50
 * @example GET /api/documents/lignes-document/achat?product_id=10&fournisseur_id=3
 */
router.get('/lignes-document/achat', getLignesDocumentsAchat);

/**
 * @route GET /api/documents/by-product/:product_id/vente
 * @desc Lignes de documents de vente pour ce produit (équivalent query product_id sur /lignes/vente). Optionnel : client_id / contact_id en query.
 * @query client_id?, contact_id?, page, limit (max 500), statut_id, station_id, user_id, date_from, date_to, ref_externe
 */
router.get('/by-product/:product_id/vente', getDocumentsVenteByProductId);

/**
 * @route GET /api/documents/by-product/:product_id/achat
 * @desc Lignes de documents d'achat pour ce produit. Optionnel : fournisseur_id / fornisseur_id / contact_id en query.
 * @query fournisseur_id?, fornisseur_id?, page, limit (max 500), statut_id, station_id, user_id, date_from, date_to, ref_externe
 * @see GET /api/documents/achat/lignes — toutes les lignes achat sans filtre produit/fournisseur
 */
router.get('/by-product/:product_id/achat', getDocumentsAchatByProductId);

/**
 * @route GET /api/documents/achat/lignes
 * @desc Toutes les lignes (lignes_document) des documents de type achat — sans filtre produit ni fournisseur (pagination : page, limit). Filtres document optionnels en query.
 * @query page, limit, statut_id, station_id, user_id, date_from, date_to, ref_externe
 * @example GET /api/documents/achat/lignes?page=1&limit=100
 */
router.get('/achat/lignes', getLignesDocumentsAchat);

/**
 * @route GET /api/documents/:document_id/parametrage-doc
 * @desc Récupérer le parametrage_doc d'un document par son document_id
 * @access Public
 * 
 * Exemple: GET /api/documents/221/parametrage-doc
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "data": {
 *     "id": 2,
 *     "document_id": 221,
 *     "date_echeance": null,
 *     "nbr_date": 0,
 *     "color": null,
 *     "label": null,
 *     "aff_montant_ttc": false,
 *     "aff_code_bar": true,
 *     "aff_date_echeance": false,
 *     "aff_date_liv": true,
 *     "aff_montant_total": true,
 *     "aff_coordonnees": false,
 *     "reference": false,
 *     "quantite": false,
 *     "unite": false,
 *     "prix_unitaire": true,
 *     "tva": true,
 *     "remise": true,
 *     "created_at": "2024-01-15T10:30:00.000Z",
 *     "updated_at": "2024-01-15T10:30:00.000Z"
 *   }
 * }
 */
router.get('/:document_id/parametrage-doc', getParametrageDocByDocumentId);

/**
 * @route POST /api/documents/by-client-statut
 * @desc Récupérer les documents par client_id et statut_id (fournis dans le body)
 * @access Public
 * 
 * Body (obligatoire):
 * {
 *   "client_id": 181,
 *   "statut_id": 9
 * }
 * 
 * Query parameters (optionnels):
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - station_id: Filtrer par station
 * - type_document_id: Filtrer par type de document
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: POST /api/documents/by-client-statut?page=1&limit=10
 * Body: { "client_id": 181, "statut_id": 9 }
 */
// Route POST avec body
router.post('/by-client-statut', (req, res, next) => {
    console.log('✅ Route POST /by-client-statut appelée - Method:', req.method, 'Body:', req.body);
    next();
}, getDocumentsByClientIdAndStatut);

// Route GET alternative avec query parameters (pour compatibilité)
router.get('/by-client-statut', (req, res, next) => {
    console.log('✅ Route GET /by-client-statut appelée - Method:', req.method, 'Query:', req.query);
    // Convertir les query parameters en body pour utiliser la même fonction
    req.body = {
        client_id: req.query.client_id ? parseInt(req.query.client_id) : null,
        statut_id: req.query.statut_id ? parseInt(req.query.statut_id) : null
    };
    next();
}, getDocumentsByClientIdAndStatut);

/**
 * @route POST /api/documents/by-fournisseur-statut
 * @desc Récupérer les documents par fournisseur_id et statut_id (fournis dans le body)
 * @access Public
 * 
 * Body (obligatoire):
 * {
 *   "fournisseur_id": 80,
 *   "statut_id": 9
 * }
 * 
 * Query parameters (optionnels):
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - station_id: Filtrer par station
 * - type_document_id: Filtrer par type de document
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: POST /api/documents/by-fournisseur-statut?page=1&limit=10
 * Body: { "fournisseur_id": 80, "statut_id": 9 }
 */
// Route POST avec body
router.post('/by-fournisseur-statut', (req, res, next) => {
    console.log('✅ Route POST /by-fournisseur-statut appelée - Method:', req.method, 'Body:', req.body);
    next();
}, getDocumentsByFournisseurIdAndStatut);

// Route GET alternative avec query parameters (pour compatibilité)
router.get('/by-fournisseur-statut', (req, res, next) => {
    console.log('✅ Route GET /by-fournisseur-statut appelée - Method:', req.method, 'Query:', req.query);
    // Convertir les query parameters en body pour utiliser la même fonction
    req.body = {
        fournisseur_id: req.query.fournisseur_id ? parseInt(req.query.fournisseur_id) : null,
        statut_id: req.query.statut_id ? parseInt(req.query.statut_id) : null
    };
    next();
}, getDocumentsByFournisseurIdAndStatut);

/**
 * @route GET /api/documents/stats/client/:client_id
 * @desc Calculer les statistiques des factures (payées, non payées, partiellement payées) par client_id
 * @access Public
 * 
 * Exemple: GET /api/documents/stats/client/181
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "message": "Statistiques des factures pour le client 181",
 *   "data": {
 *     "client_id": 181,
 *     "factures_payees": {
 *       "nombre": 5,
 *       "montant_total": 1500.00
 *     },
 *     "factures_non_payees": {
 *       "nombre": 3,
 *       "montant_total": 800.00
 *     },
 *     "factures_partiellement_payees": {
 *       "nombre": 2,
 *       "montant_total": 600.00
 *     },
 *     "total_factures": {
 *       "nombre": 10,
 *       "montant_total": 2900.00
 *     }
 *   }
 * }
 */
router.get('/stats/client/:client_id', getFacturesStatsByClientId);

/**
 * @route GET /api/documents/stats/fournisseur/:fournisseur_id
 * @desc Calculer les statistiques des factures (payées, non payées, partiellement payées) par fournisseur_id
 * @access Public
 * 
 * Exemple: GET /api/documents/stats/fournisseur/25
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "message": "Statistiques des factures pour le fournisseur 25",
 *   "data": {
 *     "fournisseur_id": 25,
 *     "factures_payees": {
 *       "nombre": 8,
 *       "montant_total": 2500.00
 *     },
 *     "factures_non_payees": {
 *       "nombre": 2,
 *       "montant_total": 500.00
 *     },
 *     "factures_partiellement_payees": {
 *       "nombre": 1,
 *       "montant_total": 300.00
 *     },
 *     "total_factures": {
 *       "nombre": 11,
 *       "montant_total": 3300.00
 *     }
 *   }
 * }
 */
router.get('/stats/fournisseur/:fournisseur_id', getFacturesStatsByFournisseurId);

/**
 * @route GET /api/documents/stats/factures/globales
 * @route POST /api/documents/stats/factures/globales
 * @desc Calculer les statistiques globales sur toutes les factures (total HT, total TTC, factures payées/à payer)
 * @access Public
 * 
 * Query parameters (optionnels):
 * - station_id: Filtrer par station (optionnel)
 * - user_id: Filtrer par utilisateur (optionnel)
 * 
 * Body (optionnel, pour POST uniquement):
 * {
 *   "client_id": 181
 * }
 * 
 * Note: Seules les factures avec les statuts "Payé", "Non payé" et "Partiellement payé" sont incluses dans le calcul.
 * Les autres statuts sont exclus.
 * 
 * La section "factures_a_payer" inclut :
 * - Le total TTC des factures non payées
 * - Le montant restant (net_payer - montant_paye) des factures partiellement payées
 * 
 * Exemples: 
 * - GET /api/documents/stats/factures/globales
 * - GET /api/documents/stats/factures/globales?station_id=8
 * - GET /api/documents/stats/factures/globales?station_id=8&user_id=4
 * - POST /api/documents/stats/factures/globales?station_id=8&user_id=4
 *   Body: { "client_id": 181 }
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "message": "Statistiques globales des factures",
 *   "data": {
 *     "total_ht": 50000.00,
 *     "total_ttc": 59500.00,
 *     "factures_payees": {
 *       "nombre": 25,
 *       "total_ttc": 30000.00
 *     },
 *     "factures_a_payer": {
 *       "nombre": 20,
 *       "total_ttc": 29500.00,
 *       "detail": {
 *         "factures_non_payees": {
 *           "nombre": 15,
 *           "total_ttc": 25000.00
 *         },
 *         "montant_restant_factures_partiellement_payees": {
 *           "nombre": 5,
 *           "montant_restant": 4500.00
 *         }
 *       }
 *     },
 *     "factures_partiellement_payees": {
 *       "nombre": 5,
 *       "total_ttc": 5000.00,
 *       "montant_restant": 4500.00
 *     },
 *     "total_factures": 45
 *   }
 * }
 */
router.get('/stats/factures/globales', getFacturesStatsGlobales);
router.post('/stats/factures/globales', getFacturesStatsGlobales);

/**
 * @route GET /api/documents/stats/factures-fournisseur/globales
 * @desc Calculer les statistiques globales sur toutes les factures fournisseur (total HT, total TTC, factures payées/à payer)
 * @access Public
 * 
 * Note: Seules les factures fournisseur avec les statuts "Payé", "Non payé" et "Partiellement payé" sont incluses dans le calcul.
 * Les autres statuts sont exclus.
 * 
 * La section "factures_a_payer" inclut :
 * - Le total TTC des factures non payées
 * - Le montant restant (net_payer - montant_paye) des factures partiellement payées
 * 
 * Exemple: GET /api/documents/stats/factures-fournisseur/globales
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "message": "Statistiques globales des factures fournisseur",
 *   "data": {
 *     "total_ht": 50000.00,
 *     "total_ttc": 59500.00,
 *     "factures_payees": {
 *       "nombre": 25,
 *       "total_ttc": 30000.00
 *     },
 *     "factures_a_payer": {
 *       "nombre": 20,
 *       "total_ttc": 29500.00,
 *       "detail": {
 *         "factures_non_payees": {
 *           "nombre": 15,
 *           "total_ttc": 25000.00
 *         },
 *         "montant_restant_factures_partiellement_payees": {
 *           "nombre": 5,
 *           "montant_restant": 4500.00
 *         }
 *       }
 *     },
 *     "factures_partiellement_payees": {
 *       "nombre": 5,
 *       "total_ttc": 5000.00,
 *       "montant_restant": 4500.00
 *     },
 *     "total_factures": 45
 *   }
 * }
 */
router.get('/stats/factures-fournisseur/globales', getFacturesFournisseurStatsGlobales);

/**
 * @route POST /api/documents/:id/send-email
 * @desc Envoyer un document par email
 * @access Public
 * 
 * Body:
 * {
 *   "to": "destinataire@example.com" ou ["dest1@example.com", "dest2@example.com"],
 *   "user_id": 4 (obligatoire - ID de l'utilisateur dans erp_user.users pour récupérer l'email de l'expéditeur),
 *   "cc": "cc@example.com" (optionnel),
 *   "bcc": "bcc@example.com" (optionnel),
 *   "subject": "Sujet personnalisé" (optionnel),
 *   "message": "Message personnalisé à ajouter dans l'email" (optionnel),
 *   "from": "expediteur@example.com" (optionnel - surcharge l'email récupéré depuis user_id)
 * }
 * 
 * Exemple: POST /api/documents/221/send-email
 * {
 *   "to": "client@example.com",
 *   "cc": "manager@example.com",
 *   "subject": "Votre document DOC-26-3413",
 *   "message": "Veuillez trouver ci-joint votre document."
 * }
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "message": "Email envoyé avec succès",
 *   "data": {
 *     "document_id": 221,
 *     "document_ref": "DOC-26-3413",
 *     "recipient": "client@example.com",
 *     "messageId": "...",
 *     "accepted": ["client@example.com"],
 *     "rejected": []
 *   }
 * }
 */
router.post('/:id/send-email', sendDocumentByEmail);

/**
 * @route GET /api/documents/:id
 * @desc Récupérer un document par son ID
 * @access Public
 * 
 * Exemple: GET /api/documents/1
 */
router.get('/:id', getDocumentById);

/**
 * @route PUT /api/documents/:id
 * @desc Modifier un document existant
 * @access Public
 * 
 * Body attendu (même format que POST):
 * {
 *   "date": "2024-01-15",
 *   "date_livraison": "2024-01-20",
 *   "note": "Document modifié",
 *   "timbre_fiscal": 1.00,
 *   "user_id": 1,
 *   "type_document_id": 1,
 *   "statut_id": 1,
 *   "lignes_document": [...],
 *   "projets": [...],
 *   "entreprises": [...],
 *   "coordonnees_bancaires": [...]
 * }
 */
router.put('/:id', updateDocument);

/**
 * @route PATCH /api/documents/:id/statut
 * @desc Mettre à jour uniquement le statut d'un document
 * @access Public
 * 
 * Body attendu:
 * {
 *   "statut_id": 2,
 *   "station_id": 1
 * }
 * 
 * Exemple: PATCH /api/documents/1/statut
 * {
 *   "statut_id": 3,
 *   "station_id": 1
 * }
 */
router.patch('/:id/statut', updateDocumentStatut);

/**
 * @route POST /api/documents/:document_id/duplicate
 * @desc Dupliquer un document avec un nouveau type
 * @access Public
 * 
 * Body attendu:
 * {
 *   "type_document_id": 2
 * }
 * 
 * Le document dupliqué aura:
 * - Le nouveau type_document_id spécifié
 * - type_initial = type_document_id du document original
 * - Toutes les données du document original (lignes, projets, entreprises, etc.)
 * 
 * Exemple: POST /api/documents/1/duplicate
 * {
 *   "type_document_id": 3
 * }
 */
router.post('/:document_id/duplicate', duplicateDocument);

/**
 * @route GET /api/documents/statut/:statut_id/:type_document_id
 * @desc Récupérer les documents par statut et type de document avec pagination et filtres
 * @access Public
 * 
 * Query parameters:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - station_id: Filtrer par station
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: GET /api/documents/statut/3/1?page=1&limit=5&station_id=1
 */
router.get('/statut/:statut_id/:type_document_id', getDocumentsByStatut);

/**
 * @route GET /api/documents/station/:station_id/:type_document_id
 * @desc Récupérer les documents par station et type de document avec pagination et filtres
 * @access Public
 * 
 * Query parameters:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - statut_id: Filtrer par statut
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: GET /api/documents/station/1/1?page=1&limit=5&statut_id=3
 */
router.get('/station/:station_id/:type_document_id', getDocumentsByStation);

/**
 * @route GET /api/documents/client/:client_id
 * @desc Récupérer les documents par client_id avec pagination et filtres optionnels
 * @access Public
 * 
 * Query parameters (optionnels):
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - statut_id: Filtrer par statut
 * - station_id: Filtrer par station
 * - type_document_id: Filtrer par type de document
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: GET /api/documents/client/181?page=1&limit=10&statut_id=9&type_document_id=7
 */
router.get('/client/:client_id', getDocumentsByClientId);

/**
 * @route GET /api/documents/fournisseur/:fournisseur_id
 * @desc Liste paginée des documents liés au fournisseur via la table fornisseurs (fournisseur_id)
 * @query page, limit, statut_id, station_id, type_document_id, user_id, date_from, date_to, ref_externe
 * @example GET /api/documents/fournisseur/9?page=1&limit=200
 */
router.get('/fournisseur/:fournisseur_id', getDocumentsByFournisseurId);

/**
 * @route GET /api/documents/client/:client_id/:station_id/:type_document_id
 * @desc Récupérer les documents par client_id, station_id et type_document_id avec pagination et filtres
 * @access Public
 * 
 * Query parameters:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - statut_id: Filtrer par statut
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: GET /api/documents/client/1/1/1?page=1&limit=5&statut_id=3
 */
router.get('/client/:client_id/:station_id/:type_document_id', getDocumentsByClient);


/**
 * @route GET /api/documents/fournisseur/:fournisseur_id/type/:type_document_id/statut/:statut_id
 * @desc Variante URL : filtre statut dans le chemin (optionnel en pratique : préférer query, voir route ci‑dessous).
 */
router.get(
    '/fournisseur/:fournisseur_id/type/:type_document_id/statut/:statut_id',
    getDocumentsByFournisseurTypeAndStatut
);

/**
 * @route GET /api/documents/fournisseur/:fournisseur_id/type/:type_document_id
 * @desc Documents du fournisseur filtrés par type (statut_id optionnel en query). Pagination.
 * @access Public
 *
 * Query parameters:
 * - statut_id (optionnel)
 * - page, limit (défauts 1 et 10)
 * - station_id (optionnel)
 * - user_id, date_from, date_to, ref_externe
 *
 * Exemples:
 * - GET /api/documents/fournisseur/5/type/2?page=1&limit=10
 * - GET /api/documents/fournisseur/5/type/2?statut_id=1&station_id=3
 */
router.get(
    '/fournisseur/:fournisseur_id/type/:type_document_id',
    getDocumentsByFournisseurTypeAndStatut
);

/**
 * @route GET /api/documents/fournisseur/:fournisseur_id/:station_id/:type_document_id
 * @desc Récupérer les documents par fournisseur_id, station_id et type_document_id avec pagination et filtres
 * @access Public
 *
 * Query parameters:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - statut_id: Filtrer par statut
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 *
 * Exemple: GET /api/documents/fournisseur/1/1/1?page=1&limit=5&statut_id=3
 */
router.get('/fournisseur/:fournisseur_id/:station_id/:type_document_id', getDocumentsByFournisseur);

/**
 * @route GET /api/documents/projet/:projet_id/:station_id/:type_document_id
 * @desc Récupérer les documents par projet_id, station_id et type_document_id avec pagination et filtres
 * @access Public
 * 
 * Query parameters:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - statut_id: Filtrer par statut
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * - ref_externe: Rechercher par référence externe (recherche partielle)
 * 
 * Exemple: GET /api/documents/projet/1/1/1?page=1&limit=5&statut_id=3
 */
router.get('/projet/:projet_id/:station_id/:type_document_id', getDocumentsByProjet);

/**
 * @route GET /api/documents/count-by-type
 * @desc Récupérer le nombre de documents par type de document
 * @access Public
 * 
 * Exemple: GET /api/documents/count-by-type
 */
router.get('/count-by-type', getDocumentsCountByType);

/**
 * @route GET /api/documents/count-by-type/filtered
 * @desc Récupérer le nombre de documents par type de document avec filtres
 * @access Public
 * 
 * Query parameters:
 * - station_id: Filtrer par station
 * - statut_id: Filtrer par statut
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * 
 * Exemple: GET /api/documents/count-by-type/filtered?station_id=1&statut_id=3&date_from=2024-01-01
 */
router.get('/count-by-type/filtered', getDocumentsCountByTypeWithFilters);

/**
 * @route GET /api/documents/count-by-statut/:station_id/:type_document_id
 * @desc Récupérer le nombre de documents par statut pour une station et un type de document donnés
 * @access Public
 * 
 * Exemple: GET /api/documents/count-by-statut/1/1
 */
router.get('/count-by-statut/:station_id/:type_document_id', getDocumentsCountByStatutForStationAndType);

/**
 * @route GET /api/documents/count-by-statut/:station_id/:type_document_id/filtered
 * @desc Récupérer le nombre de documents par statut pour une station et un type de document donnés avec filtres supplémentaires
 * @access Public
 * 
 * Query parameters:
 * - user_id: Filtrer par utilisateur
 * - date_from: Filtrer par date de début (YYYY-MM-DD)
 * - date_to: Filtrer par date de fin (YYYY-MM-DD)
 * 
 * Exemple: GET /api/documents/count-by-statut/1/1/filtered?user_id=1&date_from=2024-01-01
 */
router.get('/count-by-statut/:station_id/:type_document_id/filtered', getDocumentsCountByStatutForStationAndTypeWithFilters);

/**
 * @route DELETE /api/documents/:id
 * @desc Supprimer un document (à implémenter plus tard)
 * @access Public
 */
router.delete('/:id', (req, res) => {
    res.json({
        message: `Route DELETE /documents/${req.params.id} - À implémenter`,
        document_id: req.params.id
    });
});

/**
 * @route GET /api/documents/reference-model/all
 * @desc Récupérer tous les modèles de référence disponibles
 * @access Public
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "message": "Tous les modèles de référence récupérés avec succès",
 *   "data": [
 *     {
 *       "id": 1,
 *       "model_type": 1,
 *       "current_counter": 5,
 *       "prefix": "FAC",
 *       "description": "Modèle 1: FAC-00000X",
 *       "created_at": "2026-02-11T10:00:00.000Z",
 *       "updated_at": "2026-02-11T10:00:00.000Z"
 *     },
 *     ...
 *   ]
 * }
 */
router.get('/reference-model/all', getAllReferenceModels);

/**
 * @route GET /api/documents/reference-model/config
 * @desc Récupérer la configuration actuelle du modèle de référence (modèle par défaut)
 * @access Public
 * 
 * Réponse:
 * {
 *   "success": true,
 *   "message": "Configuration du modèle de référence récupérée avec succès",
 *   "data": {
 *     "id": 1,
 *     "model_type": 1,
 *     "current_counter": 5,
 *     "prefix": "FAC",
 *     "description": "Modèle 1: FAC-00000X",
 *     "created_at": "2026-02-11T10:00:00.000Z",
 *     "updated_at": "2026-02-11T10:00:00.000Z"
 *   }
 * }
 */
router.get('/reference-model/config', getReferenceModelConfig);

/**
 * @route GET /api/documents/reference-model/:id
 * @desc Récupérer une ligne reference_model_config par clé primaire (id)
 * @access Public
 */
router.get('/reference-model/:id', getReferenceModelConfigById);

/**
 * @route PUT /api/documents/reference-model/config
 * @desc Mettre à jour la configuration du modèle de référence
 * @access Public
 * 
 * Body:
 * {
 *   "model_type": 1,  // 1-5 (obligatoire)
 *   "prefix": "FAC"   // optionnel, par défaut "FAC"
 * }
 * 
 * Modèles disponibles:
 * - Modèle 1 → FAC-00000X
 * - Modèle 2 → FAC-2026-00000X
 * - Modèle 3 → 2026-00000X
 * - Modèle 4 → 202600000X
 * - Modèle 5 → 00000X
 */
router.put('/reference-model/config', updateReferenceModelConfig);

/**
 * @route POST /api/documents/reference-model/reset-counter
 * @desc Réinitialiser le compteur de référence
 * @access Public
 * 
 * Body:
 * {
 *   "counter": 0  // optionnel, par défaut 0
 * }
 */
router.post('/reference-model/reset-counter', resetReferenceCounter);

module.exports = router;
