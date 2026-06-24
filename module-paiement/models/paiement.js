const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Paiement = sequelize.define('Paiement', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du document associé (référence vers erp_document.documents.id). Relation: 1 document -> n paiements, 1 paiement -> 1 document'
        },
        date_paiement: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        reference: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        montant_total: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        montant_ttc: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        net_a_payer: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        retenue_source: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        Montant_RS: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: 0.00
        },
        avec_timbre_fiscal: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        Taux_RS: {
            type: DataTypes.DECIMAL(10, 4),
            allowNull: true,
            defaultValue: 0.0000
        },
        montant_timbre_fiscal: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: 0.00
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        statut: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'en_attente'
        },
        avoir_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de l\'avoir associé'
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: true,
            comment: 'Type de paiement'
        }
        // Note: paiements_non_affectes sera ajouté dynamiquement après la migration SQL
    }, {
        tableName: 'paiements',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Paiement;
};
