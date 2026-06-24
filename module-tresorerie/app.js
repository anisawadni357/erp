// app.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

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
const PORT = process.env.PORT || 3009;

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
    console.log('📥 Requête GET / reçue');
    res.json({
        message: '🎉 Module Trésorerie API démarrée avec succès !',
        version: '1.0.0',
        endpoints: {
            tresorerie: '/api/tresorerie',
            soldes: '/api/tresorerie/soldes',
            categories: '/api/tresorerie/categories',
            remisesBanque: '/api/tresorerie/remises-banque'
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

// Middleware de logging pour débogage
app.use((req, res, next) => {
    console.log(`📥 ${req.method} ${req.originalUrl}`);
    console.log(`📍 Chemin: ${req.path}`);
    next();
});

// Routes API
try {
    const tresorerieRoutes = require('./routes/tresorerieRoutes');
    
    // Vérifier que le router est bien chargé
    if (!tresorerieRoutes) {
        throw new Error('Le router tresorerieRoutes n\'a pas été chargé correctement');
    }
    
    // Middleware de débogage pour vérifier que les routes sont appelées
    app.use('/api/tresorerie', (req, res, next) => {
        console.log(`🔍 Route /api/tresorerie interceptée: ${req.method} ${req.path}`);
        next();
    });
    
    app.use('/api/tresorerie', tresorerieRoutes);

} catch (error) {
    console.error('❌ Erreur lors du chargement des routes:', error);
    console.error(error.stack);
    process.exit(1);
}

// Gestion des erreurs 404
app.use((req, res) => {
    console.log(`❌ 404 - Route non trouvée: ${req.method} ${req.originalUrl}`);
    console.log(`📍 Chemin: ${req.path}`);
    console.log(`🔍 Original URL: ${req.originalUrl}`);
    res.status(404).json({
        error: 'Route non trouvée',
        message: `La route ${req.method} ${req.originalUrl} n'existe pas`,
        path: req.path,
        originalUrl: req.originalUrl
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

// Démarrer le serveur même si la connexion à la base de données échoue (pour le développement)
// En production, vous devriez exiger une connexion réussie
sequelize.authenticate()
    .then(() => {
        console.log('✅ Connexion à la base de données établie');
        return Promise.resolve();
    })
    .then(() => {
        console.log('✅ Base de données connectée (synchronisation désactivée)');
    })
    .catch((err) => {
        console.error('⚠️  Erreur de connexion à la base de données:', err.message);
        console.error('⚠️  Le serveur démarre quand même, mais certaines fonctionnalités peuvent ne pas fonctionner');
        console.error('⚠️  Assurez-vous que la base de données erp_tresorerie existe et que les identifiants sont corrects');
    })
    .finally(() => {
        // Démarrer le serveur dans tous les cas
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur Module Trésorerie lancé sur http://${HOST}:${PORT}`);

        });
    });

module.exports = app;

