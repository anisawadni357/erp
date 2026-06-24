const path = require('path');
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const cors = require('cors');
const { setupSwagger } = require('./config/swaggerSetup');

/** Écoute réseau : 0.0.0.0 pour LAN ; sinon uniquement localhost. */
const HOST = process.env.HOST || '0.0.0.0';

const app = express();
const PORT = process.env.GATEWAY_PORT || 4000;
app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

const swagger = setupSwagger(app);

/** Cibles par défaut : localhost (même machine que le gateway). Surcharge via gateway/.env. */
const userTarget = (process.env.USER_SERVICE_URL || '').trim() || 'http://127.0.0.1:3000';
console.log(`[gateway] Configuration proxy /api/users -> ${userTarget}`);
app.use('/api/users', createProxyMiddleware({
    target: userTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${userTarget}${req.originalUrl}`);
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/users:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service users',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/users activé');

const settingsTarget = (process.env.SETTINGS_SERVICE_URL || '').trim() || 'http://127.0.0.1:3002';
console.log(`[gateway] Configuration proxy /api/settings -> ${settingsTarget}`);
app.use('/api/settings', createProxyMiddleware({
    target: settingsTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${settingsTarget}${req.originalUrl}`);
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/settings:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service settings',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/settings activé');

/** module-client écoute le port 3003 dans ce dépôt */
const clientTarget = (process.env.CLIENT_SERVICE_URL || '').trim() || 'http://127.0.0.1:3003';
console.log(`[gateway] Configuration proxy /api/clients -> ${clientTarget}`);
app.use('/api/clients', createProxyMiddleware({
    target: clientTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${clientTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/clients:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service clients',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/clients activé');

/** Par défaut : service products sur le port 3004 (module products) */
const productsTarget = (process.env.PRODUCT_SERVICE_URL || '').trim() || 'http://127.0.0.1:3004';
console.log(`[gateway] Configuration proxy /api/products -> ${productsTarget}`);
app.use('/api/products', createProxyMiddleware({
    target: productsTarget,
    changeOrigin: true,
    // Préserver le chemin complet avec tous les paramètres
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${productsTarget}${req.originalUrl}`);
        console.log(`[gateway] Path: ${req.path}, Base URL: ${req.baseUrl}, Original URL: ${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/products:`, err.message);
        console.error(`[gateway] Détails:`, err);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service products',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/products activé');

const fornissuersTarget = (process.env.FORNISSEURS_SERVICE_URL || '').trim() || 'http://127.0.0.1:3005';
console.log(`[gateway] Configuration proxy /api/fornisseurs -> ${fornissuersTarget}`);
app.use('/api/fornisseurs', createProxyMiddleware({
    target: fornissuersTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/fornisseurs:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service fournisseurs',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/fornisseurs activé');

const documentsTarget = (process.env.DOCUMENT_SERVICE_URL || '').trim() || 'http://127.0.0.1:3006';
console.log(`[gateway] Configuration proxy /api/documents -> ${documentsTarget}`);
app.use('/api/documents', createProxyMiddleware({
    target: documentsTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${documentsTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/documents:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service documents',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/documents activé');

// Proxy pour les routes statut-documents (même service que documents)
app.use('/api/statut-documents', createProxyMiddleware({
    target: documentsTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${documentsTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/statut-documents:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service documents',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));

// Proxy pour les routes type-documents (même service que documents)
app.use('/api/type-documents', createProxyMiddleware({
    target: documentsTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${documentsTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/type-documents:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service documents',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));

app.use('/api/ticket-caisse', createProxyMiddleware({
    target: documentsTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${documentsTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/ticket-caisse:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service documents',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/ticket-caisse activé');

const paiementsTarget = (process.env.PAIEMENT_SERVICE_URL || '').trim() || 'http://127.0.0.1:3007';
console.log(`[gateway] Configuration proxy /api/paiements -> ${paiementsTarget}`);
app.use('/api/paiements', createProxyMiddleware({
    target: paiementsTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${paiementsTarget}${req.originalUrl}`);
        console.log(`[gateway] Path: ${req.path}, Base URL: ${req.baseUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/paiements:`, err.message);
        console.error(`[gateway] Détails:`, err);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service paiement',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/paiements activé');

const stocksTarget = (process.env.STOCK_SERVICE_URL || '').trim() || 'http://127.0.0.1:3008';
console.log(`[gateway] Configuration proxy /api/entrepots -> ${stocksTarget}`);
app.use('/api/entrepots', createProxyMiddleware({
    target: stocksTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${stocksTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/entrepots:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service stock',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/entrepots activé');

function createStocksProxy(pathPrefix) {
    return createProxyMiddleware({
        target: stocksTarget,
        changeOrigin: true,
        pathRewrite: function (path, req) {
            return req.originalUrl;
        },
        onProxyReq: function (proxyReq, req, res) {
            console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${stocksTarget}${req.originalUrl}`);
        },
        onProxyRes: function (proxyRes, req, res) {
            proxyRes.headers['Access-Control-Allow-Origin'] = '*';
            proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
            proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
            proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
        },
        onError: function (err, req, res) {
            console.error(`[gateway] Erreur proxy ${pathPrefix}:`, err.message);
            res.status(500).json({
                error: 'Erreur de proxy',
                message: 'Impossible de se connecter au service stock',
                details: process.env.NODE_ENV === 'development' ? err.message : undefined
            });
        },
        logLevel: 'debug',
    });
}

app.use('/api/etablissements', createStocksProxy('/api/etablissements'));
console.log('[gateway] ✅ Proxy /api/etablissements activé');

app.use('/api/stock', createStocksProxy('/api/stock'));
console.log('[gateway] ✅ Proxy /api/stock activé');

app.use('/api/mouvements-stock', createStocksProxy('/api/mouvements-stock'));
console.log('[gateway] ✅ Proxy /api/mouvements-stock activé');

app.use('/api/notifications', createStocksProxy('/api/notifications'));
app.use('/api/notification', createStocksProxy('/api/notification'));
console.log('[gateway] ✅ Proxy /api/notifications activé');

const tresorerieTarget = (process.env.TRESORERIE_SERVICE_URL || '').trim() || 'http://127.0.0.1:3009';
console.log(`[gateway] Configuration proxy /api/tresorerie -> ${tresorerieTarget}`);
app.use('/api/tresorerie', createProxyMiddleware({
    target: tresorerieTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${tresorerieTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/tresorerie:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service trésorerie',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/tresorerie activé');

const parametrageTarget = (process.env.PARAMETRAGE_SERVICE_URL || '').trim() || 'http://127.0.0.1:3010';
console.log(`[gateway] Configuration proxy /api/parametrage -> ${parametrageTarget}`);
app.use('/api/parametrage', createProxyMiddleware({
    target: parametrageTarget,
    changeOrigin: true,
    pathRewrite: function (path, req) {
        return req.originalUrl;
    },
    onProxyReq: function (proxyReq, req, res) {
        console.log(`[gateway] Proxy ${req.method} ${req.originalUrl} -> ${parametrageTarget}${req.originalUrl}`);
    },
    onProxyRes: function (proxyRes, req, res) {
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    },
    onError: function (err, req, res) {
        console.error(`[gateway] Erreur proxy /api/parametrage:`, err.message);
        res.status(500).json({
            error: 'Erreur de proxy',
            message: 'Impossible de se connecter au service paramétrage',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    },
    logLevel: 'debug',
}));
console.log('[gateway] ✅ Proxy /api/parametrage activé');

// Route de base avec informations
app.get('/', (req, res) => {
    res.json({
        message: 'Gateway API fonctionne',
        port: PORT,
        host: HOST,
        swagger: `http://${HOST}:${PORT}${swagger.uiPath}`,
        openApiJson: `http://${HOST}:${PORT}${swagger.jsonPath}`,
        timestamp: new Date().toISOString(),
        status: 'OK',
        proxies: {
            users: userTarget ? `✅ ${userTarget}` : '❌ Non configuré',
            settings: settingsTarget ? `✅ ${settingsTarget}` : '❌ Non configuré',
            clients: clientTarget ? `✅ ${clientTarget}` : '❌ Non configuré',
            products: productsTarget ? `✅ ${productsTarget}` : '❌ Non configuré',
            fournisseurs: fornissuersTarget ? `✅ ${fornissuersTarget}` : '❌ Non configuré',
            documents: documentsTarget ? `✅ ${documentsTarget}` : '❌ Non configuré',
            paiements: paiementsTarget ? `✅ ${paiementsTarget}` : '❌ Non configuré',
            stocks: stocksTarget ? `✅ ${stocksTarget}` : '❌ Non configuré',
            tresorerie: tresorerieTarget ? `✅ ${tresorerieTarget}` : '❌ Non configuré',
            parametrage: parametrageTarget ? `✅ ${parametrageTarget}` : '❌ Non configuré'
        },
        stocksRoutes: [
            '/api/entrepots',
            '/api/etablissements',
            '/api/stock',
            '/api/mouvements-stock',
            '/api/notifications'
        ]
    });
});

// Route de test
app.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'Gateway fonctionne correctement',
        port: PORT,
        host: HOST,
        timestamp: new Date().toISOString()
    });
});

// 404 JSON (évite la page HTML Express « Cannot GET » sur routes API non proxifiées)
app.use((req, res) => {
    res.status(404).json({
        error: 'Route non trouvée',
        method: req.method,
        path: req.originalUrl,
        hint: req.originalUrl.startsWith('/api/')
            ? 'Vérifiez que le microservice cible est démarré. Le gateway utilise par défaut http://127.0.0.1:<port> ; surchargez avec *_SERVICE_URL dans gateway/.env si les ports diffèrent.'
            : undefined
    });
});

// Gestion des erreurs de démarrage
const server = app.listen(PORT, HOST, () => {
    console.log('='.repeat(60));
    console.log(`✅ Gateway démarrée sur http://${HOST}:${PORT}`);
    console.log(`📊 Port: ${PORT}`);
    console.log(`🌐 Host: ${HOST}`);
    console.log('='.repeat(60));
    console.log('\n📋 Proxies configurés:');
    if (userTarget) console.log(`   ✅ /api/users -> ${userTarget}`);
    if (settingsTarget) console.log(`   ✅ /api/settings -> ${settingsTarget}`);
    if (clientTarget) console.log(`   ✅ /api/clients -> ${clientTarget}`);
    if (productsTarget) console.log(`   ✅ /api/products -> ${productsTarget}`);
    if (fornissuersTarget) console.log(`   ✅ /api/fornisseurs -> ${fornissuersTarget}`);
    if (documentsTarget) console.log(`   ✅ /api/documents -> ${documentsTarget}`);
    if (paiementsTarget) console.log(`   ✅ /api/paiements -> ${paiementsTarget}`);
    if (stocksTarget) console.log(`   ✅ /api/entrepots, /api/etablissements, /api/stock, /api/mouvements-stock -> ${stocksTarget}`);
    if (tresorerieTarget) console.log(`   ✅ /api/tresorerie -> ${tresorerieTarget}`);
    if (parametrageTarget) console.log(`   ✅ /api/parametrage -> ${parametrageTarget}`);
    console.log(`\n📚 Swagger Gateway : http://${HOST}:${PORT}${swagger.uiPath}`);
    console.log('='.repeat(60));
    console.log(`\n💡 Test local: curl http://127.0.0.1:${PORT}/  |  LAN: curl http://<ip_machine>:${PORT}/`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ ERREUR: Le port ${PORT} est déjà utilisé !`);
        console.error(`   Un autre processus utilise déjà le port ${PORT}`);
        console.error(`\n   Pour trouver et arrêter le processus:`);
        console.error(`   Windows: netstat -ano | findstr :${PORT}`);
        console.error(`   Linux/Mac: lsof -ti:${PORT}`);
        console.error(`\n   Ou changez le port dans gateway/.env: GATEWAY_PORT=4001`);
    } else if (err.code === 'EACCES') {
        console.error(`\n❌ ERREUR: Permission refusée pour le port ${PORT}`);
        console.error(`   Vous n'avez pas les permissions pour utiliser le port ${PORT}`);
        console.error(`   Essayez un port supérieur à 1024 (ex: 4001, 4002, etc.)`);
    } else {
        console.error(`\n❌ Erreur lors du démarrage du gateway:`, err);
        console.error(`   Code d'erreur: ${err.code}`);
        console.error(`   Message: ${err.message}`);
    }
    process.exit(1);
});
