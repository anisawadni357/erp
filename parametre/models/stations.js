const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Station = sequelize.define('Station', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        client_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
        },
        logo: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        label: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        nom_entreprise: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        matricule_fiscale: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        site_web: {
            type: DataTypes.STRING(250),
            allowNull: true,
        }
    }, {
        tableName: 'stations',
        timestamps: false,
    });

    return Station;
};