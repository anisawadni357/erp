const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const UserNotification = sequelize.define('UserNotification', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        titre: {
            type: DataTypes.STRING(255),
            allowNull: false,
            defaultValue: ''
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            defaultValue: 'stock_minimum'
        },
        lu: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        erp_product_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        stock_product_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        entrepot_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        stock_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        }
    }, {
        tableName: 'user_notification',
        timestamps: false,
        createdAt: 'created_at',
        updatedAt: false
    });

    return UserNotification;
};
