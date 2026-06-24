const { DataTypes } = require('sequelize');

// Modèle TypeDocument pour accéder à la table type_documents dans erp_document
module.exports = (sequelize) => {
    const TypeDocument = sequelize.define('TypeDocument', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        titre: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 100] }
        },
        description: {
            type: DataTypes.TEXT,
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
        tableName: 'type_documents',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return TypeDocument;
};
