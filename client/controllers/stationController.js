const { Station, User } = require('../models');

// 🔍 Vérifier l'existence d'une station par station_id et client_id
exports.verifyStation = async(req, res) => {
    try {
        const { station_id, client_id } = req.query;

        // 🧪 Validation des paramètres
        if (!station_id || !client_id) {
            return res.json({
                success: false,
                message: 'station_id et client_id sont obligatoires'
            });
        }

        // 🔍 Vérifier si la station existe
        const station = await Station.findOne({
            where: {
                id: station_id,
                id_user: client_id
            },
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'first_name', 'last_name', 'email', 'is_active']
            }]
        });

        if (!station) {
            return res.json({
                success: false,
                message: 'Station introuvable ou non autorisée',
                exists: false
            });
        }

        // ✅ Station trouvée
        res.json({
            success: true,
            message: 'Station trouvée',
            exists: true,
            station: {
                id: station.id,
                label: station.label,
                nb_employer: station.nb_employer,
                logo: station.logo,
                user: station.user
            }
        });

    } catch (error) {
        console.error('Erreur lors de la vérification de la station :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message,
            exists: false
        });
    }
};

// 📋 Récupérer toutes les stations d'un client
exports.getStationsByClient = async(req, res) => {
    try {
        const { client_id } = req.params;

        if (!client_id) {
            return res.json({
                success: false,
                message: 'client_id est obligatoire'
            });
        }

        const stations = await Station.findAll({
            where: { id_user: client_id },
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'first_name', 'last_name', 'email', 'is_active']
            }],
            order: [
                ['id', 'ASC']
            ]
        });

        res.json({
            success: true,
            stations,
            count: stations.length
        });

    } catch (error) {
        console.error('Erreur lors de la récupération des stations :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// 📋 Récupérer une station par ID
exports.getStationById = async(req, res) => {
    try {
        const { id } = req.params;

        const station = await Station.findByPk(id, {
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'first_name', 'last_name', 'email', 'is_active']
            }]
        });

        if (!station) {
            return res.json({
                success: false,
                message: 'Station introuvable'
            });
        }

        res.json({
            success: true,
            station
        });

    } catch (error) {
        console.error('Erreur lors de la récupération de la station :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};