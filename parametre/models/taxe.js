const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Taxe = sequelize.define('Taxe', {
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
        label: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        valeur: {
            type: DataTypes.DOUBLE,
            allowNull: true,
        },
        valeur_fixe: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: true
        },
        valeur_pourcentage: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: false
        },
        applique_avant_tva: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: true
        },
        applique_apres_tva: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: false
        },
        applique_tva: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: true
        },
        taxe_applique_sur_produits: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: true
        },


        type: {
            type: DataTypes.STRING,
            allowNull: true,
            validate: {
                isIn: {
                    args: [
                        ['+', '-']
                    ],

                },
            },
        },
        applique_sur_product: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: 0
        },
        applique_sur_tous_document: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        utilisation_tous: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        utilisation_vente: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        utilisation_achat: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },

        statut: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: 1
        },

    }, {
        tableName: 'taxe',
        timestamps: false,
    });

    return Taxe;
};