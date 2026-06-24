const { Sequelize } = require('sequelize');
require('dotenv').config();

// Connexion à la base de données stocks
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

// Connexion à la base de données document pour récupérer les types de documents et products
const sequelizeDocument = new Sequelize(
    process.env.DB_DOCUMENT_NAME || 'erp_document',
    process.env.DB_USER,
    process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: false,
    }
);

// Base utilisateurs — alignée sur le module client (erp_user / table users). Surcharge : DB_USERS_NAME
const sequelizeUsers = new Sequelize(
    process.env.DB_USERS_NAME || 'erp_user',
    process.env.DB_USER,
    process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: false,
    }
);

// Charger les modèles
const EntrepotModel = require('./entrepots');
const EtablissementModel = require('./etablissement');
const ProductModel = require('./product');
const StockModel = require('./stock');
const MouvementStockModel = require('./mouvement_stock');
const TypeDocumentModel = require('./type_document');
const UserNotificationModel = require('./user_notification');

const Entrepot = EntrepotModel(sequelize);
const Etablissement = EtablissementModel(sequelize);
// Product : table products dans erp_document (liens document / synchro)
const Product = ProductModel(sequelizeDocument);
// Même schéma, base erp_stocks : les IDs utilisés par stock / API passent souvent par cette table
const ProductStocks = ProductModel(sequelize);
const Stock = StockModel(sequelize);
const MouvementStock = MouvementStockModel(sequelize);
const TypeDocument = TypeDocumentModel(sequelizeDocument);
const UserNotification = UserNotificationModel(sequelize);

// Associations Stock
Stock.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Product.hasMany(Stock, { foreignKey: 'product_id', as: 'stocks' });

Stock.belongsTo(Entrepot, { foreignKey: 'entrepot_id', as: 'entrepot' });
Entrepot.hasMany(Stock, { foreignKey: 'entrepot_id', as: 'stocks' });

// Associations MouvementStock
MouvementStock.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Product.hasMany(MouvementStock, { foreignKey: 'product_id', as: 'mouvements_stock' });

MouvementStock.belongsTo(Entrepot, { foreignKey: 'entrepot_id', as: 'entrepot' });
Entrepot.hasMany(MouvementStock, { foreignKey: 'entrepot_id', as: 'mouvements_stock' });

Etablissement.hasMany(Entrepot, { foreignKey: 'etablissement_id', as: 'entrepots' });
Entrepot.belongsTo(Etablissement, { foreignKey: 'etablissement_id', as: 'etablissement' });

module.exports = {
    sequelize,
    sequelizeDocument,
    sequelizeUsers,
    Entrepot,
    Etablissement,
    Product,
    ProductStocks,
    Stock,
    MouvementStock,
    TypeDocument,
    UserNotification,
};