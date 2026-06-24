const { ParametreDocument, VenteAchat, sequelize } = require('../models');

const PARENT_FIELDS = [
    'modele',
    'langue',
    'active_bon_liv',
    'image_cachet',
    'modele_reference',
    'document_category',
    'prix_achat_produit',
    'base_calcul_prix_achat'
];

const BOOLEAN_PARENT_FIELDS = ['active_bon_liv', 'prix_achat_produit', 'base_calcul_prix_achat'];

/** Attributs exposés sur parametre_document (GET / include nested). */
const PARAMETRE_DOCUMENT_ATTRIBUTES = [
    'id',
    'station_id',
    'modele',
    'langue',
    'active_bon_liv',
    'image_cachet',
    'modele_reference',
    'document_category',
    'prix_achat_produit',
    'base_calcul_prix_achat',
    'created_at',
    'updated_at'
];

function toBoolean(value) {
    if (value === true || value === false) return value;
    if (value === 1 || value === '1' || value === 'true') return true;
    if (value === 0 || value === '0' || value === 'false') return false;
    return Boolean(value);
}

const VENTE_ACHAT_FIELDS = [
    'type_document_id',
    'aff_montant_totaux',
    'aff_inf_contact',
    'aff_inf',
    'aff_courte_desp',
    'aff_num_bn_liv',
    'note',
    'label',
    'couleur',
    'date_paiement',
    'nb_date',
    'insr_orig_artcl',
    'insr_qr_cd'
];

function pickParent(body) {
    const out = {};
    for (const key of PARENT_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(body, key)) {
            out[key] = body[key];
        }
    }
    for (const key of BOOLEAN_PARENT_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(out, key)) {
            out[key] = toBoolean(out[key]);
        }
    }
    return out;
}

function pickVenteAchatLine(item) {
    const out = {};
    for (const key of VENTE_ACHAT_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(item, key)) {
            out[key] = item[key];
        }
    }
    return out;
}

const includeVenteAchat = {
    model: VenteAchat,
    as: 'vente_achat',
    required: false
};

const includeParametreDocument = {
    model: ParametreDocument,
    as: 'parametre_document',
    required: false,
    attributes: PARAMETRE_DOCUMENT_ATTRIBUTES
};

/**
 * GET /api/settings/parametre-document/:station_id/vente-achat/:type_document_id
 * Retourne une ligne vente_achat pour la station et le type de document.
 */
exports.getVenteAchatByTypeDocumentId = async (req, res) => {
    const station_id = parseInt(req.params.station_id, 10);
    const type_document_id = parseInt(req.params.type_document_id, 10);
    if (!station_id || Number.isNaN(station_id)) {
        return res.status(400).json({ success: false, message: 'station_id invalide' });
    }
    if (!type_document_id || Number.isNaN(type_document_id)) {
        return res.status(400).json({ success: false, message: 'type_document_id invalide' });
    }
    try {
        const line = await VenteAchat.findOne({
            where: { station_id, type_document_id },
            include: [includeParametreDocument]
        });
        if (!line) {
            return res.status(404).json({
                success: false,
                message:
                    'Aucune ligne vente_achat pour cette station et ce type_document_id'
            });
        }
        return res.json({ success: true, data: line });
    } catch (error) {
        console.error('Erreur get vente_achat par type_document_id:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * GET /api/settings/parametre-document/:station_id
 * Retourne parametre_document + tableau vente_achat (par type_document_id).
 */
exports.getByStationId = async (req, res) => {
    const station_id = parseInt(req.params.station_id, 10);
    if (!station_id || Number.isNaN(station_id)) {
        return res.status(400).json({ success: false, message: 'station_id invalide' });
    }
    try {
        const row = await ParametreDocument.findOne({
            where: { station_id },
            attributes: PARAMETRE_DOCUMENT_ATTRIBUTES,
            include: [includeVenteAchat]
        });
        if (!row) {
            return res.status(404).json({
                success: false,
                message: 'Aucun paramètre document pour cette station'
            });
        }
        if (row.vente_achat && row.vente_achat.length) {
            row.vente_achat.sort((a, b) => a.type_document_id - b.type_document_id);
        }
        return res.json({ success: true, data: row });
    } catch (error) {
        console.error('Erreur get parametre_document:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * POST /api/settings/parametre-document/:station_id
 * Body : champs parent + optionnellement vente_achat: [ { type_document_id, ... } ]
 */
exports.create = async (req, res) => {
    const station_id = parseInt(req.params.station_id, 10);
    if (!station_id || Number.isNaN(station_id)) {
        return res.status(400).json({ success: false, message: 'station_id invalide' });
    }
    const venteAchatInput = Array.isArray(req.body.vente_achat) ? req.body.vente_achat : [];

    try {
        const existing = await ParametreDocument.findOne({ where: { station_id } });
        if (existing) {
            return res.status(409).json({
                success: false,
                message:
                    'Les paramètres document existent déjà pour cette station. Utilisez PUT pour les mettre à jour.'
            });
        }

        for (const line of venteAchatInput) {
            const tid = line.type_document_id;
            if (tid === undefined || tid === null || Number.isNaN(parseInt(tid, 10))) {
                return res.status(400).json({
                    success: false,
                    message: 'Chaque ligne de vente_achat doit avoir un type_document_id valide'
                });
            }
        }

        const parentPayload = pickParent(req.body);
        const t = await sequelize.transaction();

        try {
            const row = await ParametreDocument.create(
                { station_id, ...parentPayload },
                { transaction: t }
            );

            for (const line of venteAchatInput) {
                const attrs = pickVenteAchatLine(line);
                await VenteAchat.create(
                    {
                        parametre_document_id: row.id,
                        station_id,
                        type_document_id: parseInt(line.type_document_id, 10),
                        ...attrs
                    },
                    { transaction: t }
                );
            }

            await t.commit();

            const full = await ParametreDocument.findByPk(row.id, {
                attributes: PARAMETRE_DOCUMENT_ATTRIBUTES,
                include: [includeVenteAchat]
            });
            if (full && full.vente_achat && full.vente_achat.length) {
                full.vente_achat.sort((a, b) => a.type_document_id - b.type_document_id);
            }
            return res.status(201).json({
                success: true,
                message: 'Paramètres document créés',
                data: full
            });
        } catch (e) {
            await t.rollback();
            throw e;
        }
    } catch (error) {
        console.error('Erreur create parametre_document:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

async function upsertVenteAchatLines(parametreDocumentId, station_id, lines, transaction) {
    for (const line of lines) {
        const tid = line.type_document_id !== undefined ? line.type_document_id : null;
        const attrs = pickVenteAchatLine(line);

        if (line.id != null) {
            const id = parseInt(line.id, 10);
            if (Number.isNaN(id)) {
                throw new Error('vente_achat[].id invalide');
            }
            const existing = await VenteAchat.findOne({
                where: {
                    id,
                    parametre_document_id: parametreDocumentId,
                    station_id
                },
                transaction
            });
            if (!existing) {
                throw new Error(`Ligne vente_achat id=${id} introuvable pour cette station`);
            }
            if (tid !== null && parseInt(existing.type_document_id, 10) !== parseInt(tid, 10)) {
                const clash = await VenteAchat.findOne({
                    where: {
                        parametre_document_id: parametreDocumentId,
                        type_document_id: tid,
                        station_id
                    },
                    transaction
                });
                if (clash && clash.id !== id) {
                    throw new Error(
                        `type_document_id ${tid} existe déjà pour un autre enregistrement`
                    );
                }
                attrs.type_document_id = parseInt(tid, 10);
            }
            await existing.update(attrs, { transaction });
            continue;
        }

        if (tid === undefined || tid === null || Number.isNaN(parseInt(tid, 10))) {
            throw new Error('vente_achat sans id doit fournir type_document_id');
        }
        const type_document_id = parseInt(tid, 10);
        const [va, created] = await VenteAchat.findOrCreate({
            where: {
                parametre_document_id: parametreDocumentId,
                type_document_id
            },
            defaults: {
                station_id,
                parametre_document_id: parametreDocumentId,
                type_document_id,
                ...attrs
            },
            transaction
        });
        if (!created) {
            await va.update(attrs, { transaction });
        }
    }
}

/**
 * PUT /api/settings/parametre-document/:station_id
 * Met à jour le parent et/ou plusieurs lignes vente_achat pour la station.
 * Body : champs parent optionnels + vente_achat: [ { id?, type_document_id, ... } ]
 */
exports.update = async (req, res) => {
    const station_id = parseInt(req.params.station_id, 10);
    if (!station_id || Number.isNaN(station_id)) {
        return res.status(400).json({ success: false, message: 'station_id invalide' });
    }

    const parentPayload = pickParent(req.body);
    const venteAchatInput = Array.isArray(req.body.vente_achat) ? req.body.vente_achat : null;

    if (Object.keys(parentPayload).length === 0 && (venteAchatInput === null || venteAchatInput.length === 0)) {
        return res.status(400).json({
            success: false,
            message: 'Fournissez au moins un champ parent ou un tableau vente_achat non vide'
        });
    }

    try {
        const row = await ParametreDocument.findOne({ where: { station_id } });
        if (!row) {
            return res.status(404).json({
                success: false,
                message: 'Aucun paramètre document pour cette station. Utilisez POST pour créer.'
            });
        }

        const t = await sequelize.transaction();
        try {
            if (Object.keys(parentPayload).length > 0) {
                await row.update(parentPayload, { transaction: t });
            }
            if (venteAchatInput && venteAchatInput.length > 0) {
                await upsertVenteAchatLines(row.id, station_id, venteAchatInput, t);
            }
            await t.commit();
        } catch (e) {
            await t.rollback();
            if (
                e.message &&
                /vente_achat|introuvable|invalide|existe déjà|doit fournir/i.test(e.message)
            ) {
                return res.status(400).json({ success: false, message: e.message });
            }
            if (e.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({
                    success: false,
                    message: 'Doublon type_document_id pour ce paramètre document'
                });
            }
            throw e;
        }

        const full = await ParametreDocument.findByPk(row.id, {
            attributes: PARAMETRE_DOCUMENT_ATTRIBUTES,
            include: [includeVenteAchat]
        });
        if (full && full.vente_achat && full.vente_achat.length) {
            full.vente_achat.sort((a, b) => a.type_document_id - b.type_document_id);
        }
        return res.json({ success: true, message: 'Paramètres document mis à jour', data: full });
    } catch (error) {
        console.error('Erreur update parametre_document:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
