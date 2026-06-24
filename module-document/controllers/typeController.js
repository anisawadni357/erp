const { TypeDocument } = require('../models');

/**
 * Récupérer tous les types de documents
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getAllType = async (req, res) => {
    try {
        const types = await TypeDocument.findAll({
            order: [['id', 'ASC']]
        });

        res.status(200).json({
            success: true,
            message: 'Types de documents récupérés avec succès',
            data: {
                types: types.map(type => type.toJSON()),
                count: types.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération types:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des types de documents',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer un type de document par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getByTypeId = async (req, res) => {
    try {
        const typeId = req.params.id;

        // Validation de l'ID
        if (!typeId || isNaN(typeId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de type de document invalide'
            });
        }

        const type = await TypeDocument.findByPk(typeId);

        if (!type) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Type de document récupéré avec succès',
            data: {
                type: type.toJSON()
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération type:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du type de document',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    getAllType,
    getByTypeId
};




