const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ParametrageDoc = sequelize.define('ParametrageDoc', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true
        },
        date_echeance: {
            type: DataTypes.ENUM('jours', 'mois', 'annee'),
            allowNull: true,
            defaultValue: null
        },
        nbr_date: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        color: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: null
        },
        label: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: null
        },
        aff_montant_ttc: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        aff_code_bar: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        aff_date_echeance: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        aff_date_liv: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        aff_montant_total: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        aff_coordonnees: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        reference: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        quantite: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        unite: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        prix_unitaire: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        tva: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        remise: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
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
        tableName: 'parametrage_doc',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return ParametrageDoc;
};

