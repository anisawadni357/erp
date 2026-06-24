/**
 * Script Node.js pour exécuter la migration SQL automatiquement
 * Usage: node execute-migration.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function executeMigration() {
    let connection;
    
    try {
        console.log('🔄 Connexion à la base de données...');
        
        // Créer la connexion
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3307,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'module_paiement',
            multipleStatements: true
        });

        console.log('✅ Connecté à la base de données');

        // Lire le script SQL
        const sqlFile = path.join(__dirname, 'MIGRATION_URGENTE.sql');
        const sql = fs.readFileSync(sqlFile, 'utf8');

        console.log('🔄 Exécution de la migration...');
        
        // Exécuter le script SQL
        const [results] = await connection.query(sql);
        
        console.log('✅ Migration exécutée avec succès!');
        console.log('📊 Résultats:', results);
        
        // Vérifier que les colonnes existent
        console.log('\n🔍 Vérification des colonnes...');
        
        const [columns] = await connection.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? 
            AND TABLE_NAME = 'paiements' 
            AND COLUMN_NAME = 'paiements_non_affectes'
        `, [process.env.DB_NAME || 'module_paiement']);
        
        if (columns.length > 0) {
            console.log('✅ Colonne paiements_non_affectes existe dans la table paiements');
        } else {
            console.log('❌ Colonne paiements_non_affectes n\'existe pas encore');
        }
        
        // Vérifier la table avoirs
        const [tables] = await connection.query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_SCHEMA = ? 
            AND TABLE_NAME = 'avoirs'
        `, [process.env.DB_NAME || 'module_paiement']);
        
        if (tables.length > 0) {
            console.log('✅ Table avoirs existe');
        } else {
            console.log('❌ Table avoirs n\'existe pas encore');
        }
        
        console.log('\n✨ Migration terminée! Redémarrez le serveur de paiement.');
        
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('⚠️  La colonne existe déjà, c\'est normal. Continuons...');
        } else {
            throw error;
        }
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Connexion fermée');
        }
    }
}

// Exécuter la migration
executeMigration()
    .then(() => {
        console.log('\n✅ Script terminé avec succès');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Erreur fatale:', error);
        process.exit(1);
    });


