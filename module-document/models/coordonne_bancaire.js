const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const CoordonneBancaire = sequelize.define('CoordonneBancaire', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nom: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 100] }
        },
        rib: {
            type: DataTypes.STRING(50),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 50] }
        },
        banque: {
            type: DataTypes.STRING(100),
            allowNull: true,
            validate: { len: [0, 100] }
        },
        agence: {
            type: DataTypes.STRING(100),
            allowNull: true,
            validate: { len: [0, 100] }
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
        tableName: 'coordonnees_bancaires',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return CoordonneBancaire;
};
