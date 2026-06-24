const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const AddressClient = sequelize.define('AddressClient', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type: {
            type: DataTypes.ENUM('adresse_fac', 'adresse_li'),
            allowNull: false
        },
        pays: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        region: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        code_postal: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        adresse: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        updated_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'addresses_client',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return AddressClient;
};