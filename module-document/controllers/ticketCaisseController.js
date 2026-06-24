const {
    sequelize,
    TicketCaisse,
    TicketCaisseDocumentCommercial,
    TicketCaisseLigne,
    TicketCaisseModePaiement
} = require('../models');

const INCLUDE_NESTED = [
    {
        model: TicketCaisseDocumentCommercial,
        as: 'document_commercial',
        required: false
    },
    {
        model: TicketCaisseLigne,
        as: 'lignes',
        required: false
    },
    {
        model: TicketCaisseModePaiement,
        as: 'modes_paiement',
        required: false
    }
];

function formatTicketResponse(ticket) {
    const j = ticket.toJSON ? ticket.toJSON() : ticket;
    return {
        id: j.id,
        date: j.date,
        entrepot_id: j.entrepot_id,
        caisse_id: j.caisse_id,
        station_id: j.station_id,
        user_id: j.user_id,
        client_id: j.client_id,
        client_email: j.client_email,
        client_phone: j.client_phone,
        type: j.type,
        origine: j.origine,
        reglement: j.reglement,
        statut: j.statut,
        subtotal: parseFloat(j.subtotal) || 0,
        tva: parseFloat(j.tva) || 0,
        taxe: parseFloat(j.taxe) || 0,
        total: parseFloat(j.total) || 0,
        remise: parseFloat(j.remise) || 0,
        document_commercial: (j.document_commercial || []).map((row) => ({
            commercial_id: row.commercial_id,
            user_name_commercial: row.user_name_commercial
        })),
        lignes: (j.lignes || []).map((row) => ({
            libelle: row.libelle,
            prix: parseFloat(row.prix) || 0,
            qnt: parseFloat(row.qnt) || 0,
            remise: parseFloat(row.remise) || 0,
            code_barre: row.code_barre,
            couleur: row.couleur,
            taille: row.taille,
            product_id: row.product_id
        })),
        modes_paiement: (j.modes_paiement || []).map((row) => ({
            type_mode_paiment_id: row.type_mode_paiment_id,
            montant: parseFloat(row.montant) || 0
        }))
    };
}

function extractTicketFields(body) {
    return {
        date: body.date || new Date(),
        entrepot_id: body.entrepot_id,
        caisse_id: body.caisse_id,
        station_id: body.station_id,
        user_id: body.user_id,
        client_id: body.client_id ?? null,
        client_email: body.client_email ?? null,
        client_phone: body.client_phone ?? null,
        type: body.type ?? 'ticket_vente',
        origine: body.origine ?? null,
        reglement: body.reglement ?? null,
        statut: body.statut ?? null,
        subtotal: body.subtotal ?? 0,
        tva: body.tva ?? 0,
        taxe: body.taxe ?? 0,
        total: body.total ?? 0,
        remise: body.remise ?? 0
    };
}

async function createNestedRows(ticketId, body, transaction) {
    const documentCommercial = Array.isArray(body.document_commercial) ? body.document_commercial : [];
    const lignes = Array.isArray(body.lignes) ? body.lignes : [];
    const modesPaiement = Array.isArray(body.modes_paiement) ? body.modes_paiement : [];

    for (const row of documentCommercial) {
        if (!row || row.commercial_id == null) continue;
        await TicketCaisseDocumentCommercial.create(
            {
                ticket_caisse_id: ticketId,
                commercial_id: row.commercial_id,
                user_name_commercial: row.user_name_commercial ?? null
            },
            { transaction }
        );
    }

    for (const row of lignes) {
        if (!row || !row.libelle) continue;
        await TicketCaisseLigne.create(
            {
                ticket_caisse_id: ticketId,
                libelle: row.libelle,
                prix: row.prix ?? 0,
                qnt: row.qnt ?? 1,
                remise: row.remise ?? 0,
                code_barre: row.code_barre ?? null,
                couleur: row.couleur ?? null,
                taille: row.taille ?? null,
                product_id: row.product_id ?? null
            },
            { transaction }
        );
    }

    for (const row of modesPaiement) {
        if (!row || row.type_mode_paiment_id == null) continue;
        await TicketCaisseModePaiement.create(
            {
                ticket_caisse_id: ticketId,
                type_mode_paiment_id: row.type_mode_paiment_id,
                montant: row.montant ?? 0
            },
            { transaction }
        );
    }
}

async function replaceNestedRows(ticketId, body, transaction) {
    await TicketCaisseDocumentCommercial.destroy({ where: { ticket_caisse_id: ticketId }, transaction });
    await TicketCaisseLigne.destroy({ where: { ticket_caisse_id: ticketId }, transaction });
    await TicketCaisseModePaiement.destroy({ where: { ticket_caisse_id: ticketId }, transaction });
    await createNestedRows(ticketId, body, transaction);
}

async function loadTicketById(id, transaction) {
    return TicketCaisse.findByPk(id, {
        include: INCLUDE_NESTED,
        transaction
    });
}

const createTicketCaisse = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const fields = extractTicketFields(req.body);

        if (!fields.entrepot_id || !fields.caisse_id || !fields.station_id || !fields.user_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs entrepot_id, caisse_id, station_id et user_id sont obligatoires'
            });
        }

        const ticket = await TicketCaisse.create(fields, { transaction });
        await createNestedRows(ticket.id, req.body, transaction);

        const full = await loadTicketById(ticket.id, transaction);
        await transaction.commit();

        res.status(201).json({
            success: true,
            message: 'Ticket caisse créé avec succès',
            data: formatTicketResponse(full)
        });
    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur création ticket caisse:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création du ticket caisse',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

const getTicketCaisses = async (req, res) => {
    try {
        const { station_id, user_id, caisse_id, entrepot_id, client_id, statut, type, limit, offset } = req.query;
        const where = {};

        if (station_id) where.station_id = station_id;
        if (user_id) where.user_id = user_id;
        if (caisse_id) where.caisse_id = caisse_id;
        if (entrepot_id) where.entrepot_id = entrepot_id;
        if (client_id) where.client_id = client_id;
        if (statut) where.statut = statut;
        if (type) where.type = type;

        const parsedLimit = Math.min(parseInt(limit, 10) || 50, 200);
        const parsedOffset = parseInt(offset, 10) || 0;

        const { count, rows } = await TicketCaisse.findAndCountAll({
            where,
            include: INCLUDE_NESTED,
            order: [['date', 'DESC'], ['id', 'DESC']],
            limit: parsedLimit,
            offset: parsedOffset,
            distinct: true
        });

        res.status(200).json({
            success: true,
            message: 'Tickets caisse récupérés avec succès',
            data: {
                tickets: rows.map(formatTicketResponse),
                count,
                limit: parsedLimit,
                offset: parsedOffset
            }
        });
    } catch (error) {
        console.error('❌ Erreur liste tickets caisse:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des tickets caisse',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

const getTicketCaisseById = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id || Number.isNaN(parseInt(id, 10))) {
            return res.status(400).json({ success: false, message: 'ID invalide' });
        }

        const ticket = await TicketCaisse.findByPk(id, { include: INCLUDE_NESTED });
        if (!ticket) {
            return res.status(404).json({ success: false, message: 'Ticket caisse non trouvé' });
        }

        res.status(200).json({
            success: true,
            message: 'Ticket caisse récupéré avec succès',
            data: formatTicketResponse(ticket)
        });
    } catch (error) {
        console.error('❌ Erreur récupération ticket caisse:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du ticket caisse',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

const updateTicketCaisse = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const id = req.params.id;
        if (!id || Number.isNaN(parseInt(id, 10))) {
            await transaction.rollback();
            return res.status(400).json({ success: false, message: 'ID invalide' });
        }

        const ticket = await TicketCaisse.findByPk(id, { transaction });
        if (!ticket) {
            await transaction.rollback();
            return res.status(404).json({ success: false, message: 'Ticket caisse non trouvé' });
        }

        const fields = extractTicketFields({ ...ticket.toJSON(), ...req.body });
        if (!fields.entrepot_id || !fields.caisse_id || !fields.station_id || !fields.user_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs entrepot_id, caisse_id, station_id et user_id sont obligatoires'
            });
        }

        await ticket.update(fields, { transaction });

        if (
            req.body.document_commercial !== undefined ||
            req.body.lignes !== undefined ||
            req.body.modes_paiement !== undefined
        ) {
            await replaceNestedRows(ticket.id, req.body, transaction);
        }

        const full = await loadTicketById(ticket.id, transaction);
        await transaction.commit();

        res.status(200).json({
            success: true,
            message: 'Ticket caisse mis à jour avec succès',
            data: formatTicketResponse(full)
        });
    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur mise à jour ticket caisse:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du ticket caisse',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

const deleteTicketCaisse = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const id = req.params.id;
        if (!id || Number.isNaN(parseInt(id, 10))) {
            await transaction.rollback();
            return res.status(400).json({ success: false, message: 'ID invalide' });
        }

        const ticket = await TicketCaisse.findByPk(id, { transaction });
        if (!ticket) {
            await transaction.rollback();
            return res.status(404).json({ success: false, message: 'Ticket caisse non trouvé' });
        }

        await ticket.destroy({ transaction });
        await transaction.commit();

        res.status(200).json({
            success: true,
            message: 'Ticket caisse supprimé avec succès'
        });
    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur suppression ticket caisse:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression du ticket caisse',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    createTicketCaisse,
    getTicketCaisses,
    getTicketCaisseById,
    updateTicketCaisse,
    deleteTicketCaisse
};
