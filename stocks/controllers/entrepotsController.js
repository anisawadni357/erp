const { Entrepot, Etablissement, sequelize } = require('../models');

const includeEtablissement = {
    model: Etablissement,
    as: 'etablissement',
    required: false,
    attributes: ['id', 'libelle', 'station_id', 'user_id']
};

/** Extrait l'id établissement (PK table etablissements) depuis le body. */
function extractEtablissementIdFromBody(body) {
    if (!body || typeof body !== 'object') {
        return { explicit: false, raw: undefined };
    }
    if (Object.prototype.hasOwnProperty.call(body, 'etablissement_id')) {
        return { explicit: true, raw: body.etablissement_id };
    }
    if (Object.prototype.hasOwnProperty.call(body, 'id_etablissement')) {
        return { explicit: true, raw: body.id_etablissement };
    }
    if (body.etablissement != null && typeof body.etablissement === 'object') {
        if (Object.prototype.hasOwnProperty.call(body.etablissement, 'id')) {
            return { explicit: true, raw: body.etablissement.id };
        }
    }
    return { explicit: false, raw: undefined };
}

function hasEtablissementInput(body) {
    return extractEtablissementIdFromBody(body).explicit;
}

/**
 * etablissement_id stocké sur entrepot = etablissements.id (PK).
 * - Si id fourni : vérification par findByPk uniquement (sans filtre station/user).
 * - Si absent : auto si un seul établissement pour station_id + user_id (évite la sélection).
 */
async function resolveEtablissementForEntrepot(body, station_id, user_id) {
    const { explicit, raw } = extractEtablissementIdFromBody(body);

    if (explicit) {
        if (raw === undefined || raw === null || raw === '') {
            return { value: null };
        }
        const eid = Number(raw);
        if (!Number.isInteger(eid) || eid <= 0) {
            return {
                error: 'etablissement_id invalide : doit être l\'id (clé primaire) de la table etablissements'
            };
        }
        const etab = await Etablissement.findByPk(eid);
        if (!etab) {
            return { error: `Établissement introuvable (id=${eid})` };
        }
        return { value: eid, etablissement: etab };
    }

    const stationNum = Number(station_id);
    const userNum = Number(user_id);
    const candidates = await Etablissement.findAll({
        where: { station_id: stationNum, user_id: userNum },
        attributes: ['id', 'libelle', 'station_id', 'user_id'],
        order: [['id', 'ASC']]
    });

    if (candidates.length === 1) {
        return { value: candidates[0].id, etablissement: candidates[0], auto: true };
    }

    return { value: null };
}

// Fonction de validation des champs
function validateEntrepot(payload) {
    const errors = [];
    const { code, nom, adresse, ville, code_postal, pays, matricule_fiscal, station_id, user_id } = payload;

    // Validation code (optionnel)
    if (code != null && (typeof code !== 'string' || code.length > 50)) {
        errors.push('code invalide (max 50 caractères)');
    }

    // Validation nom (requis)
    if (!nom || typeof nom !== 'string' || nom.trim().length === 0 || nom.length > 255) {
        errors.push('nom invalide (requis, 1-255 caractères)');
    }

    // Validation adresse (optionnel)
    if (adresse != null && (typeof adresse !== 'string' || adresse.length > 500)) {
        errors.push('adresse invalide (max 500 caractères)');
    }

    // Validation ville (optionnel)
    if (ville != null && (typeof ville !== 'string' || ville.length > 255)) {
        errors.push('ville invalide (max 255 caractères)');
    }

    // Validation code_postal (optionnel)
    if (code_postal != null && (typeof code_postal !== 'string' || code_postal.length > 20)) {
        errors.push('code_postal invalide (max 20 caractères)');
    }

    // Validation pays (optionnel)
    if (pays != null && (typeof pays !== 'string' || pays.length > 255)) {
        errors.push('pays invalide (max 255 caractères)');
    }

    // Validation matricule_fiscal (optionnel, texte)
    if (matricule_fiscal != null && typeof matricule_fiscal !== 'string') {
        errors.push('matricule_fiscal invalide (texte requis)');
    }

    // Validation station_id (requis)
    if (!station_id || !Number.isInteger(Number(station_id)) || Number(station_id) <= 0) {
        errors.push('station_id invalide (entier positif requis)');
    }

    // Validation user_id (requis)
    if (!user_id || !Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
        errors.push('user_id invalide (entier positif requis)');
    }

    return errors;
}

// Fonction utilitaire pour convertir en null
function toNull(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

// POST /api/entrepots - Créer un entrepôt
exports.createEntrepot = async (req, res) => {
    try {
        const { code, nom, adresse, ville, code_postal, pays, matricule_fiscal, station_id, user_id } = req.body;

        // Validation
        const errors = validateEntrepot({ code, nom, adresse, ville, code_postal, pays, matricule_fiscal, station_id, user_id });
        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation échouée',
                errors
            });
        }

        const etabResolved = await resolveEtablissementForEntrepot(req.body, station_id, user_id);
        if (etabResolved.error) {
            return res.status(400).json({ success: false, message: etabResolved.error });
        }

        // Création de l'entrepôt
        const entrepot = await Entrepot.create({
            code: toNull(code),
            nom: nom.trim(),
            adresse: toNull(adresse),
            ville: toNull(ville),
            code_postal: toNull(code_postal),
            pays: toNull(pays),
            matricule_fiscal: toNull(matricule_fiscal),
            station_id: Number(station_id),
            user_id: Number(user_id),
            etablissement_id: etabResolved.value
        });

        const entrepotComplet = await Entrepot.findByPk(entrepot.id, { include: [includeEtablissement] });

        return res.status(201).json({
            success: true,
            message: etabResolved.auto
                ? 'Entrepôt créé avec succès (établissement assigné automatiquement)'
                : 'Entrepôt créé avec succès',
            etablissement_id: etabResolved.value,
            etablissement_auto: Boolean(etabResolved.auto),
            entrepot: entrepotComplet || entrepot
        });
    } catch (error) {
        console.error('Erreur lors de la création de l\'entrepôt :', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/entrepots - Récupérer tous les entrepôts (groupés par user_id et station_id)
exports.getAllEntrepots = async (req, res) => {
    try {
        const { user_id, station_id, etablissement_id } = req.query;

        // Construire la clause where conditionnellement
        const whereClause = {};

        if (etablissement_id !== undefined) {
            const eid = Number(etablissement_id);
            if (!Number.isInteger(eid) || eid <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'etablissement_id invalide : id entier positif (PK etablissements)'
                });
            }
            const etabExists = await Etablissement.findByPk(eid, { attributes: ['id'] });
            if (!etabExists) {
                return res.status(404).json({
                    success: false,
                    message: `Établissement introuvable (id=${eid})`
                });
            }
            whereClause.etablissement_id = eid;
        }

        // Si user_id est fourni, valider et ajouter au filtre
        if (user_id !== undefined) {
            if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'user_id invalide (entier positif requis)'
                });
            }
            whereClause.user_id = Number(user_id);
        }

        // Si station_id est fourni, valider et ajouter au filtre
        if (station_id !== undefined) {
            if (!Number.isInteger(Number(station_id)) || Number(station_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'station_id invalide (entier positif requis)'
                });
            }
            whereClause.station_id = Number(station_id);
        }

        // Récupérer les entrepôts (filtrés si user_id et/ou station_id sont fournis)
        const entrepots = await Entrepot.findAll({
            where: whereClause,
            include: [includeEtablissement],
            order: [['created_at', 'DESC']]
        });

        // Grouper par user_id et station_id
        const grouped = entrepots.reduce((acc, entrepot) => {
            const key = `${entrepot.user_id}_${entrepot.station_id}`;
            if (!acc[key]) {
                acc[key] = {
                    user_id: entrepot.user_id,
                    station_id: entrepot.station_id,
                    entrepots: []
                };
            }
            acc[key].entrepots.push(entrepot);
            return acc;
        }, {});

        const groupedArray = Object.values(grouped);

        return res.status(200).json({
            success: true,
            data: groupedArray,
            count: entrepots.length,
            groups: groupedArray.length
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des entrepôts :', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/entrepots/:id - Récupérer un entrepôt par ID
exports.getEntrepotById = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id, station_id } = req.query;

        // Validation de l'ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        // Construire la clause where
        const whereClause = {
            id: Number(id)
        };

        // Si user_id est fourni, valider et ajouter au filtre
        if (user_id !== undefined) {
            if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'user_id invalide (entier positif requis)'
                });
            }
            whereClause.user_id = Number(user_id);
        }

        // Si station_id est fourni, valider et ajouter au filtre
        if (station_id !== undefined) {
            if (!Number.isInteger(Number(station_id)) || Number(station_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'station_id invalide (entier positif requis)'
                });
            }
            whereClause.station_id = Number(station_id);
        }

        // Récupérer l'entrepôt (avec filtrage optionnel par user_id et station_id)
        const entrepot = await Entrepot.findOne({
            where: whereClause,
            include: [includeEtablissement]
        });

        if (!entrepot) {
            return res.status(404).json({
                success: false,
                message: 'Entrepôt introuvable'
            });
        }

        return res.status(200).json({
            success: true,
            entrepot
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'entrepôt :', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// PUT /api/entrepots/:id - Mettre à jour un entrepôt
exports.updateEntrepot = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id, station_id } = req.query;
        const { code, nom, adresse, ville, code_postal, pays, matricule_fiscal } = req.body;

        // Validation des paramètres obligatoires
        if (!user_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'user_id et station_id sont obligatoires en paramètres de requête'
            });
        }

        // Validation de l'ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        // Validation des champs
        const errors = validateEntrepot({ 
            code,
            nom: nom || '', 
            adresse, 
            ville, 
            code_postal, 
            pays,
            matricule_fiscal,
            station_id: Number(station_id), 
            user_id: Number(user_id) 
        });
        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation échouée',
                errors
            });
        }

        let etablissementIdValue;
        if (hasEtablissementInput(req.body)) {
            const etabResolved = await resolveEtablissementForEntrepot(req.body, station_id, user_id);
            if (etabResolved.error) {
                return res.status(400).json({ success: false, message: etabResolved.error });
            }
            etablissementIdValue = etabResolved.value;
        }

        // Vérifier que l'entrepôt existe et appartient au user_id et station_id
        const entrepot = await Entrepot.findOne({
            where: {
                id: Number(id),
                user_id: Number(user_id),
                station_id: Number(station_id)
            }
        });

        if (!entrepot) {
            return res.status(404).json({
                success: false,
                message: 'Entrepôt introuvable'
            });
        }

        const updatePayload = {
            code: toNull(code),
            nom: nom.trim(),
            adresse: toNull(adresse),
            ville: toNull(ville),
            code_postal: toNull(code_postal),
            pays: toNull(pays),
            matricule_fiscal: toNull(matricule_fiscal)
        };
        if (etablissementIdValue !== undefined) {
            updatePayload.etablissement_id = etablissementIdValue;
        }

        // Mise à jour
        await Entrepot.update(updatePayload, {
            where: {
                id: Number(id),
                user_id: Number(user_id),
                station_id: Number(station_id)
            }
        });

        // Récupérer l'entrepôt mis à jour
        const updatedEntrepot = await Entrepot.findByPk(Number(id), { include: [includeEtablissement] });

        return res.status(200).json({
            success: true,
            message: 'Entrepôt mis à jour avec succès',
            entrepot: updatedEntrepot
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'entrepôt :', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// DELETE /api/entrepots/:id - Supprimer un entrepôt
exports.deleteEntrepot = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id, station_id } = req.query;

        // Validation des paramètres obligatoires
        if (!user_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'user_id et station_id sont obligatoires en paramètres de requête'
            });
        }

        // Validation de l'ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        // Vérifier que l'entrepôt existe et appartient au user_id et station_id
        const entrepot = await Entrepot.findOne({
            where: {
                id: Number(id),
                user_id: Number(user_id),
                station_id: Number(station_id)
            }
        });

        if (!entrepot) {
            return res.status(404).json({
                success: false,
                message: 'Entrepôt introuvable'
            });
        }

        // Suppression
        await Entrepot.destroy({
            where: {
                id: Number(id),
                user_id: Number(user_id),
                station_id: Number(station_id)
            }
        });

        return res.status(200).json({
            success: true,
            message: 'Entrepôt supprimé avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression de l\'entrepôt :', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

