const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const HistoriqueSolde = sequelize.define('HistoriqueSolde', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        tresorerie_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        solde_tresorerie_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du solde de trésorerie modifié'
        },
        type_solde: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        solde_avant: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        solde_apres: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        montant_mouvement: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        type_mouvement: {
            type: DataTypes.ENUM('debit', 'credit'),
            allowNull: false
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'historique_solde',
        timestamps: false, // Pas de updated_at pour l'historique
        createdAt: 'created_at',
        indexes: [
            { fields: ['tresorerie_id'] },
            { fields: ['solde_tresorerie_id'] },
            { fields: ['type_solde'] },
            { fields: ['created_at'] }
        ]
    });

    return HistoriqueSolde;
};

