const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const StatutDocument = sequelize.define('StatutDocument', {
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
        couleur: {
            type: DataTypes.STRING(20),
            allowNull: true,
            defaultValue: '#007bff'
        },
        avoir: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            comment: 'Indique si ce statut correspond à un contexte avoir'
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
        tableName: 'statut_documents',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return StatutDocument;
};
