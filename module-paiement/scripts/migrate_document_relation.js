require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || 'module_paiement',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3307,
        dialect: 'mysql',
        logging: false
    }
);

async function migrateDocumentRelation() {
    try {
        console.log('🔄 Migration de la relation Document <-> Paiement...');
        console.log('📋 Relation: 1 document -> n paiements, 1 paiement -> 1 document');
        
        await sequelize.authenticate();
        console.log('✅ Connexion à la base de données établie');
        
        // Vérifier si l'index existe
        const [indexResults] = await sequelize.query(`
            SELECT COUNT(*) as count
            FROM information_schema.STATISTICS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'paiements' 
            AND INDEX_NAME = 'idx_document_id'
        `);
        
        const indexExists = indexResults[0].count > 0;
        
        if (!indexExists) {
            console.log('📊 Ajout de l\'index idx_document_id...');
            await sequelize.query(`
                ALTER TABLE paiements 
                ADD INDEX idx_document_id (document_id)
            `);
            console.log('✅ Index idx_document_id ajouté');
        } else {
            console.log('ℹ️  Index idx_document_id existe déjà');
        }
        
        // Ajouter le commentaire sur la colonne document_id
        console.log('📝 Mise à jour du commentaire sur document_id...');
        try {
            await sequelize.query(`
                ALTER TABLE paiements 
                MODIFY COLUMN document_id INT COMMENT 'ID du document associé (référence vers erp_document.documents.id). Relation: 1 document -> n paiements'
            `);
            console.log('✅ Commentaire ajouté sur document_id');
        } catch (error) {
            if (error.message.includes('Duplicate') || error.message.includes('already exists')) {
                console.log('ℹ️  Commentaire déjà présent');
            } else {
                throw error;
            }
        }
        
        console.log('');
        console.log('✅ Migration terminée avec succès!');
        console.log('📊 Relation Document (1) -> Paiements (n) configurée');
        console.log('📊 Relation Paiement (n) -> Document (1) configurée');
        console.log('📝 document_id est indexé pour optimiser les requêtes');
        
        await sequelize.close();
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        console.error(error);
        process.exit(1);
    }
}

migrateDocumentRelation();

