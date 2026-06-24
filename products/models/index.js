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
const ProductModel = require('./products');
const ListePrixProductModel = require('./liste_prix_product');
const InformationLogistiqueModel = require('./information_logistique');
const EntrepotModel = require('./entrepots');
const TaxesModel = require('./taxes');
const ListeModel = require('./liste');

const Product = ProductModel(sequelize);
const ListePrixProduct = ListePrixProductModel(sequelize);
const InformationLogistique = InformationLogistiqueModel(sequelize);
const Entrepot = EntrepotModel(sequelize);
const Taxes = TaxesModel(sequelize);
const Liste = ListeModel(sequelize);

// Relations Product -> ListePrixProduct
Product.hasMany(ListePrixProduct, { foreignKey: 'product_id', as: 'liste_prix' });
ListePrixProduct.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Relations Product -> InformationLogistique
Product.hasMany(InformationLogistique, { foreignKey: 'product_id', as: 'informations_logistique' });
InformationLogistique.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Relations Product -> Taxes
Product.hasMany(Taxes, { foreignKey: 'product_id', as: 'taxes' });
Taxes.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Relations Product -> Liste
Product.hasMany(Liste, { foreignKey: 'product_id', as: 'listes' });
Liste.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

module.exports = {
    sequelize,
    Product,
    ListePrixProduct,
    InformationLogistique,
    Entrepot,
    Taxes,
    Liste,
};