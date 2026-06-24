const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Client = sequelize.define('Client', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nom_client: {
            type: DataTypes.STRING(200),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 200] }
        },
        identifiant_unique: {
            type: DataTypes.STRING(255),
            allowNull: true,
            unique: true,
            validate: { len: [0, 255] }
        },
        adresse: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        email: {
            type: DataTypes.STRING(100),
            allowNull: true,
            validate: { 
                isEmail: true,
                len: [0, 100] 
            }
        },
        telephone: {
            type: DataTypes.STRING(20),
            allowNull: true,
            validate: { len: [0, 20] }
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        document_id: {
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
        tableName: 'clients_document',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Client;
};
