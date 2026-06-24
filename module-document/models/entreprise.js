const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Entreprise = sequelize.define('Entreprise', {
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
        adresse: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        matricule_fiscale: {
            type: DataTypes.STRING(50),
            allowNull: true,
            validate: { len: [0, 50] }
        },
        telephone: {
            type: DataTypes.STRING(20),
            allowNull: true,
            validate: { len: [0, 20] }
        },
        email: {
            type: DataTypes.STRING(100),
            allowNull: true,
            validate: { 
                isEmail: true,
                len: [0, 100] 
            }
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
        tableName: 'entreprises',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Entreprise;
};
