const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TelephoneClient = sequelize.define('TelephoneClient', {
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
            type: DataTypes.ENUM('fixe', 'mobile', 'whatsapp'),
            allowNull: false
        },
        num_tel: {
            type: DataTypes.STRING(30),
            allowNull: false,
            validate: { notEmpty: true, len: [3, 30] }
        },
        code_pays: {
            type: DataTypes.STRING(10),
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
        tableName: 'telephone_clients',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return TelephoneClient;
};