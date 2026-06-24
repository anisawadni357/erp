const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Projet = sequelize.define('Projet', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        id_projet: {
            type: DataTypes.STRING(50),
            allowNull: true,
            validate: { len: [0, 50] }
        },
        titre: {
            type: DataTypes.STRING(200),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 200] }
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: false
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
        tableName: 'projets',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Projet;
};
