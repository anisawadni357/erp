const { sequelize } = require('../models');

/**
 * Récupérer le stock d'un produit dans un entrepôt
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getStock = async (req, res) => {
    try {
        const { product_id, entrepot_id } = req.query;

        // Validation des paramètres obligatoires
        if (!product_id || !entrepot_id) {
            return res.status(400).json({
                success: false,
                message: 'Les paramètres product_id et entrepot_id sont obligatoires'
            });
        }

        // Convertir en nombres
        const productId = parseInt(product_id);
        const entrepotId = parseInt(entrepot_id);

        if (isNaN(productId) || isNaN(entrepotId)) {
            return res.status(400).json({
                success: false,
                message: 'product_id et entrepot_id doivent être des nombres valides'
            });
        }

        console.log(`🔍 Recherche du stock pour product_id=${productId} et entrepot_id=${entrepotId}`);

        // Rechercher la base de données des stocks
        const dbResults = await sequelize.query(`
            SELECT TABLE_SCHEMA 
            FROM information_schema.TABLES 
            WHERE TABLE_NAME = 'stocks' 
            LIMIT 1
        `, {
            type: sequelize.QueryTypes.SELECT
        });

        if (!dbResults || !Array.isArray(dbResults) || dbResults.length === 0) {
            console.error('❌ Base de données des stocks non trouvée');
            return res.status(404).json({
                success: false,
                message: 'Base de données des stocks non trouvée'
            });
        }

        const stocksDb = dbResults[0].TABLE_SCHEMA;
        console.log(`📦 Base de données des stocks trouvée: ${stocksDb}`);

        // Récupérer le stock du produit dans l'entrepôt
        const stockResults = await sequelize.query(`
            SELECT 
                s.id,
                s.product_id,
                s.entrepot_id,
                s.quantite,
                s.quantite_min,
                s.quantite_max,
                s.created_at,
                s.updated_at,
                p.libelle as product_libelle,
                e.nom as entrepot_nom
            FROM \`${stocksDb}\`.stocks s
            LEFT JOIN \`${stocksDb}\`.products p ON s.product_id = p.id
            LEFT JOIN \`${stocksDb}\`.entrepots e ON s.entrepot_id = e.id
            WHERE s.product_id = :productId 
            AND s.entrepot_id = :entrepotId
            LIMIT 1
        `, {
            replacements: { productId, entrepotId },
            type: sequelize.QueryTypes.SELECT
        });

        console.log(`📊 Résultats de la requête:`, stockResults);

        if (!stockResults || !Array.isArray(stockResults) || stockResults.length === 0) {
            console.log(`⚠️ Stock non trouvé pour product_id=${productId} et entrepot_id=${entrepotId}`);
            return res.status(404).json({
                success: false,
                message: `Stock non trouvé pour le produit ${productId} dans l'entrepôt ${entrepotId}`,
                data: {
                    product_id: productId,
                    entrepot_id: entrepotId,
                    quantite: 0,
                    stock_existant: false
                }
            });
        }

        const stock = stockResults[0];
        console.log(`✅ Stock trouvé:`, stock);

        res.status(200).json({
            success: true,
            message: 'Stock récupéré avec succès',
            data: {
                id: stock.id,
                product_id: stock.product_id,
                entrepot_id: stock.entrepot_id,
                quantite: parseFloat(stock.quantite) || 0,
                quantite_min: stock.quantite_min ? parseFloat(stock.quantite_min) : null,
                quantite_max: stock.quantite_max ? parseFloat(stock.quantite_max) : null,
                product_libelle: stock.product_libelle || null,
                entrepot_nom: stock.entrepot_nom || null,
                created_at: stock.created_at,
                updated_at: stock.updated_at,
                stock_existant: true
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération stock:', error);
        console.error('❌ Message:', error.message);
        console.error('❌ Stack trace:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du stock',
            error: error.message || 'Erreur interne du serveur',
            details: process.env.NODE_ENV === 'development' ? {
                name: error.name,
                message: error.message,
                stack: error.stack
            } : undefined
        });
    }
};

module.exports = {
    getStock
};
