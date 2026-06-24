const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const CategorieTresorerie = sequelize.define('CategorieTresorerie', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nom: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        code: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        type_categorie: {
            type: DataTypes.ENUM('depense', 'recette', 'les_deux'),
            allowNull: false,
            defaultValue: 'les_deux'
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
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
        tableName: 'categorie_tresorerie',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['station_id'] },
            { fields: ['type_categorie'] },
            { fields: ['is_active'] }
        ]
    });

    return CategorieTresorerie;
};

