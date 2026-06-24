const { Banque, listeBanque } = require('../models');

exports.getBanqueById = async(req, res) => {
    try {
        const { id } = req.params;
        const { id_station } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID de la banque est obligatoire'
            });
        }

        const banque = await Banque.findOne({
            where: { 
                id: id,
                station_id: id_station 
            }
        });

        if (!banque) {
            return res.json({
                success: false,
                message: 'Banque introuvable'
            });
        }

        res.json({
            success: true,
            banque
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la banque :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ✅ Récupérer toutes les banques d'une station
exports.getBanques = async(req, res) => {
    const id_station = req.params.id_station;

    try {
        const banques = await Banque.findAll({
            where: { station_id: id_station },
            order: [
                ['id', 'DESC']
            ]
        });

        if (!banques || banques.length === 0) {
            return res.json({ 
                success: true, 
                banques: [],
                message: 'Aucun compte bancaire n\'a été trouvé pour cette station.'
            });
        }

        return res.json({ success: true, banques });
    } catch (error) {
        console.error('Erreur lors de la récupération des banques :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};
// get liste disponible globallement 

exports.getBanquesListes = async(req, res) => {


    try {
        const banques = await listeBanque.findAll({

            order: [
                ['id', 'DESC']
            ]
        });

        if (!banques || banques.length === 0) {
            return res.json({ success: false, message: 'Aucune banque trouvée.' });
        }

        return res.json({ success: true, banques });
    } catch (error) {
        console.error('Erreur lors de la récupération des banques :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// ✅ Créer une nouvelle banque
exports.createBanque = async(req, res) => {
    const id_station = req.params.id_station;
    const { client_id, nom, rib, logo, date_update, statut, designation, swift, agence } = req.body;

    try {
        const nouvelleBanque = await Banque.create({
            station_id: id_station,
            client_id,
            nom,
            rib,
            logo,
            designation,
            swift,
            agence,
            date_update,
            statut
        });

        const banques = await Banque.findAll({
            where: { station_id: id_station },
            order: [
                ['id', 'DESC']
            ]
        });

        return res.json({ success: true, banques });
    } catch (error) {
        console.error('Erreur lors de la création de la banque :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// ✅ Mettre à jour une banque
exports.updateBanque = async(req, res) => {
    const id_station = req.params.id_station;
    const id_banque = req.params.id;

    const updateFields = {};

    // Met à jour seulement les champs envoyés
    ['nom', 'rib', 'logo', 'date_update', 'statut', 'agence', 'designation', 'swift'].forEach(field => {
        if (req.body[field] !== undefined) {
            updateFields[field] = req.body[field];
        }
    });

    try {
        await Banque.update(updateFields, {
            where: { station_id: id_station, id: id_banque }
        });

        const banques = await Banque.findAll({
            where: { station_id: id_station },
            order: [
                ['date_update', 'DESC']
            ]
        });

        return res.json({ success: true, banques });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la banque :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};