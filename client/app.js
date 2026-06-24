// app.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const { sequelize } = require('./models');
const usersRoutes = require('./routes/usersRoutes');
const stationRoutes = require('./routes/stationRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration CORS - Doit être AVANT toutes les autres routes
app.use((req, res, next) => {
    // Autoriser toutes les origines en développement
    const origin = req.headers.origin;
    if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');

    // Répondre immédiatement aux requêtes OPTIONS (preflight)
    if (req.method === 'OPTIONS') {
        return res.status(204).end();
    }

    next();
});

// Middleware pour parser le JSON et les formulaires
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware de logging pour déboguer (optionnel)
app.use((req, res, next) => {
    console.log(`[${req.method}] ${req.path} - Origin: ${req.get('Origin') || 'none'}`);
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH' || req.method === 'OPTIONS') {
        console.log(`[${req.method}] ${req.path} - Body:`, req.body);
        console.log(`Content-Type:`, req.get('Content-Type'));
        console.log(`Headers:`, req.headers);
    }
    next();
});

app.use('/api/users', usersRoutes);
app.use('/api/users/stations', stationRoutes);

app.get('/', (req, res) => {
    res.send('🎉 API démarrée avec succès !');
});

const HOST = process.env.HOST || '0.0.0.0';

sequelize.authenticate()
    .then(() => {
        console.log('✅ Connexion à la base de données établie.');
        // Utilisez 'alter: true' au lieu de 'force: true'
        // 'alter' met à jour les colonnes sans supprimer les données
        return sequelize.sync({ alter: true });
    })
    .then(() => {
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur lancé sur http://${HOST}:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Impossible de se connecter à la base de données:', err);
    });
