const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const InformationSuplimentaire = sequelize.define('InformationSuplimentaire', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        encours_atorise: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 255] }
        },
        prix_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type_date: {
            type: DataTypes.ENUM('jours', 'mois', 'annee'),
            allowNull: false
        },
        nb_date: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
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
        tableName: 'information_suplimentaires_product',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return InformationSuplimentaire;
};
