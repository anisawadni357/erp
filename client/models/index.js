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
const UserModel = require('./users');
const StationModel = require('./stations');

const User = UserModel(sequelize);
const Station = StationModel(sequelize);

// Définir les relations après avoir créé les modèles
User.hasMany(Station, { foreignKey: 'id_user', as: 'stations' });
Station.belongsTo(User, { foreignKey: 'id_user', as: 'user' });

module.exports = {
    sequelize,
    User,
    Station,
};