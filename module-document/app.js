// app.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const { sequelize } = require('./models');

dotenv.config();

const app = express();
const PORT = 3006;

// Middleware
app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// Configuration du body parser avec gestion d'erreur personnalisée
app.use(express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
        try {
            JSON.parse(buf);
        } catch (e) {
            res.status(400).json({
                success: false,
                message: 'Erreur de format JSON dans le body de la requête',
                error: e.message,
                hint: 'Vérifiez que votre JSON est valide (pas d\'apostrophes simples, guillemets corrects, etc.)'
            });
            throw new Error('Invalid JSON');
        }
    }
}));
app.use(express.urlencoded({ extended: true }));

// Middleware pour gérer les erreurs de parsing JSON
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        console.error('❌ Erreur de parsing JSON:', err.message);
        return res.status(400).json({
            success: false,
            message: 'Erreur de format JSON dans le body de la requête',
            error: err.message,
            hint: 'Vérifiez que votre JSON est valide. Assurez-vous d\'utiliser des guillemets doubles (") et non des apostrophes (\').',
            example: {
                correct: '{"to": "email@example.com"}',
                incorrect: '{\'to\': \'email@example.com\'}'
            }
        });
    }
    next(err);
});

// Routes
const documentRoutes = require('./routes/documentRoutes');
const statutRoutes = require('./routes/statutRoutes');
const typeRoutes = require('./routes/typeRoutes');
const stockRoutes = require('./routes/stockRoutes');
const ticketCaisseRoutes = require('./routes/ticketCaisseRoutes');

app.use('/api/documents', documentRoutes);
app.use('/api/statut-documents', statutRoutes);
app.use('/api/type-documents', typeRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/ticket-caisse', ticketCaisseRoutes);

// Routes à créer plus tard
// app.use('/api/clients', clientRoutes);
// app.use('/api/fornisseurs', fornisseurRoutes);

// Route de base
app.get('/', (req, res) => {
    res.json({
        message: '🎉 Module Document API démarrée avec succès !',
        version: '1.0.0',
        endpoints: {
            documents: '/api/documents',
            clients: '/api/clients',
            fornisseurs: '/api/fornisseurs',
            typeDocuments: '/api/type-documents',
            statutDocuments: '/api/statut-documents',
            stock: '/api/stock?product_id=9&entrepot_id=10',
            ticketCaisse: '/api/ticket-caisse'
        }
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

app.use((req, res) => {
    res.status(404).json({
        error: 'Route non trouvée',
        message: `La route ${req.method} ${req.originalUrl} n'existe pas`
    });
});

app.use((err, req, res, next) => {
    console.error('❌ Erreur:', err);
    res.status(500).json({
        error: 'Erreur interne du serveur',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur est survenue'
    });
});

const HOST = process.env.HOST || '0.0.0.0';

sequelize.authenticate()
    .then(() => {
        console.log('✅ Connexion à la base de données établie');

        return Promise.resolve();
    })
    .then(() => {
        console.log('✅ Base de données connectée (synchronisation désactivée)');
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur Module Document lancé sur http://${HOST}:${PORT}`);
            console.log(`📊 Environnement: ${process.env.NODE_ENV || 'development'}`);
        });
    })
    .catch((err) => {
        console.error('❌ Erreur de démarrage:', err);
        process.exit(1);
    });

module.exports = app;
