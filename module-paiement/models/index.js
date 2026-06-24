const { Sequelize } = require('sequelize');
require('dotenv').config();

// Normaliser DB_HOST : remplacer 'localhost' par '127.0.0.1' pour éviter les problèmes de permissions
const dbHost = process.env.DB_HOST === 'localhost' ? '127.0.0.1' : (process.env.DB_HOST || '127.0.0.1');

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD, {
        host: dbHost,
        port: process.env.DB_PORT || 3307,
        dialect: 'mysql',
        logging: false,
    }
);

// Charger les modèles
const PaiementModel = require('./paiement');
const LignePaiementModel = require('./ligne_paiement');
const AvoirModel = require('./avoir');
const PaiementNonAffecteModel = require('./paiement_non_affecte');

const Paiement = PaiementModel(sequelize);
const LignePaiement = LignePaiementModel(sequelize);
const Avoir = AvoirModel(sequelize);
const PaiementNonAffecte = PaiementNonAffecteModel(sequelize);

// Relations
Paiement.hasMany(LignePaiement, { 
    foreignKey: 'paiement_id', 
    as: 'lignes_paiement',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
});

LignePaiement.belongsTo(Paiement, { 
    foreignKey: 'paiement_id',
    as: 'paiement'
});

Paiement.hasMany(Avoir, { 
    foreignKey: 'paiement_id', 
    as: 'avoir',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
});

Avoir.belongsTo(Paiement, { 
    foreignKey: 'paiement_id',
    as: 'paiement'
});

Paiement.hasMany(PaiementNonAffecte, { 
    foreignKey: 'paiement_id', 
    as: 'paiements_non_affectes',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
});

PaiementNonAffecte.belongsTo(Paiement, { 
    foreignKey: 'paiement_id',
    as: 'paiement'
});

module.exports = {
    sequelize,
    Paiement,
    LignePaiement,
    Avoir,
    PaiementNonAffecte,
};





