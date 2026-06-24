const { SoldeTresorerie, HistoriqueSolde } = require('../models');

/**
 * Créer un nouveau solde de trésorerie pour une station (un couple station + type_solde unique).
 */
const createSolde = async (req, res) => {
    try {
        const {
            station_id,
            user_id,
            type_solde,
            montant_total,
            montant_espece,
            montant_cheques,
            montant_traites,
            montant_retenue,
            dernier_mouvement_id
        } = req.body;

        if (station_id == null || user_id == null || type_solde === undefined || type_solde === null) {
            return res.status(400).json({
                success: false,
                message: 'Les champs station_id, user_id et type_solde sont obligatoires'
            });
        }

        const typeSoldeNorm =
            typeof type_solde === 'string' ? type_solde.trim() : String(type_solde).trim();

        if (!typeSoldeNorm || typeSoldeNorm.length > 50) {
            return res.status(400).json({
                success: false,
                message: 'type_solde doit être une chaîne non vide de 1 à 50 caractères'
            });
        }

        const existing = await SoldeTresorerie.findOne({
            where: {
                station_id: parseInt(station_id, 10),
                type_solde: typeSoldeNorm
            }
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'Un solde existe déjà pour cette station et ce type de solde',
                data: { id: existing.id }
            });
        }

        const toNum = (v, def = 0) => {
            if (v === undefined || v === null) return def;
            const n = parseFloat(v);
            return Number.isNaN(n) ? def : n;
        };

        const solde = await SoldeTresorerie.create({
            station_id: parseInt(station_id, 10),
            user_id: parseInt(user_id, 10),
            type_solde: typeSoldeNorm,
            montant_total: toNum(montant_total, 0),
            montant_espece: toNum(montant_espece, 0),
            montant_cheques: toNum(montant_cheques, 0),
            montant_traites: toNum(montant_traites, 0),
            montant_retenue: toNum(montant_retenue, 0),
            dernier_mouvement_id: dernier_mouvement_id != null ? parseInt(dernier_mouvement_id, 10) : null,
            date_derniere_maj: new Date()
        });

        return res.status(201).json({
            success: true,
            message: 'Solde de trésorerie créé avec succès',
            data: { solde }
        });
    } catch (error) {
        console.error('Erreur création solde trésorerie:', error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                message: 'Un solde existe déjà pour cette station et ce type de solde'
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la création du solde de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les soldes de trésorerie
 */
const getSoldes = async (req, res) => {
    try {
        const where = {};
        if (req.query.station_id != null && req.query.station_id !== '') {
            where.station_id = parseInt(req.query.station_id, 10);
        }
        if (req.query.user_id != null && req.query.user_id !== '') {
            where.user_id = parseInt(req.query.user_id, 10);
        }
        if (req.query.type_solde) where.type_solde = req.query.type_solde;

        const soldes = await SoldeTresorerie.findAll({
            where,
            include: [
                { model: HistoriqueSolde, as: 'historique', required: false, limit: 10, order: [['created_at', 'DESC']] }
            ],
            order: [['type_solde', 'ASC']]
        });

        res.json({
            success: true,
            data: { soldes }
        });
    } catch (error) {
        console.error('Erreur récupération soldes:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des soldes',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer un solde par ID
 */
const getSoldeById = async (req, res) => {
    try {
        const { id } = req.params;
        const solde = await SoldeTresorerie.findByPk(id, {
            include: [
                { model: HistoriqueSolde, as: 'historique', required: false, order: [['created_at', 'DESC']] }
            ]
        });

        if (!solde) {
            return res.status(404).json({
                success: false,
                message: 'Solde non trouvé'
            });
        }

        res.json({
            success: true,
            data: { solde }
        });
    } catch (error) {
        console.error('Erreur récupération solde:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du solde',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les soldes par station
 */
const getSoldesByStation = async (req, res) => {
    try {
        const station_id = parseInt(req.params.station_id, 10);
        if (Number.isNaN(station_id)) {
            return res.status(400).json({
                success: false,
                message: 'station_id invalide'
            });
        }

        const soldes = await SoldeTresorerie.findAll({
            where: { station_id },
            include: [
                { model: HistoriqueSolde, as: 'historique', required: false, limit: 10, order: [['created_at', 'DESC']] }
            ],
            order: [['type_solde', 'ASC']]
        });

        res.json({
            success: true,
            data: { soldes }
        });
    } catch (error) {
        console.error('Erreur récupération soldes par station:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des soldes',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les soldes par utilisateur (user_id)
 */
const getSoldesByUser = async (req, res) => {
    try {
        const user_id = parseInt(req.params.user_id, 10);
        if (Number.isNaN(user_id)) {
            return res.status(400).json({
                success: false,
                message: 'user_id invalide'
            });
        }

        const soldes = await SoldeTresorerie.findAll({
            where: { user_id },
            include: [
                { model: HistoriqueSolde, as: 'historique', required: false, limit: 10, order: [['created_at', 'DESC']] }
            ],
            order: [['station_id', 'ASC'], ['type_solde', 'ASC']]
        });

        res.json({
            success: true,
            data: { user_id, soldes }
        });
    } catch (error) {
        console.error('Erreur récupération soldes par utilisateur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des soldes',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les soldes par station et utilisateur
 */
const getSoldesByStationAndUser = async (req, res) => {
    try {
        const station_id = parseInt(req.params.station_id, 10);
        const user_id = parseInt(req.params.user_id, 10);
        if (Number.isNaN(station_id) || Number.isNaN(user_id)) {
            return res.status(400).json({
                success: false,
                message: 'station_id et user_id doivent être des entiers valides'
            });
        }

        const soldes = await SoldeTresorerie.findAll({
            where: { station_id, user_id },
            include: [
                { model: HistoriqueSolde, as: 'historique', required: false, limit: 10, order: [['created_at', 'DESC']] }
            ],
            order: [['type_solde', 'ASC']]
        });

        res.json({
            success: true,
            data: { station_id, user_id, soldes }
        });
    } catch (error) {
        console.error('Erreur récupération soldes par station et utilisateur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des soldes',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    createSolde,
    getSoldes,
    getSoldeById,
    getSoldesByStation,
    getSoldesByUser,
    getSoldesByStationAndUser
};

