const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const EmailFornisseur = sequelize.define('EmailFornisseur', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        fornisseur_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'fornisseurs',
                key: 'id'
            }
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: { 
                isEmail: true,
                notEmpty: true,
                len: [1, 255]
            }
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
        tableName: 'email_fornisseur',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return EmailFornisseur;
};
