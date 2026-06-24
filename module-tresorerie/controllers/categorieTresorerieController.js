const { CategorieTresorerie, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Créer une nouvelle catégorie de trésorerie
 */
const createCategorie = async (req, res) => {
    try {
        const {
            nom,
            description,
            code,
            type_categorie = 'les_deux',
            station_id,
            user_id,
            is_active = true
        } = req.body;

        if (!nom || !station_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: 'Les champs nom, station_id et user_id sont obligatoires'
            });
        }

        const categorie = await CategorieTresorerie.create({
            nom,
            description,
            code,
            type_categorie,
            station_id,
            user_id,
            is_active
        });

        res.status(201).json({
            success: true,
            message: 'Catégorie créée avec succès',
            data: { categorie }
        });
    } catch (error) {
        console.error('Erreur création catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création de la catégorie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer toutes les catégories
 */
const getCategories = async (req, res) => {
    try {
        const where = {};
        if (req.query.station_id) where.station_id = req.query.station_id;
        if (req.query.type_categorie) where.type_categorie = req.query.type_categorie;
        if (req.query.is_active !== undefined) where.is_active = req.query.is_active === 'true';

        const categories = await CategorieTresorerie.findAll({
            where,
            order: [['nom', 'ASC']]
        });

        res.json({
            success: true,
            data: { categories }
        });
    } catch (error) {
        console.error('Erreur récupération catégories:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des catégories',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer une catégorie par ID
 */
const getCategorieById = async (req, res) => {
    try {
        const { id } = req.params;
        const categorie = await CategorieTresorerie.findByPk(id);

        if (!categorie) {
            return res.status(404).json({
                success: false,
                message: 'Catégorie non trouvée'
            });
        }

        res.json({
            success: true,
            data: { categorie }
        });
    } catch (error) {
        console.error('Erreur récupération catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de la catégorie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Mettre à jour une catégorie
 */
const updateCategorie = async (req, res) => {
    try {
        const { id } = req.params;
        const categorie = await CategorieTresorerie.findByPk(id);

        if (!categorie) {
            return res.status(404).json({
                success: false,
                message: 'Catégorie non trouvée'
            });
        }

        await categorie.update(req.body);

        res.json({
            success: true,
            message: 'Catégorie mise à jour avec succès',
            data: { categorie }
        });
    } catch (error) {
        console.error('Erreur mise à jour catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour de la catégorie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Supprimer une catégorie
 */
const deleteCategorie = async (req, res) => {
    try {
        const { id } = req.params;
        const categorie = await CategorieTresorerie.findByPk(id);

        if (!categorie) {
            return res.status(404).json({
                success: false,
                message: 'Catégorie non trouvée'
            });
        }

        // Marquer comme inactive plutôt que supprimer
        await categorie.update({ is_active: false });

        res.json({
            success: true,
            message: 'Catégorie désactivée avec succès'
        });
    } catch (error) {
        console.error('Erreur suppression catégorie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression de la catégorie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    createCategorie,
    getCategories,
    getCategorieById,
    updateCategorie,
    deleteCategorie
};

