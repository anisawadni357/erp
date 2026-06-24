const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware d'authentification pour vérifier le token JWT
 * Le token peut être envoyé dans :
 * - Header Authorization: Bearer <token>
 * - Header x-auth-token: <token>
 * - Query parameter: ?token=<token>
 */
const authenticateToken = (req, res, next) => {
    // Récupérer le token depuis différents emplacements
    let token = null;
    
    // 1. Depuis le header Authorization (format: Bearer <token>)
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
    }
    
    // 2. Depuis le header personnalisé x-auth-token
    if (!token) {
        token = req.headers['x-auth-token'];
    }
    
    // 3. Depuis les query parameters
    if (!token) {
        token = req.query.token;
    }
    
    // 4. Depuis le body (moins sécurisé, mais parfois nécessaire)
    if (!token && req.body && req.body._token) {
        token = req.body._token;
    }

    if (!token) {
        return res.status(401).json({ 
            error: 'Token d\'authentification manquant',
            message: 'Veuillez fournir un token valide dans le header Authorization, x-auth-token, ou en paramètre'
        });
    }

    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    
    try {
        const decoded = jwt.verify(token, jwtSecret);
        // Ajouter les informations de l'utilisateur à la requête
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                error: 'Token expiré',
                message: 'Votre session a expiré. Veuillez vous reconnecter.'
            });
        } else if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                error: 'Token invalide',
                message: 'Le token fourni n\'est pas valide.'
            });
        } else {
            return res.status(401).json({ 
                error: 'Erreur d\'authentification',
                message: error.message
            });
        }
    }
};

module.exports = { authenticateToken };

