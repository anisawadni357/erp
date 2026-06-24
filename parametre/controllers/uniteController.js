const { Unite } = require('../models');

exports.getUniteById = async(req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID de l\'unité est obligatoire'
            });
        }

        const unite = await Unite.findByPk(id);

        if (!unite) {
            return res.json({
                success: false,
                message: 'Unité introuvable'
            });
        }

        res.json({
            success: true,
            unite
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'unité :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// Récupérer les unités par station
exports.getUnitesByStation = async(req, res) => {
    try {
        const { station_id } = req.params;
        if (!station_id) {
            return res.json({ success: false, message: 'station_id est obligatoire' });
        }

        const unites = await Unite.findAll({
            where: { station_id: parseInt(station_id) },
            order: [
                ['created_at', 'DESC']
            ]
        });

        return res.json({
            success: true,
            unites,
            count: unites.length,
            filters: { station_id: parseInt(station_id) }
        });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// Récupérer les unités par utilisateur et station
exports.getUnitesByUserAndStation = async(req, res) => {
    try {
        const { user_id, station_id } = req.params;
        if (!user_id || !station_id) {
            return res.json({ success: false, message: 'user_id et station_id sont obligatoires' });
        }

        const unites = await Unite.findAll({
            where: {
                user_id: parseInt(user_id),
                station_id: parseInt(station_id)
            },
            order: [
                ['created_at', 'DESC']
            ]
        });

        return res.json({
            success: true,
            unites,
            count: unites.length,
            filters: { user_id: parseInt(user_id), station_id: parseInt(station_id) }
        });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

exports.createUnite = async(req, res) => {
    try {
        const { station_id, user_id, libelle } = req.body;
        if (!station_id || !user_id || !libelle || typeof libelle !== 'string' || libelle.trim().length === 0) {
            return res.json({ success: false, message: 'station_id, user_id et libelle sont obligatoires' });
        }

        const exists = await Unite.findOne({ where: { station_id, user_id, libelle: libelle.trim() } });
        if (exists) {
            return res.json({ success: false, message: 'libelle déjà existant' });
        }

        const unite = await Unite.create({ station_id, user_id, libelle: libelle.trim() });
        return res.json({ success: true, message: 'Unité créée avec succès', unite });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

exports.updateUnite = async(req, res) => {
    try {
        const { id } = req.params;
        const { station_id, user_id, libelle } = req.body;

        const unite = await Unite.findByPk(id);
        if (!unite) return res.json({ success: false, message: 'Unité introuvable' });

        if (libelle || station_id || user_id) {
            if (libelle && (typeof libelle !== 'string' || libelle.trim().length === 0)) {
                return res.json({ success: false, message: 'libelle invalide' });
            }
            const exists = await Unite.findOne({
                where: {
                    station_id: station_id || unite.station_id,
                    user_id: user_id || unite.user_id,
                    libelle: libelle ? libelle.trim() : unite.libelle,
                    id: {
                        [require('sequelize').Op.ne]: id
                    }
                }
            });
            if (exists) return res.json({ success: false, message: 'libelle déjà existant' });
        }

        await unite.update({
            station_id: station_id || unite.station_id,
            user_id: user_id || unite.user_id,
            libelle: libelle ? libelle.trim() : unite.libelle
        });
        return res.json({ success: true, message: 'Unité mise à jour', unite });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};