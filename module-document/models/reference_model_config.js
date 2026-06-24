const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ReferenceModelConfig = sequelize.define('ReferenceModelConfig', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        model_type: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            comment: 'Type de modèle (1-5) - une config par modèle pour tous les types de document'
        },
        current_counter: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            comment: 'Compteur actuel pour générer les références'
        },
        prefix: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'FAC',
            comment: 'Préfixe optionnel (ex: FAC)'
        },
        description: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: null,
            comment: 'Description du modèle'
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
        tableName: 'reference_model_config',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [{ unique: true, fields: ['model_type'], name: 'unique_model_type' }]
    });

    return ReferenceModelConfig;
};
