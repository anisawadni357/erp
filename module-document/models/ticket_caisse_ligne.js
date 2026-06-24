const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketCaisseLigne = sequelize.define('TicketCaisseLigne', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ticket_caisse_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        libelle: {
            type: DataTypes.STRING(500),
            allowNull: false,
            validate: { notEmpty: true }
        },
        prix: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        qnt: {
            type: DataTypes.DECIMAL(10, 3),
            allowNull: false,
            defaultValue: 1
        },
        remise: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0
        },
        code_barre: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        couleur: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        taille: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        product_id: {
            type: DataTypes.INTEGER,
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
        tableName: 'ticket_caisse_lignes',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return TicketCaisseLigne;
};
