const { Tva } = require('../models');

exports.getTvaById = async(req, res) => {
    try {
        const { id } = req.params;
        const { id_station } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID de la TVA est obligatoire'
            });
        }

        const tva = await Tva.findOne({
            where: { 
                id: id,
                station_id: id_station 
            }
        });

        if (!tva) {
            return res.json({
                success: false,
                message: 'TVA introuvable'
            });
        }

        res.json({
            success: true,
            tva
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la TVA :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET : liste des TVA pour une station donnée
exports.getTva = async(req, res) => {
    const id_station = req.params.id_station;

    try {
        const tvaListe = await Tva.findAll({
            where: { station_id: id_station },
            order: [
                ['id', 'DESC']
            ]
        });

        if (!tvaListe) {
            return res.json({ success: false, message: 'Station introuvable.' });
        }

        return res.json({ success: true, tvaListe });

    } catch (error) {
        console.error('Erreur lors de la récupération de la liste des TVA :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

/**
 * GET /api/settings/tva/:id_station/by-valeur?valeur=...
 * TVA pour une station dont le champ valeur correspond (égalité numérique).
 */
exports.getTvaByStationAndValeur = async (req, res) => {
    const station_id = parseInt(req.params.id_station, 10);
    const valeurRaw = req.query.valeur;

    if (!station_id || Number.isNaN(station_id)) {
        return res.status(400).json({ success: false, message: 'id_station invalide' });
    }
    if (valeurRaw === undefined || valeurRaw === null || String(valeurRaw).trim() === '') {
        return res.status(400).json({
            success: false,
            message: 'Paramètre query valeur requis (ex. ?valeur=19 ou ?valeur=7)'
        });
    }
    const valeur = Number(valeurRaw);
    if (Number.isNaN(valeur)) {
        return res.status(400).json({ success: false, message: 'valeur doit être un nombre' });
    }

    try {
        const tvaListe = await Tva.findAll({
            where: { station_id, valeur },
            order: [['id', 'DESC']]
        });
        return res.json({ success: true, tvaListe, count: tvaListe.length });
    } catch (error) {
        console.error('Erreur get TVA par station et valeur :', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// PUT : mise à jour d’un enregistrement TVA
exports.updateTva = async(req, res) => {
    const id_station = req.params.id_station;
    const id_tva = req.params.id;
    const updateFields = {};

    const champsAutorises = [
        'statut',
        'type',
        'valeur',


    ];

    champsAutorises.forEach(champ => {
        if (req.body[champ] !== undefined) {
            updateFields[champ] = req.body[champ];
        }
    });

    try {
        const [updatedCount] = await Tva.update(updateFields, {
            where: { station_id: id_station, id: id_tva }
        });

        if (updatedCount === 0) {
            return res.json({ success: false, message: 'Aucune TVA mise à jour (station introuvable ou déjà à jour).' });
        }

        const tvaListe = await Tva.findAll({
            where: { station_id: id_station }
        });

        return res.json({ success: true, tvaListe });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la TVA :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// POST : création d’un enregistrement TVA
exports.createTva = async(req, res) => {
    const id_station = req.params.id_station;
    const {
        client_id,


        valeur,
        type,
        statut
    } = req.body;

    try {
        const nouvelleTva = await Tva.create({
            station_id: id_station,
            client_id,

            valeur,
            type,
            statut
        });

        const tvaListe = await Tva.findAll({
            where: { station_id: id_station }
        });

        return res.json({ success: true, tvaListe });
    } catch (error) {
        console.error('Erreur lors de la création de la TVA :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};