const { Sequelize } = require('sequelize');
const process = require('process');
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
const TresorerieModel = require('./tresorerie');
const SoldeTresorerieModel = require('./solde_tresorerie');
const CategorieTresorerieModel = require('./categorie_tresorerie');
const RemiseBanqueModel = require('./remise_banque');
const RemiseBanqueLigneModel = require('./remise_banque_ligne');
const HistoriqueSoldeModel = require('./historique_solde');
const ChequeTraiteModel = require('./cheque_traite');

const Tresorerie = TresorerieModel(sequelize);
const SoldeTresorerie = SoldeTresorerieModel(sequelize);
const CategorieTresorerie = CategorieTresorerieModel(sequelize);
const RemiseBanque = RemiseBanqueModel(sequelize);
const RemiseBanqueLigne = RemiseBanqueLigneModel(sequelize);
const HistoriqueSolde = HistoriqueSoldeModel(sequelize);
const ChequeTraite = ChequeTraiteModel(sequelize);

// Relations Tresorerie
Tresorerie.belongsTo(CategorieTresorerie, { foreignKey: 'categorie_id', as: 'categorie' });
CategorieTresorerie.hasMany(Tresorerie, { foreignKey: 'categorie_id', as: 'tresoreries' });

Tresorerie.belongsTo(RemiseBanque, { foreignKey: 'remise_banque_id', as: 'remise_banque' });
RemiseBanque.hasMany(Tresorerie, { foreignKey: 'remise_banque_id', as: 'tresoreries' });

// Relations RemiseBanque
RemiseBanque.hasMany(RemiseBanqueLigne, { foreignKey: 'remise_banque_id', as: 'lignes' });
RemiseBanqueLigne.belongsTo(RemiseBanque, { foreignKey: 'remise_banque_id', as: 'remise_banque' });

RemiseBanqueLigne.belongsTo(Tresorerie, { foreignKey: 'tresorerie_id', as: 'tresorerie' });
Tresorerie.hasMany(RemiseBanqueLigne, { foreignKey: 'tresorerie_id', as: 'lignes_remise' });

// Relations HistoriqueSolde
HistoriqueSolde.belongsTo(Tresorerie, { foreignKey: 'tresorerie_id', as: 'tresorerie' });
Tresorerie.hasMany(HistoriqueSolde, { foreignKey: 'tresorerie_id', as: 'historique_soldes' });

HistoriqueSolde.belongsTo(SoldeTresorerie, { foreignKey: 'solde_tresorerie_id', as: 'solde_tresorerie' });
SoldeTresorerie.hasMany(HistoriqueSolde, { foreignKey: 'solde_tresorerie_id', as: 'historique' });

// Relation Tresorerie -> SoldeTresorerie (via dernier_mouvement_id)
Tresorerie.belongsTo(SoldeTresorerie, { foreignKey: 'id', targetKey: 'dernier_mouvement_id', as: 'solde_dernier_mouvement' });

// Relations ChequeTraite
ChequeTraite.belongsTo(Tresorerie, { foreignKey: 'tresorerie_id', as: 'tresorerie' });
Tresorerie.hasMany(ChequeTraite, { foreignKey: 'tresorerie_id', as: 'cheques_traites' });

module.exports = {
    sequelize,
    Tresorerie,
    SoldeTresorerie,
    CategorieTresorerie,
    RemiseBanque,
    RemiseBanqueLigne,
    HistoriqueSolde,
    ChequeTraite,
};

