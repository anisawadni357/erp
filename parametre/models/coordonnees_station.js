const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const CoordonneesStation = sequelize.define('CoordonneesStation', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        prenom: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        nom: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        email: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
        }
    }, {
        tableName: 'coordonnees_station',
        timestamps: false,
    });

    return CoordonneesStation;
};

