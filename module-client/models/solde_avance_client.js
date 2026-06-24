const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const SoldeAvanceClient = sequelize.define('SoldeAvanceClient', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID du client'
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID de la station'
        },
        solde_avance: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Solde des avances pour ce client et cette station'
        },
        note_avance: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Note relative aux avances en espèce'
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
        tableName: 'solde_avance_client',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['client_id'] },
            { fields: ['station_id'] },
            { fields: ['solde_avance'] },
            { fields: ['client_id', 'station_id'] }
        ]
    });

    return SoldeAvanceClient;
};
