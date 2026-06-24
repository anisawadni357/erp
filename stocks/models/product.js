const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Product = sequelize.define('Product', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du produit dans le module product (erp_product.products)'
        },
        ref_interne: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
            comment: 'Référence interne du produit'
        },
        nom: {
            type: DataTypes.STRING(255),
            allowNull: false,
            comment: 'Nom du produit'
        },
        prix_achat: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Prix d\'achat du produit'
        },
        prix_vente: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Prix de vente du produit'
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
        tableName: 'products',
        // Note: La table est maintenant dans erp_document
        // Le modèle doit être instancié avec sequelizeDocument (voir models/index.js)
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['ref_interne'], unique: true },
            { fields: ['nom'] },
            { fields: ['product_id'] }
        ]
    });

    return Product;
};
