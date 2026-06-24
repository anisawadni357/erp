const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketCaisseModePaiement = sequelize.define('TicketCaisseModePaiement', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ticket_caisse_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type_mode_paiment_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        montant: {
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
        tableName: 'ticket_caisse_modes_paiement',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return TicketCaisseModePaiement;
};
