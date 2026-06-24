const mysql = require('mysql2');
require('dotenv').config();

// Normaliser DB_HOST : remplacer 'localhost' par '127.0.0.1' pour éviter les problèmes de permissions
const dbHost = process.env.DB_HOST === 'localhost' ? '127.0.0.1' : (process.env.DB_HOST || '127.0.0.1');

const connection = mysql.createConnection({
    host: dbHost,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3307
});

connection.connect(err => {
    if (err) {
        console.error('❌ Erreur de connexion MySQL :', err.message);
        return;
    }
    console.log('✅ Connexion MySQL établie pour module-paiement');
});

module.exports = connection;





