const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const RemiseBanque = sequelize.define('RemiseBanque', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        numero_remise: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        date_remise: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        date_banque: {
            type: DataTypes.DATE,
            allowNull: false
        },
        montant_total: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        type_remise: {
            type: DataTypes.ENUM('traites', 'cheque', 'espece'),
            allowNull: false
        },
        compte_bancaire_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        banque_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID de la banque (référence vers parametre.banques.id)'
        },
        nom_compte: {
            type: DataTypes.STRING(200),
            allowNull: true
        },
        nom_banque: {
            type: DataTypes.STRING(200),
            allowNull: true
        },
        code_bancaire: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        iban: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        statut: {
            type: DataTypes.ENUM('en_attente', 'valide', 'rejete', 'annule'),
            allowNull: false,
            defaultValue: 'en_attente'
        },
        note: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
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
        tableName: 'remise_banque',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['numero_remise'] },
            { fields: ['statut'] },
            { fields: ['station_id'] },
            { fields: ['date_remise'] },
            { fields: ['banque_id'] }
        ]
    });

    return RemiseBanque;
};

