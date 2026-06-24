const { Marque } = require('../models');

exports.getMarqueById = async(req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID de la marque est obligatoire'
            });
        }

        const marque = await Marque.findByPk(id);

        if (!marque) {
            return res.json({
                success: false,
                message: 'Marque introuvable'
            });
        }

        res.json({
            success: true,
            marque
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la marque :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET by station
exports.getMarquesByStation = async(req, res) => {
    try {
        const { station_id } = req.params;
        if (!station_id) return res.json({ success: false, message: 'station_id est obligatoire' });
        const marques = await Marque.findAll({
            where: { station_id: parseInt(station_id) },
            order: [
                ['created_at', 'DESC']
            ]
        });
        return res.json({ success: true, marques, count: marques.length, filters: { station_id: parseInt(station_id) } });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// GET by user and station
exports.getMarquesByUserAndStation = async(req, res) => {
    try {
        const { user_id, station_id } = req.params;
        if (!user_id || !station_id) return res.json({ success: false, message: 'user_id et station_id sont obligatoires' });
        const marques = await Marque.findAll({
            where: { user_id: parseInt(user_id), station_id: parseInt(station_id) },
            order: [
                ['created_at', 'DESC']
            ]
        });
        return res.json({ success: true, marques, count: marques.length, filters: { user_id: parseInt(user_id), station_id: parseInt(station_id) } });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// POST create
exports.createMarque = async(req, res) => {
    try {
        const { station_id, user_id, libelle } = req.body;
        if (!station_id || !user_id || !libelle || typeof libelle !== 'string' || libelle.trim().length === 0) {
            return res.json({ success: false, message: 'station_id, user_id et libelle sont obligatoires' });
        }
        const exists = await Marque.findOne({ where: { station_id, user_id, libelle: libelle.trim() } });
        if (exists) return res.json({ success: false, message: 'libelle déjà existant' });
        const marque = await Marque.create({ station_id, user_id, libelle: libelle.trim() });
        return res.json({ success: true, message: 'Marque créée avec succès', marque });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// PUT update
exports.updateMarque = async(req, res) => {
    try {
        const { id } = req.params;
        const { station_id, user_id, libelle } = req.body;
        const marque = await Marque.findByPk(id);
        if (!marque) return res.json({ success: false, message: 'Marque introuvable' });
        if (libelle || station_id || user_id) {
            if (libelle && (typeof libelle !== 'string' || libelle.trim().length === 0)) {
                return res.json({ success: false, message: 'libelle invalide' });
            }
            const exists = await Marque.findOne({
                where: {
                    station_id: station_id || marque.station_id,
                    user_id: user_id || marque.user_id,
                    libelle: libelle ? libelle.trim() : marque.libelle,
                    id: {
                        [require('sequelize').Op.ne]: id }
                }
            });
            if (exists) return res.json({ success: false, message: 'libelle déjà existant' });
        }
        await marque.update({
            station_id: station_id || marque.station_id,
            user_id: user_id || marque.user_id,
            libelle: libelle ? libelle.trim() : marque.libelle
        });
        return res.json({ success: true, message: 'Marque mise à jour', marque });
    } catch (error) {
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};