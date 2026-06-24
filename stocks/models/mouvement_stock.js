const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const MouvementStock = sequelize.define('MouvementStock', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID du produit'
        },
        entrepot_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID de l\'entrepôt'
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID station (cohérent avec entrepots.station_id)'
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID utilisateur (cohérent avec entrepots.user_id)'
        },
        entrepot_dest_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'Entrepôt de destination (traçabilité, ex. BON TRANSFERT)'
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            comment: 'Type de mouvement (ex: BON RECEPTION, BON LIVRAISON, AVOIR, BON TRANSFERT, INVENTAIRE)'
        },
        quantite: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Quantité du mouvement'
        },
        stock_avant: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Stock avant le mouvement'
        },
        stock_apres: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Stock après le mouvement'
        },
        date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
            comment: 'Date du mouvement'
        },
        reference_document: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Référence du document associé'
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du document associé'
        },
        statut: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Titre du statut (statut_documents.titre) via documents.statut_id pour document_id'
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
        tableName: 'mouvement_stock',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['product_id'] },
            { fields: ['entrepot_id'] },
            { fields: ['station_id'] },
            { fields: ['user_id'] },
            { fields: ['entrepot_dest_id'] },
            { fields: ['type'] },
            { fields: ['date'] },
            { fields: ['document_id'] },
            { fields: ['statut'] }
        ]
    });

    return MouvementStock;
};
