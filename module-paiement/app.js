// app.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

// Charger les modèles avec gestion d'erreur
let sequelize;
try {
    const models = require('./models');
    sequelize = models.sequelize;
    console.log('✅ Modèles chargés avec succès');
} catch (error) {
    console.error('❌ Erreur lors du chargement des modèles:', error);
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3007;

// Middleware
app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route de base
app.get('/', (req, res) => {
    res.json({
        message: '🎉 Module Paiement API démarrée avec succès !',
        version: '1.0.0',
        endpoints: {
            paiements: '/api/paiements'
        }
    });
});

// Route de santé
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Middleware de logging pour débogage (après les routes de base)
app.use((req, res, next) => {
    if (req.originalUrl !== '/' && req.originalUrl !== '/health') {
        console.log(`📥 ${req.method} ${req.originalUrl}`);
    }
    next();
});

// Routes API
try {
    const paiementRoutes = require('./routes/paiementRoutes');
    app.use('/api/paiements', paiementRoutes);
    
    // Route de test pour vérifier que les routes fonctionnent
    app.get('/api/paiements/test', (req, res) => {
        res.json({
            success: true,
            message: 'Route de test fonctionnelle',
            timestamp: new Date().toISOString()
        });
    });
    
    // Log pour débogage
    console.log('✅ Routes /api/paiements montées');
    console.log('   - POST /api/paiements');
    console.log('   - GET /api/paiements');
    console.log('   - GET /api/paiements/:id');
    console.log('   - PUT /api/paiements/:id');
    console.log('   - DELETE /api/paiements/:id');
    console.log('   - GET /api/paiements/test (route de test)');
} catch (error) {
    console.error('❌ Erreur lors du chargement des routes:', error);
    console.error(error.stack);
    process.exit(1);
}

// Gestion des erreurs 404 (doit être après toutes les routes)
app.use((req, res) => {
    res.status(404).json({
        error: 'Route non trouvée',
        message: `La route ${req.method} ${req.originalUrl} n'existe pas`
    });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
    console.error('❌ Erreur:', err);
    res.status(500).json({
        error: 'Erreur interne du serveur',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur est survenue'
    });
});

const HOST = process.env.HOST || '0.0.0.0';

// Connexion à la base de données et démarrage du serveur
sequelize.authenticate()
    .then(() => {
        console.log('✅ Connexion à la base de données établie');
        return Promise.resolve();
    })
    .then(() => {
        console.log('✅ Base de données connectée (synchronisation désactivée)');
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur Module Paiement lancé sur http://${HOST}:${PORT}`);
            console.log(`📊 Environnement: ${process.env.NODE_ENV || 'development'}`);
            console.log('⚠️  IMPORTANT: Exécutez le script SQL create_tables_paiement.sql manuellement');
        });
    })
    .catch((err) => {
        console.error('❌ Erreur de démarrage:', err);
        process.exit(1);
    });

module.exports = app;





