const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const AdresseStation = sequelize.define('AdresseStation', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        pays: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        region: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        code_postal: {
            type: DataTypes.STRING(10),
            allowNull: false,
        },
        adresse: {
            type: DataTypes.STRING(250),
            allowNull: false,
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
        }
    }, {
        tableName: 'adresse_station',
        timestamps: false,
    });

    return AdresseStation;
};