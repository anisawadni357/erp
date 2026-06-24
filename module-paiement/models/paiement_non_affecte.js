const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const PaiementNonAffecte = sequelize.define('PaiementNonAffecte', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        paiement_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'paiements',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'ID du paiement associé'
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du document associé'
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            comment: 'Date du paiement non affecté'
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            comment: 'Type de paiement: espece, cheque, virement, traite, avoir'
        },
        numero: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Numéro du paiement (chèque, traite, etc.)'
        },
        montant: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00,
            comment: 'Montant du paiement non affecté'
        },
        reference: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Référence du paiement non affecté'
        },
        action: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'vide',
            comment: 'Action disponible pour ce paiement non affecté'
        }
    }, {
        tableName: 'paiements_non_affectes',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return PaiementNonAffecte;
};


