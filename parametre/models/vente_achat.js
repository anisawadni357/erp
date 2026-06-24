const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const VenteAchat = sequelize.define('VenteAchat', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true
        },
        parametre_document_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false
        },
        type_document_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
            comment: 'ID type_documents (module document)'
        },
        aff_montant_totaux: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        aff_inf_contact: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        aff_inf: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        aff_courte_desp: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        aff_num_bn_liv: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
        note: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        label: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        couleur: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        date_paiement: {
            type: DataTypes.ENUM('jours', 'mois', 'annee'),
            allowNull: true,
            defaultValue: 'jours'
        },
        nb_date: {
            type: DataTypes.INTEGER(11),
            allowNull: true
        },
        insr_orig_artcl: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        insr_qr_cd: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    }, {
        tableName: 'vente_achat',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return VenteAchat;
};
