const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Avoir = sequelize.define('Avoir', {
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
        montant: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00,
            comment: 'Montant de l\'avoir'
        },
        reference: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Référence de l\'avoir'
        },
        action: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'vide',
            comment: 'Action disponible pour cet avoir'
        }
    }, {
        tableName: 'avoirs',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Avoir;
};


