const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Entrepot = sequelize.define('Entrepot', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        code: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        nom: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        adresse: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        ville: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        code_postal: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        pays: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        matricule_fiscal: {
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
        etablissement_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'Établissement parent (etablissements.id)'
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
        tableName: 'entrepots',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Entrepot;
};

