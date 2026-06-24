const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Fornisseur = sequelize.define('Fornisseur', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nom_entreprise: {
            type: DataTypes.STRING(200),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 200] }
        },
        numero_identification_fiscale: {
            type: DataTypes.STRING(50),
            allowNull: true,
            validate: { len: [0, 50] }
        },
        responsable: {
            type: DataTypes.STRING(100),
            allowNull: true,
            validate: { len: [0, 100] }
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: true,
            validate: { len: [0, 20] }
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
        fournisseur_id: {
            type: DataTypes.INTEGER,
            allowNull: true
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
        tableName: 'fornisseurs',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Fornisseur;
};
