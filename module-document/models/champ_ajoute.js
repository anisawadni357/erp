const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ChampAjoute = sequelize.define('ChampAjoute', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        nom: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 255] }
        },
        valeur: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        ordre: {
            type: DataTypes.INTEGER,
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
        tableName: 'champs_ajoutes',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return ChampAjoute;
};
