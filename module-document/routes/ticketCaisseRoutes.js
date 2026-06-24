const express = require('express');
const router = express.Router();
const {
    createTicketCaisse,
    getTicketCaisses,
    getTicketCaisseById,
    updateTicketCaisse,
    deleteTicketCaisse
} = require('../controllers/ticketCaisseController');

/**
 * @route POST /api/ticket-caisse
 * @desc Créer un ticket de caisse (document_commercial, lignes, modes_paiement)
 */
router.post('/', createTicketCaisse);

/**
 * @route GET /api/ticket-caisse
 * @desc Lister les tickets (filtres: station_id, user_id, caisse_id, entrepot_id, client_id, statut, type)
 */
router.get('/', getTicketCaisses);

/**
 * @route GET /api/ticket-caisse/:id
 * @desc Récupérer un ticket par ID
 */
router.get('/:id', getTicketCaisseById);

/**
 * @route PUT /api/ticket-caisse/:id
 * @desc Mettre à jour un ticket de caisse
 */
router.put('/:id', updateTicketCaisse);

/**
 * @route DELETE /api/ticket-caisse/:id
 * @desc Supprimer un ticket de caisse
 */
router.delete('/:id', deleteTicketCaisse);

module.exports = router;
