const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketCaisseDocumentCommercial = sequelize.define('TicketCaisseDocumentCommercial', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ticket_caisse_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        commercial_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_name_commercial: {
            type: DataTypes.STRING(255),
            allowNull: true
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
        tableName: 'ticket_caisse_document_commercial',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return TicketCaisseDocumentCommercial;
};
