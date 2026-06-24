const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const RemiseBanqueLigne = sequelize.define('RemiseBanqueLigne', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        remise_banque_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        tresorerie_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de l\'opération de trésorerie associée'
        },
        type_ligne: {
            type: DataTypes.ENUM('cheque', 'traite', 'espece'),
            allowNull: false
        },
        numero: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        montant: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        date_echeance: {
            type: DataTypes.DATE,
            allowNull: true
        },
        porteur: {
            type: DataTypes.STRING(200),
            allowNull: true
        },
        statut: {
            type: DataTypes.ENUM('en_attente', 'valide', 'rejete'),
            allowNull: false,
            defaultValue: 'en_attente'
        },
        date_rejet: {
            type: DataTypes.DATE,
            allowNull: true
        },
        motif_rejet: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Si un chèque revient impayé'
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
        tableName: 'remise_banque_ligne',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['remise_banque_id'] },
            { fields: ['tresorerie_id'] },
            { fields: ['statut'] },
            { fields: ['type_ligne'] }
        ]
    });

    return RemiseBanqueLigne;
};

