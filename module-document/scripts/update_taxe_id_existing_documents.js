/**
 * Script pour mettre à jour taxe_id dans les lignes_document existantes
 * basé sur le product_id associé
 * 
 * Exécution: node scripts/update_taxe_id_existing_documents.js
 */

require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');

// Configuration de la connexion à la base de données
const sequelize = new Sequelize(
    process.env.DB_NAME || 'erp_document',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3307,
        dialect: 'mysql',
        logging: false
    }
);

// Modèle LigneDocument
const LigneDocument = sequelize.define('LigneDocument', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    product_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    taxe_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    }
}, {
    tableName: 'lignes_document',
    timestamps: false
});

// Fonction pour récupérer les modèles Product et Taxes depuis le module products
// Ces modèles utilisent leur propre connexion Sequelize vers la base de données des produits
function getProductModels() {
    try {
        const { Product, Taxes } = require('../../products/models');
        return { Product, Taxes };
    } catch (error) {
        console.error('❌ Impossible d\'importer le module products:', error.message);
        console.error('Détails:', error);
        return { Product: null, Taxes: null };
    }
}

// Fonction principale de mise à jour
async function updateTaxeIdForExistingDocuments() {
    try {
        await sequelize.authenticate();
        console.log('✅ Connexion à la base de données établie');

        // Vérifier si la colonne taxe_id existe
        const [results] = await sequelize.query(`
            SELECT COUNT(*) as count 
            FROM information_schema.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'lignes_document' 
            AND COLUMN_NAME = 'taxe_id'
        `);

        if (results[0].count === 0) {
            console.log('⚠️ La colonne taxe_id n\'existe pas. Création de la colonne...');
            
            // Vérifier si product_id existe pour déterminer la position
            const [productResults] = await sequelize.query(`
                SELECT COUNT(*) as count 
                FROM information_schema.COLUMNS 
                WHERE TABLE_SCHEMA = DATABASE() 
                AND TABLE_NAME = 'lignes_document' 
                AND COLUMN_NAME = 'product_id'
            `);
            
            // Construire la commande ALTER TABLE
            let alterQuery = 'ALTER TABLE `lignes_document` ADD COLUMN `taxe_id` int(11) DEFAULT NULL';
            if (productResults[0].count > 0) {
                alterQuery += ' AFTER `product_id`';
            }
            alterQuery += ', ADD INDEX `idx_taxe_id` (`taxe_id`)';
            
            await sequelize.query(alterQuery);
            console.log('✅ Colonne taxe_id créée');
        } else {
            console.log('✅ La colonne taxe_id existe déjà');
        }

        // Récupérer toutes les lignes qui ont un product_id mais pas de taxe_id
        const lignes = await LigneDocument.findAll({
            where: {
                product_id: { [Sequelize.Op.ne]: null },
                taxe_id: null
            }
        });

        console.log(`📊 ${lignes.length} lignes à mettre à jour`);

        if (lignes.length === 0) {
            console.log('✅ Toutes les lignes ont déjà un taxe_id');
            return;
        }

        // Récupérer les modèles Product et Taxes
        // Ces modèles utilisent leur propre connexion Sequelize vers la base de données des produits
        const { Product, Taxes } = getProductModels();
        if (!Product) {
            console.error('❌ Impossible de récupérer le modèle Product');
            return;
        }
        
        // Vérifier la connexion de la base de données des produits
        try {
            await Product.sequelize.authenticate();
            console.log('✅ Connexion à la base de données des produits établie');
        } catch (error) {
            console.error('❌ Erreur de connexion à la base de données des produits:', error.message);
            return;
        }

        let updated = 0;
        let errors = 0;

        // Mettre à jour chaque ligne
        for (const ligne of lignes) {
            try {
                // Utiliser le modèle Product directement avec include, comme dans le controller
                const product = await Product.findByPk(ligne.product_id, {
                    include: [
                        {
                            model: Taxes,
                            as: 'taxes',
                            required: false
                        }
                    ]
                });

                if (!product) {
                    console.warn(`⚠️ Produit ${ligne.product_id} non trouvé pour la ligne ${ligne.id}`);
                    errors++;
                    continue;
                }

                // Convertir en JSON pour s'assurer d'avoir les données brutes
                const productData = product.toJSON ? product.toJSON() : product;
                
                let taxeId = null;

                // Priorité 1: Récupérer le premier taxes_id du tableau taxes si disponible
                if (productData.taxes && productData.taxes.length > 0) {
                    const firstTax = productData.taxes[0];
                    if (firstTax.taxes_id) {
                        taxeId = firstTax.taxes_id;
                        console.log(`✅ taxe_id récupéré depuis taxes[0].taxes_id: ${taxeId} pour produit ${ligne.product_id} (ligne ${ligne.id})`);
                    }
                }
                // Priorité 2: Sinon utiliser tva_id directement
                if (!taxeId && productData.tva_id) {
                    taxeId = productData.tva_id;
                    console.log(`✅ taxe_id récupéré depuis tva_id: ${taxeId} pour produit ${ligne.product_id} (ligne ${ligne.id})`);
                }

                if (taxeId) {
                    await ligne.update({ taxe_id: taxeId });
                    updated++;
                    if (updated % 10 === 0) {
                        console.log(`📝 ${updated} lignes mises à jour...`);
                    }
                } else {
                    console.warn(`⚠️ Aucun taxe_id trouvé pour le produit ${ligne.product_id} (ligne ${ligne.id}) - tva_id: ${productData.tva_id}, taxes: ${productData.taxes ? productData.taxes.length : 0}`);
                    errors++;
                }
            } catch (error) {
                console.error(`❌ Erreur lors de la mise à jour de la ligne ${ligne.id}:`, error.message);
                console.error(`   Stack:`, error.stack);
                errors++;
            }
        }

        console.log(`\n✅ Mise à jour terminée:`);
        console.log(`   - ${updated} lignes mises à jour`);
        console.log(`   - ${errors} erreurs/ignorées`);

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await sequelize.close();
    }
}

// Exécuter le script
if (require.main === module) {
    updateTaxeIdForExistingDocuments();
}

module.exports = { updateTaxeIdForExistingDocuments };


