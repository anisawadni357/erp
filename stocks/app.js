// app.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./models');
const entrepotsRoutes = require('./routes/entrepotsRoutes');
const etablissementsRoutes = require('./routes/etablissementsRoutes');
const productRoutes = require('./routes/productRoutes');
const stockRoutes = require('./routes/stockRoutes');
const mouvementStockRoutes = require('./routes/mouvementStockRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3008;
/** 0.0.0.0 = accessible LAN + localhost */
const HOST = process.env.HOST || '0.0.0.0';

// Configuration CORS
app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

app.use(express.json());

const GATEWAY_SWAGGER = (process.env.GATEWAY_SWAGGER_URL || '').trim() || 'http://192.168.100.9:4000/api-docs';

app.use('/api/entrepots', entrepotsRoutes);
app.use('/api/etablissements', etablissementsRoutes);
// Routes spécifiques AVANT les routes génériques pour éviter les conflits
app.use('/api/stock/products', productRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/mouvements-stock', mouvementStockRoutes);
app.use('/api/notifications', notificationRoutes);
// Alias (singulier) — même contrôleur que /api/notifications
app.use('/api/notification', notificationRoutes);

app.get('/', (req, res) => {
    res.json({
        message: 'API Stocks démarrée avec succès',
        swagger: GATEWAY_SWAGGER,
        note: 'Documentation complète de tous les modules via la gateway (port 4000)'
    });
});

sequelize.authenticate()
    .then(() => {
        // Désactiver la synchronisation automatique pour éviter les erreurs
        // Utiliser les scripts SQL manuels pour les migrations
        // return sequelize.sync({ alter: false });
        console.log('✅ Connexion à la base de données établie');
        console.log('⚠️  IMPORTANT: Utilisez les scripts SQL manuels pour les migrations de schéma');
        return Promise.resolve();
    })
    .then(() => {
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur lancé sur http://${HOST}:${PORT}`);
            console.log(`📚 Swagger (gateway) : ${GATEWAY_SWAGGER}`);
        });
    })
    .catch((err) => {
        console.error('❌ Erreur de démarrage:', err);
        process.exit(1);
    });
