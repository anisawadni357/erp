const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TelephoneStation = sequelize.define('TelephoneStation', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        numero: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        type: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: true,
            comment: 'ID de la station (pour compatibilité avec l\'existant)'
        },
        coordonnees_station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: true,
            comment: 'ID des coordonnées de la station (nouvelle structure)'
        }
    }, {
        tableName: 'telephone_station',
        timestamps: false,
    });

    return TelephoneStation;
};