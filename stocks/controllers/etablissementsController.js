const { Etablissement, Entrepot, sequelize } = require('../models');

function toNull(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

function validateEtablissement(payload) {
    const errors = [];
    const { libelle, station_id, user_id } = payload;

    if (!libelle || typeof libelle !== 'string' || libelle.trim().length === 0 || libelle.length > 255) {
        errors.push('libelle invalide (requis, 1-255 caractères)');
    }

    if (!station_id || !Number.isInteger(Number(station_id)) || Number(station_id) <= 0) {
        errors.push('station_id invalide (entier positif requis)');
    }

    if (!user_id || !Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
        errors.push('user_id invalide (entier positif requis)');
    }

    return errors;
}

function parseRequiredScopeQuery(query) {
    const { user_id, station_id } = query;

    if (user_id === undefined || user_id === null || String(user_id).trim() === '') {
        return { error: 'user_id est obligatoire en paramètre de requête' };
    }
    if (station_id === undefined || station_id === null || String(station_id).trim() === '') {
        return { error: 'station_id est obligatoire en paramètre de requête' };
    }
    if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
        return { error: 'user_id invalide (entier positif requis)' };
    }
    if (!Number.isInteger(Number(station_id)) || Number(station_id) <= 0) {
        return { error: 'station_id invalide (entier positif requis)' };
    }

    return {
        where: {
            user_id: Number(user_id),
            station_id: Number(station_id)
        },
        user_id: Number(user_id),
        station_id: Number(station_id)
    };
}

const includeEntrepots = {
    model: Entrepot,
    as: 'entrepots',
    required: false,
    separate: true,
    order: [['nom', 'ASC']]
};

// POST /api/etablissements
exports.createEtablissement = async (req, res) => {
    try {
        const { libelle, station_id, user_id } = req.body;
        const errors = validateEtablissement({ libelle, station_id, user_id });
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation échouée', errors });
        }

        const etablissement = await Etablissement.create({
            libelle: libelle.trim(),
            station_id: Number(station_id),
            user_id: Number(user_id)
        });

        return res.status(201).json({
            success: true,
            message: 'Établissement créé avec succès',
            data: etablissement
        });
    } catch (error) {
        console.error('Erreur création établissement:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/etablissements — requiert ?user_id=&station_id=
exports.getAllEtablissements = async (req, res) => {
    try {
        const scope = parseRequiredScopeQuery(req.query);
        if (scope.error) {
            return res.status(400).json({ success: false, message: scope.error });
        }

        const withEntrepots = req.query.include_entrepots === '1' || req.query.include_entrepots === 'true';
        const include = withEntrepots ? [includeEntrepots] : [];

        const rows = await Etablissement.findAll({
            where: scope.where,
            include,
            order: [['libelle', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            data: rows,
            count: rows.length,
            station_id: scope.station_id,
            user_id: scope.user_id
        });
    } catch (error) {
        console.error('Erreur liste établissements:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/etablissements/:id — requiert ?user_id=&station_id=
exports.getEtablissementById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: 'id invalide (entier positif requis)' });
        }

        const scope = parseRequiredScopeQuery(req.query);
        if (scope.error) {
            return res.status(400).json({ success: false, message: scope.error });
        }

        const row = await Etablissement.findOne({
            where: { id, ...scope.where },
            include: [includeEntrepots]
        });

        if (!row) {
            return res.status(404).json({ success: false, message: 'Établissement introuvable' });
        }

        return res.status(200).json({
            success: true,
            data: row,
            station_id: scope.station_id,
            user_id: scope.user_id
        });
    } catch (error) {
        console.error('Erreur get établissement:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/etablissements/:id/entrepots — requiert ?user_id=&station_id=
exports.getEntrepotsByEtablissement = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: 'id invalide (entier positif requis)' });
        }

        const scope = parseRequiredScopeQuery(req.query);
        if (scope.error) {
            return res.status(400).json({ success: false, message: scope.error });
        }

        const etablissement = await Etablissement.findOne({
            where: { id, ...scope.where }
        });
        if (!etablissement) {
            return res.status(404).json({ success: false, message: 'Établissement introuvable' });
        }

        const entrepots = await Entrepot.findAll({
            where: {
                etablissement_id: id,
                station_id: scope.station_id,
                user_id: scope.user_id
            },
            order: [['nom', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            data: {
                etablissement_id: id,
                libelle: etablissement.libelle,
                station_id: scope.station_id,
                user_id: scope.user_id,
                entrepots
            },
            count: entrepots.length
        });
    } catch (error) {
        console.error('Erreur entrepôts par établissement:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// PUT /api/etablissements/:id
exports.updateEtablissement = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { user_id, station_id } = req.query;
        const { libelle } = req.body;

        if (!user_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'user_id et station_id sont obligatoires en paramètres de requête'
            });
        }

        const errors = validateEtablissement({
            libelle: libelle || '',
            station_id: Number(station_id),
            user_id: Number(user_id)
        });
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation échouée', errors });
        }

        const row = await Etablissement.findOne({
            where: {
                id,
                user_id: Number(user_id),
                station_id: Number(station_id)
            }
        });
        if (!row) {
            return res.status(404).json({ success: false, message: 'Établissement introuvable' });
        }

        await row.update({ libelle: libelle.trim() });
        const updated = await Etablissement.findByPk(id, { include: [includeEntrepots] });

        return res.status(200).json({
            success: true,
            message: 'Établissement mis à jour avec succès',
            data: updated
        });
    } catch (error) {
        console.error('Erreur mise à jour établissement:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// DELETE /api/etablissements/:id
exports.deleteEtablissement = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const id = Number(req.params.id);
        const { user_id, station_id } = req.query;

        if (!user_id || !station_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'user_id et station_id sont obligatoires en paramètres de requête'
            });
        }

        if (!Number.isInteger(id) || id <= 0) {
            await transaction.rollback();
            return res.status(400).json({ success: false, message: 'id invalide (entier positif requis)' });
        }

        const row = await Etablissement.findOne({
            where: {
                id,
                user_id: Number(user_id),
                station_id: Number(station_id)
            },
            transaction
        });
        if (!row) {
            await transaction.rollback();
            return res.status(404).json({ success: false, message: 'Établissement introuvable' });
        }

        await Entrepot.update(
            { etablissement_id: null },
            { where: { etablissement_id: id }, transaction }
        );
        await row.destroy({ transaction });
        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Établissement supprimé avec succès (entrepôts liés dissociés)'
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur suppression établissement:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};
