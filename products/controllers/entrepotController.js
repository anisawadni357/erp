const { Entrepot, sequelize } = require('../models');

function toNull(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

function validateEntrepotPayload(payload) {
    const errors = [];
    const { nom, adresse, ville, code_postal, pays, client_id, station_id } = payload;
    
    if (!nom || typeof nom !== 'string' || nom.length < 1 || nom.length > 255) {
        errors.push('nom invalide (requis, 1-255 caractères)');
    }
    if (!adresse || typeof adresse !== 'string' || adresse.trim().length < 1) {
        errors.push('adresse invalide (requis, texte non vide)');
    }
    if (!ville || typeof ville !== 'string' || ville.length < 1 || ville.length > 100) {
        errors.push('ville invalide (requis, 1-100 caractères)');
    }
    if (!code_postal || typeof code_postal !== 'string' || code_postal.length < 1 || code_postal.length > 20) {
        errors.push('code_postal invalide (requis, 1-20 caractères)');
    }
    if (!pays || typeof pays !== 'string' || pays.length < 1 || pays.length > 100) {
        errors.push('pays invalide (requis, 1-100 caractères)');
    }
    if (!client_id || !Number.isInteger(Number(client_id)) || Number(client_id) < 1) {
        errors.push('client_id invalide (entier positif requis)');
    }
    if (!station_id || !Number.isInteger(Number(station_id)) || Number(station_id) < 1) {
        errors.push('station_id invalide (entier positif requis)');
    }
    
    return errors;
}

// POST /api/entrepots
async function create(req, res) {
    try {
        const {
            nom,
            adresse,
            ville,
            code_postal,
            pays,
            client_id,
            station_id
        } = req.body;

        // Validation
        const errors = validateEntrepotPayload({
            nom, adresse, ville, code_postal, pays, client_id, station_id
        });
        
        if (errors.length > 0) {
            return res.status(400).json({ message: 'Validation échouée', errors });
        }

        // Création de l'entrepôt
        const entrepot = await Entrepot.create({
            nom,
            adresse,
            ville,
            code_postal,
            pays,
            client_id: Number(client_id),
            station_id: Number(station_id)
        });

        return res.status(201).json({
            message: 'Entrepôt créé avec succès',
            entrepot
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/entrepots/station/:station_id
async function getByStation(req, res) {
    try {
        const { station_id } = req.params;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        if (!station_id) {
            return res.status(400).json({ message: 'station_id manquant' });
        }

        const { rows, count } = await Entrepot.findAndCountAll({
            where: {
                station_id: Number(station_id)
            },
            order: [['created_at', 'DESC']],
            limit,
            offset
        });

        const totalPages = Math.ceil(count / limit) || 1;
        return res.status(200).json({
            data: rows,
            meta: { page, limit, total: count, pages: totalPages, nb_total_pages: totalPages }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/entrepots/:id
async function getById(req, res) {
    try {
        const { id } = req.params;
        
        const entrepot = await Entrepot.findByPk(Number(id));

        if (!entrepot) {
            return res.status(404).json({ message: 'Entrepôt introuvable' });
        }

        return res.status(200).json(entrepot);
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PUT /api/entrepots/:id
async function update(req, res) {
    try {
        const { id } = req.params;
        const {
            nom,
            adresse,
            ville,
            code_postal,
            pays,
            client_id,
            station_id
        } = req.body;

        // Validation
        const errors = validateEntrepotPayload({
            nom, adresse, ville, code_postal, pays, client_id, station_id
        });
        
        if (errors.length > 0) {
            return res.status(400).json({ message: 'Validation échouée', errors });
        }

        const entrepot = await Entrepot.findByPk(Number(id));
        if (!entrepot) {
            return res.status(404).json({ message: 'Entrepôt introuvable' });
        }

        // Mise à jour de l'entrepôt
        await Entrepot.update({
            nom,
            adresse,
            ville,
            code_postal,
            pays,
            client_id: Number(client_id),
            station_id: Number(station_id)
        }, { 
            where: { id: Number(id) } 
        });

        const updatedEntrepot = await Entrepot.findByPk(Number(id));

        return res.status(200).json({
            message: 'Entrepôt mis à jour avec succès',
            entrepot: updatedEntrepot
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

module.exports = { create, getByStation, getById, update };
