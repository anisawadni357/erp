const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Product = sequelize.define('Product', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        type: {
            type: DataTypes.ENUM('matériel', 'service'),
            allowNull: false
        },
        nom: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 255] }
        },
        tva_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        prix_unitaires: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },
        image: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        marque_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        categories_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        unite_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        ref_interne: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        ref_fabricant: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        code_barre: {
            type: DataTypes.STRING(255),
            allowNull: true,
            comment: 'Code-barres unique par station et client (réimport multi-stations du même fichier)'
        },
        couleur: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        taille: {
            type: DataTypes.STRING(255),
            allowNull: true,
            comment: 'Libellé taille (texte)'
        },
        rayon: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        famille: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        sous_famille: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        is_archive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        autoriser_vente_stock_vide: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        result_ht: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: 0.00
        },
        result_ttc: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: 0.00
        },
        produit_avec_numero_serie: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        stock: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        quantity: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Quantité en stock (somme de stock.quantity pour tous les entrepôts)'
        },
        valeur_unitaire: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Valeur unitaire moyenne pondérée des achats (factures fournisseur)'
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
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            {
                unique: true,
                name: 'products_station_client_code_barre_unique',
                fields: ['station_id', 'client_id', 'code_barre']
            }
        ]
    });

    return Product;
};
