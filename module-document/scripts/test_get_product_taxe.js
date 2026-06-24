/**
 * Script de test pour vérifier la récupération de taxe_id depuis un produit
 */

require('dotenv').config();

async function testGetProductTaxe() {
    try {
        console.log('🔍 Test de récupération du produit avec taxes...\n');
        
        // Importer les modèles
        const { Product, Taxes } = require('../../products/models');
        
        // Tester avec le produit ID 4 (celui de l'exemple)
        const productId = 4;
        
        console.log(`📦 Récupération du produit ${productId}...`);
        const product = await Product.findByPk(productId, {
            include: [
                {
                    model: Taxes,
                    as: 'taxes',
                    required: false
                }
            ]
        });
        
        if (!product) {
            console.error(`❌ Produit ${productId} non trouvé`);
            return;
        }
        
        console.log('✅ Produit récupéré');
        console.log('\n📊 Données brutes du produit:');
        console.log(JSON.stringify(product, null, 2));
        
        // Convertir en JSON
        const productData = product.toJSON ? product.toJSON() : product;
        
        console.log('\n📊 Données JSON du produit:');
        console.log(JSON.stringify(productData, null, 2));
        
        console.log('\n🔍 Analyse:');
        console.log(`   - ID: ${productData.id}`);
        console.log(`   - tva_id: ${productData.tva_id}`);
        console.log(`   - taxes count: ${productData.taxes ? productData.taxes.length : 0}`);
        
        if (productData.taxes && productData.taxes.length > 0) {
            console.log(`   - taxes[0]:`, JSON.stringify(productData.taxes[0], null, 2));
            console.log(`   - taxes[0].taxes_id: ${productData.taxes[0].taxes_id}`);
        }
        
        // Déterminer taxe_id
        let taxeId = null;
        if (productData.taxes && productData.taxes.length > 0 && productData.taxes[0].taxes_id) {
            taxeId = productData.taxes[0].taxes_id;
            console.log(`\n✅ taxe_id déterminé depuis taxes[0].taxes_id: ${taxeId}`);
        } else if (productData.tva_id) {
            taxeId = productData.tva_id;
            console.log(`\n✅ taxe_id déterminé depuis tva_id: ${taxeId}`);
        } else {
            console.log(`\n❌ Aucun taxe_id trouvé`);
        }
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        console.error('Stack:', error.stack);
    } finally {
        process.exit(0);
    }
}

testGetProductTaxe();

