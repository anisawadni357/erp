const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ListePrixProduct = sequelize.define('ListePrixProduct', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        prix_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        bascul_calcul: {
            type: DataTypes.ENUM('prix_public', 'arbitraires'),
            allowNull: false
        },
        regles: {
            type: DataTypes.ENUM('fixe', 'pourcentage'),
            allowNull: false
        },
        montant: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        result_ttc: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },
        result_ht: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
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
        tableName: 'liste_prix_product',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return ListePrixProduct;
};
