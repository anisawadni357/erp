const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketCaisse = sequelize.define('TicketCaisse', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        entrepot_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        caisse_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        client_email: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        client_phone: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            defaultValue: 'ticket_vente'
        },
        origine: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        reglement: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        statut: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        subtotal: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        tva: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        taxe: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        total: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        remise: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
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
        tableName: 'ticket_caisse',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return TicketCaisse;
};
