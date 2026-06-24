const { StatutDocument } = require('../models');

/**
 * Récupérer tous les statuts de documents
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getAllStatut = async (req, res) => {
    try {
        const statuts = await StatutDocument.findAll({
            order: [['id', 'ASC']]
        });

        res.status(200).json({
            success: true,
            message: 'Statuts récupérés avec succès',
            data: {
                statuts: statuts.map(statut => statut.toJSON()),
                count: statuts.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération statuts:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des statuts',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer un statut par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getByStatutId = async (req, res) => {
    try {
        const statutId = req.params.id;

        // Validation de l'ID
        if (!statutId || isNaN(statutId)) {
            return res.status(400).json({
                success: false,
                message: 'ID de statut invalide'
            });
        }

        const statut = await StatutDocument.findByPk(statutId);

        if (!statut) {
            return res.status(404).json({
                success: false,
                message: 'Statut non trouvé'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Statut récupéré avec succès',
            data: {
                statut: statut.toJSON()
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération statut:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du statut',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    getAllStatut,
    getByStatutId
};




