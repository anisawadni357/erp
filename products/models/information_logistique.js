const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const InformationLogistique = sequelize.define('InformationLogistique', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        entrepot_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        minimum: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        maximum: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        is_active_alert: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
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
        tableName: 'information_logistique',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return InformationLogistique;
};
