const { Categorie } = require('../models');

exports.getCategorieById = async(req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID de la catégorie est obligatoire'
            });
        }

        const categorie = await Categorie.findByPk(id);

        if (!categorie) {
            return res.json({
                success: false,
                message: 'Catégorie introuvable'
            });
        }

        res.json({
            success: true,
            categorie
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la catégorie :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

exports.getCategoriesByStation = async(req, res) => {
    try {
        const { station_id } = req.params;

        if (!station_id) {
            return res.json({
                success: false,
                message: 'station_id est obligatoire'
            });
        }

        const categories = await Categorie.findAll({
            where: {
                station_id: parseInt(station_id)
            },
            order: [
                ['created_at', 'DESC']
            ]
        });

        res.json({
            success: true,
            categories,
            count: categories.length,
            filters: {
                station_id: parseInt(station_id)
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des catégories par station :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

exports.getCategoriesByUserAndStation = async(req, res) => {
    try {
        const { user_id, station_id } = req.params;

        if (!user_id || !station_id) {
            return res.json({
                success: false,
                message: 'user_id et station_id sont obligatoires'
            });
        }

        const categories = await Categorie.findAll({
            where: {
                user_id: parseInt(user_id),
                station_id: parseInt(station_id)
            },
            order: [
                ['created_at', 'DESC']
            ]
        });

        res.json({
            success: true,
            categories,
            count: categories.length,
            filters: {
                user_id: parseInt(user_id),
                station_id: parseInt(station_id)
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des catégories par user et station :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

exports.createCategorie = async(req, res) => {
    try {
        const { station_id, user_id, libelle } = req.body;

        if (!station_id || !user_id || !libelle) {
            return res.json({
                success: false,
                message: 'Tous les champs sont obligatoires (station_id, user_id, libelle)'
            });
        }

        if (typeof libelle !== 'string' || libelle.trim().length === 0) {
            return res.json({
                success: false,
                message: 'Le libellé doit être une chaîne non vide'
            });
        }

        const existingCategorie = await Categorie.findOne({
            where: {
                station_id,
                libelle: libelle.trim()
            }
        });

        if (existingCategorie) {
            return res.json({
                success: false,
                message: 'Une catégorie avec ce libellé existe déjà pour cette station'
            });
        }

        const newCategorie = await Categorie.create({
            station_id,
            user_id,
            libelle: libelle.trim()
        });

        res.json({
            success: true,
            message: 'Catégorie créée avec succès',
            categorie: newCategorie
        });

    } catch (error) {
        console.error('Erreur lors de la création de la catégorie :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

exports.updateCategorie = async(req, res) => {
    try {
        const { id } = req.params;
        const { station_id, user_id, libelle } = req.body;

        const categorie = await Categorie.findByPk(id);
        if (!categorie) {
            return res.json({
                success: false,
                message: 'Catégorie introuvable'
            });
        }

        if (libelle && (typeof libelle !== 'string' || libelle.trim().length === 0)) {
            return res.json({
                success: false,
                message: 'Le libellé doit être une chaîne non vide'
            });
        }

        if (libelle) {
            const existingCategorie = await Categorie.findOne({
                where: {
                    station_id: station_id || categorie.station_id,
                    libelle: libelle.trim(),
                    id: {
                        [require('sequelize').Op.ne]: id
                    }
                }
            });

            if (existingCategorie) {
                return res.json({
                    success: false,
                    message: 'Une catégorie avec ce libellé existe déjà pour cette station'
                });
            }
        }

        const updateData = {};
        if (station_id) updateData.station_id = station_id;
        if (user_id) updateData.user_id = user_id;
        if (libelle) updateData.libelle = libelle.trim();

        await categorie.update(updateData);

        res.json({
            success: true,
            message: 'Catégorie mise à jour avec succès',
            categorie: categorie
        });

    } catch (error) {
        console.error('Erreur lors de la mise à jour de la catégorie :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};