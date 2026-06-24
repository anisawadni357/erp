const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Stock = sequelize.define('Stock', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        entrepot_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID de l\'entrepôt'
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID du produit'
        },
        quantity: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Quantité en stock'
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'Station (traçabilité)'
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'Utilisateur (traçabilité)'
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
        tableName: 'stock',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['entrepot_id'] },
            { fields: ['product_id'] },
            { fields: ['station_id'] },
            { fields: ['user_id'] },
            { 
                fields: ['entrepot_id', 'product_id'],
                unique: true,
                name: 'unique_entrepot_product'
            }
        ]
    });

    return Stock;
};
