const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: false,
    }
);

// Charger les modèles via leurs fonctions
const FornisseurModel = require('./fornisseurs');
const TelephoneFornisseurModel = require('./telephone_fornisseurs');
const AddressFornisseurModel = require('./addresses_fornisseur');
const EmailFornisseurModel = require('./email_fornisseur');

const Fornisseur = FornisseurModel(sequelize);
const TelephoneFornisseur = TelephoneFornisseurModel(sequelize);
const AddressFornisseur = AddressFornisseurModel(sequelize);
const EmailFornisseur = EmailFornisseurModel(sequelize);

// Relations Fornisseur -> TelephoneFornisseur
Fornisseur.hasMany(TelephoneFornisseur, { foreignKey: 'fornisseur_id', as: 'telephones' });
TelephoneFornisseur.belongsTo(Fornisseur, { foreignKey: 'fornisseur_id', as: 'fornisseur' });

// Relations Fornisseur -> AddressFornisseur (adresses)
Fornisseur.hasMany(AddressFornisseur, { foreignKey: 'fornisseur_id', as: 'adresses' });
AddressFornisseur.belongsTo(Fornisseur, { foreignKey: 'fornisseur_id', as: 'fornisseur' });

// Relations Fornisseur -> EmailFornisseur
Fornisseur.hasMany(EmailFornisseur, { foreignKey: 'fornisseur_id', as: 'emails' });
EmailFornisseur.belongsTo(Fornisseur, { foreignKey: 'fornisseur_id', as: 'fornisseur' });

module.exports = {
    sequelize,
    Fornisseur,
    TelephoneFornisseur,
    AddressFornisseur,
    EmailFornisseur,
};
