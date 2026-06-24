const { DataTypes } = require('sequelize');

/**
 * Table taxe (même structure que le module parametre) pour le module document.
 * Permet de lier des taxes aux lignes de document via la table lignes_document_taxe.
 */
module.exports = (sequelize) => {
    const Taxe = sequelize.define('Taxe', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        client_id: {
            type: DataTypes.INTEGER(11),
            allowNull: true,
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: true,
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
            defaultValue: true,
        },
        valeur_pourcentage: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false,
        },
        applique_avant_tva: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: true,
        },
        applique_apres_tva: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false,
        },
        taxe_applique_sur_produits: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: true,
        },
        type: {
            type: DataTypes.STRING(10),
            allowNull: true,
        },
        applique_sur_product: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false,
        },
        statut: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: true,
        },
    }, {
        tableName: 'taxe',
        timestamps: false,
    });

    return Taxe;
};
