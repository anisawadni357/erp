require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    null, // Pas de base de données spécifique pour créer la DB
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3307,
        dialect: 'mysql',
        logging: console.log
    }
);

async function migrate() {
    try {
        console.log('🔄 Début de la migration...');
        
        // Étape 1: Créer la base de données si elle n'existe pas
        const dbName = process.env.DB_NAME || 'module_paiement';
        console.log(`📦 Création de la base de données "${dbName}"...`);
        
        await sequelize.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
        console.log(`✅ Base de données "${dbName}" créée ou déjà existante`);
        
        // Étape 2: Se connecter à la base de données créée
        await sequelize.close();
        
        const sequelizeDB = new Sequelize(
            dbName,
            process.env.DB_USER || 'root',
            process.env.DB_PASSWORD || '',
            {
                host: process.env.DB_HOST || 'localhost',
                port: process.env.DB_PORT || 3307,
                dialect: 'mysql',
                logging: false
            }
        );
        
        await sequelizeDB.authenticate();
        console.log('✅ Connexion à la base de données établie');
        
        // Étape 3: Lire et exécuter le script SQL
        const sqlPath = path.join(__dirname, '..', 'create_tables_paiement.sql');
        const sqlScript = fs.readFileSync(sqlPath, 'utf8');
        
        // Nettoyer le script SQL : supprimer les commentaires et les lignes vides
        const cleanedScript = sqlScript
            .split('\n')
            .map(line => {
                // Supprimer les commentaires en ligne
                const commentIndex = line.indexOf('--');
                if (commentIndex !== -1) {
                    line = line.substring(0, commentIndex);
                }
                return line.trim();
            })
            .filter(line => line.length > 0)
            .join('\n');
        
        // Séparer les commandes SQL par point-virgule
        const commands = cleanedScript
            .split(';')
            .map(cmd => cmd.trim())
            .filter(cmd => {
                // Filtrer les commandes vides et USE (déjà fait)
                return cmd && 
                       cmd.length > 0 && 
                       !cmd.toLowerCase().startsWith('use ') &&
                       !cmd.toLowerCase().startsWith('create database');
            });
        
        console.log(`📝 Exécution de ${commands.length} commandes SQL...`);
        
        for (let i = 0; i < commands.length; i++) {
            const command = commands[i];
            if (command) {
                try {
                    await sequelizeDB.query(command + ';');
                    console.log(`✅ Commande ${i + 1}/${commands.length} exécutée`);
                } catch (error) {
                    // Ignorer les erreurs "table already exists" ou "database already exists"
                    if (error.message.includes('already exists') || 
                        error.message.includes('Duplicate') ||
                        error.message.includes('Table') && error.message.includes('already exists')) {
                        console.log(`⚠️  Commande ${i + 1}/${commands.length}: Table déjà existante (ignoré)`);
                    } else {
                        console.error(`❌ Erreur commande ${i + 1}:`, error.message);
                        throw error;
                    }
                }
            }
        }
        
        console.log('✅ Migration terminée avec succès!');
        console.log('📊 Tables créées:');
        console.log('   - paiements');
        console.log('   - lignes_paiement');
        
        await sequelizeDB.close();
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Erreur lors de la migration:', error.message);
        console.error(error);
        process.exit(1);
    }
}

migrate();

