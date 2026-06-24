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
const ClientModel = require('./clients');
const TelephoneClientModel = require('./telephone_clients');
const AddressClientModel = require('./addresses_client');
const InformationSuplimentaireModel = require('./information_suplimentaires');
const EmailClientModel = require('./email_client');
const SoldeAvanceClientModel = require('./solde_avance_client');

const Client = ClientModel(sequelize);
const TelephoneClient = TelephoneClientModel(sequelize);
const AddressClient = AddressClientModel(sequelize);
const InformationSuplimentaire = InformationSuplimentaireModel(sequelize);
const EmailClient = EmailClientModel(sequelize);
const SoldeAvanceClient = SoldeAvanceClientModel(sequelize);

// Relations Client -> TelephoneClient
Client.hasMany(TelephoneClient, { foreignKey: 'client_id', as: 'telephones' });
TelephoneClient.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

// Relations Client -> AddressClient (adresses)
Client.hasMany(AddressClient, { foreignKey: 'client_id', as: 'adresses' });
AddressClient.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

Client.hasMany(InformationSuplimentaire, { foreignKey: 'client_id', as: 'informations' });
InformationSuplimentaire.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

// Relations Client -> EmailClient
Client.hasMany(EmailClient, { foreignKey: 'client_id', as: 'emails' });
EmailClient.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

Client.hasMany(SoldeAvanceClient, { foreignKey: 'client_id', as: 'soldesAvance' });
SoldeAvanceClient.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

module.exports = {
    sequelize,
    Client,
    TelephoneClient,
    AddressClient,
    InformationSuplimentaire,
    EmailClient,
    SoldeAvanceClient,
};