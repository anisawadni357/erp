// app.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./models');
const { getProductAttributes } = require('./controllers/productController');
const productRoutes = require('./routes/productRoutes');
const entrepotRoutes = require('./routes/entrepotRoutes');
const listeRoutes = require('./routes/listeRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;
// Configuration CORS
app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// Configuration du body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json({
    limit: '10mb'
}));

/** Routes spécifiques avant /api/products pour éviter les conflits de routing. */
app.get('/api/products/attributes', getProductAttributes);
app.use('/api/products/gestion-entrepots', entrepotRoutes);
app.use('/api/products/liste', listeRoutes);
app.use('/api/products', productRoutes);

app.get('/', (req, res) => {
    res.send('🎉 API démarrée avec succès !');
});

// Middleware global de gestion d'erreur
app.use((err, req, res, next) => {
    console.error('❌ Erreur:', err);
    
    // Erreur de parsing JSON
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            success: false,
            message: 'Erreur de format JSON dans le body de la requête',
            error: err.message,
            hint: 'Envoyez un JSON valide avec Content-Type: application/json (guillemets doubles, pas de virgule finale).',
            example: {
                correct: '{"type":"gamme","nom_gamme":"Gamme A","descrip":"Description"}',
                incorrect: "{'type':'gamme'}"
            }
        });
    }
    
    // Autres erreurs
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Erreur interne du serveur',
        error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

/** 0.0.0.0 = accessible depuis le réseau local (LAN). 127.0.0.1 seulement = refus depuis une autre machine. */
const HOST = process.env.HOST || '0.0.0.0';

sequelize.authenticate()
    .then(() => {
        return sequelize.sync();
    })
    .then(() => {
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur lancé sur http://${HOST}:${PORT}`);
        });
    })
    .catch((err) => {
        console.log(err);
    });
