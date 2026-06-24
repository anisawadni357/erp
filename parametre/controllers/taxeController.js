const { Taxe } = require('../models');

exports.getTaxeById = async(req, res) => {
    try {
        const { id } = req.params;
        const { id_station } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID de la taxe est obligatoire'
            });
        }

        const taxe = await Taxe.findOne({
            where: { 
                id: id,
                station_id: id_station 
            }
        });

        if (!taxe) {
            return res.json({
                success: false,
                message: 'Taxe introuvable'
            });
        }

        res.json({
            success: true,
            taxe
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la taxe :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ✅ GET : Liste des taxes pour une station donnée
exports.getTaxes = async(req, res) => {
    const station_id = req.params.id_station;

    try {
        const taxes = await Taxe.findAll({
            where: { station_id },
            order: [
                ['id', 'DESC']
            ],
        });

        return res.json({ success: true, taxes });
    } catch (error) {
        console.error('Erreur lors de la récupération des taxes :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

/**
 * GET /api/settings/taxe/:id_station/by-valeur?valeur=...
 * Taxes pour une station dont le champ valeur correspond (égalité numérique).
 */
exports.getTaxesByStationAndValeur = async (req, res) => {
    const station_id = parseInt(req.params.id_station, 10);
    const valeurRaw = req.query.valeur;

    if (!station_id || Number.isNaN(station_id)) {
        return res.status(400).json({ success: false, message: 'id_station invalide' });
    }
    if (valeurRaw === undefined || valeurRaw === null || String(valeurRaw).trim() === '') {
        return res.status(400).json({
            success: false,
            message: 'Paramètre query valeur requis (ex. ?valeur=19 ou ?valeur=5.5)'
        });
    }
    const valeur = Number(valeurRaw);
    if (Number.isNaN(valeur)) {
        return res.status(400).json({ success: false, message: 'valeur doit être un nombre' });
    }

    try {
        const taxes = await Taxe.findAll({
            where: { station_id, valeur },
            order: [['id', 'DESC']]
        });
        return res.json({ success: true, taxes, count: taxes.length });
    } catch (error) {
        console.error('Erreur get taxes par station et valeur :', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ✅ POST : Création d'une nouvelle taxe
exports.createTaxe = async(req, res) => {
    const station_id = req.params.id_station;
    const {
        client_id,
        nom,
        label,
        valeur,
        type,
        valeur_fixe = false,
        valeur_pourcentage = false,
        applique_avant_tva = false,
        applique_apres_tva = false,
        applique_tva = true,
        taxe_applique_sur_produits = true,
        applique_sur_product = false,
        applique_sur_tous_document = true,
        utilisation_tous = false,
        utilisation_vente = false,
        utilisation_achat = false,
        statut = true
    } = req.body;

    // ✅ Vérifications des contraintes exclusives
    if (valeur_fixe && valeur_pourcentage) {
        return res.json({
            success: false,
            message: 'Only one of "valeur_fixe" or "valeur_pourcentage" can be true.'
        });
    }

    if (applique_avant_tva && applique_apres_tva) {
        return res.json({
            success: false,
            message: 'Only one of "applique_avant_tva" or "applique_apres_tva" can be true.'
        });
    }

    try {
        const taxe = await Taxe.create({
            station_id,
            client_id,
            nom,
            label,
            valeur,
            type,
            valeur_fixe,
            valeur_pourcentage,
            applique_avant_tva,
            applique_apres_tva,
            applique_tva,
            taxe_applique_sur_produits,
            applique_sur_product,
            applique_sur_tous_document,
            utilisation_tous,
            utilisation_vente,
            utilisation_achat,
            statut
        });

        const taxes = await Taxe.findAll({ where: { station_id } });

        return res.json({ success: true, taxes });
    } catch (error) {
        console.error('Erreur lors de la création de la taxe :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

// ✅ PUT : Mise à jour d'une taxe existante
exports.updateTaxe = async(req, res) => {
    const station_id = req.params.id_station;
    const id_taxe = req.params.id;

    const champsAutorises = [
        'client_id',
        'nom',
        'label',
        'valeur',
        'type',
        'valeur_fixe',
        'valeur_pourcentage',
        'applique_avant_tva',
        'applique_apres_tva',
        'applique_tva',
        'taxe_applique_sur_produits',
        'applique_sur_product',
        'applique_sur_tous_document',
        'utilisation_tous',
        'utilisation_vente',
        'utilisation_achat',
        'statut'
    ];

    const updateFields = {};

    champsAutorises.forEach(champ => {
        if (req.body[champ] !== undefined) {
            updateFields[champ] = req.body[champ];
        }
    });

    // ✅ Vérification des contraintes exclusives
    if (updateFields.valeur_fixe && updateFields.valeur_pourcentage) {
        return res.json({
            success: false,
            message: 'Only one of "valeur_fixe" or "valeur_pourcentage" can be true.'
        });
    }

    if (updateFields.applique_avant_tva && updateFields.applique_apres_tva) {
        return res.json({
            success: false,
            message: 'Only one of "applique_avant_tva" or "applique_apres_tva" can be true.'
        });
    }

    try {
        const [updatedCount] = await Taxe.update(updateFields, {
            where: {
                id: id_taxe,
                station_id
            }
        });

        if (updatedCount === 0) {
            return res.json({ success: false, message: 'No taxe updated. It may not exist or nothing changed.' });
        }

        const taxes = await Taxe.findAll({ where: { station_id } });

        return res.json({ success: true, taxes });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la taxe :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};