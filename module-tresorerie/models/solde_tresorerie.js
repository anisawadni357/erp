const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const SoldeTresorerie = sequelize.define('SoldeTresorerie', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        type_solde: {
            type: DataTypes.STRING(50),
            allowNull: false,
            comment: 'Libellé du type de solde (ex. primaire, secondaire, ou autre identifiant métier)'
        },
        montant_total: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        montant_retenue: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        montant_traites: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        montant_cheques: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        montant_espece: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        date_derniere_maj: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW
        },
        dernier_mouvement_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de la dernière transaction qui a modifié ce solde'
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
        tableName: 'solde_tresorerie',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['station_id'] },
            { fields: ['type_solde'] },
            { unique: true, fields: ['station_id', 'type_solde'], name: 'unique_station_type_solde' }
        ]
    });

    return SoldeTresorerie;
};

