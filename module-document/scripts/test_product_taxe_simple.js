/**
 * Script de test simple pour vérifier la récupération de taxe_id
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

// Connexion à erp_document
const sequelize = new Sequelize(
    process.env.DB_NAME || 'erp_document',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3307,
        dialect: 'mysql',
        logging: console.log
    }
);

async function test() {
    try {
        await sequelize.authenticate();
        console.log('✅ Connexion établie\n');
        
        // Trouver la base de données des produits
        console.log('🔍 Recherche de la base de données des produits...');
        const [dbResults] = await sequelize.query(`
            SELECT TABLE_SCHEMA 
            FROM information_schema.TABLES 
            WHERE TABLE_NAME = 'products' 
            LIMIT 1
        `);
        
        if (!dbResults || dbResults.length === 0) {
            console.error('❌ Aucune base de données avec table products trouvée');
            return;
        }
        
        const productsDb = dbResults[0].TABLE_SCHEMA;
        console.log(`✅ Base de données trouvée: ${productsDb}\n`);
        
        // Tester avec le produit ID 4
        const productId = 4;
        console.log(`📦 Récupération du produit ${productId}...`);
        
        const [productResults] = await sequelize.query(`
            SELECT 
                p.id,
                p.tva_id,
                (SELECT taxes_id FROM \`${productsDb}\`.taxes 
                 WHERE product_id = p.id 
                 ORDER BY id LIMIT 1) as taxes_id
            FROM \`${productsDb}\`.products p
            WHERE p.id = :productId
            LIMIT 1
        `, {
            replacements: { productId },
            type: sequelize.QueryTypes.SELECT
        });
        
        console.log('📊 Résultats:', JSON.stringify(productResults, null, 2));
        
        if (productResults && productResults.length > 0) {
            const product = productResults[0];
            const taxeId = product.taxes_id || product.tva_id;
            console.log(`\n✅ taxe_id déterminé: ${taxeId}`);
            console.log(`   - taxes_id: ${product.taxes_id}`);
            console.log(`   - tva_id: ${product.tva_id}`);
        } else {
            console.log('❌ Produit non trouvé');
        }
        
    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
}

test();

