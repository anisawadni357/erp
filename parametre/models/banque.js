const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Banque = sequelize.define('Banque', {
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
        nom: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        swift: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        designation: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        agence: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        rib: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        logo: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        date_update: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        statut: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: true
        },

    }, {
        tableName: 'Banques',
        timestamps: false,
    });

    return Banque;
};