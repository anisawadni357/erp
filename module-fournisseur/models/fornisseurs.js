const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Fornisseur = sequelize.define('Fornisseur', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        civilite: {
            type: DataTypes.ENUM('Homme', 'Femme'),
            allowNull: false
        },
        nom_entreprise: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 255] }
        },
        numero_identification_fiscale: {
            type: DataTypes.STRING(50),
            allowNull: true,
            validate: { len: [0, 50] }
        },
        site_web: {
            type: DataTypes.STRING(255),
            allowNull: true,
            validate: {
                isUrl: true,
                len: [0, 255]
            }
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        identifiant_unique: {
            type: DataTypes.STRING(300),
            allowNull: true,
            validate: { len: [0, 300] }
        },
        is_archive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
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