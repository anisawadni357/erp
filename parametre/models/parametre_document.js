const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ParametreDocument = sequelize.define('ParametreDocument', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
            unique: true
        },
        modele: {
            type: DataTypes.TINYINT(1),
            allowNull: false,
            defaultValue: 1,
            validate: { isIn: [[1, 2]] }
        },
        langue: {
            type: DataTypes.ENUM('francais', 'anglais', 'arabe'),
            allowNull: false,
            defaultValue: 'francais'
        },
        active_bon_liv: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        image_cachet: {
            type: DataTypes.TEXT('long'),
            allowNull: true
        },
        modele_reference: {
            type: DataTypes.INTEGER(11),
            allowNull: true,
            comment: 'ID reference_model_config (module document)'
        },
        document_category: {
            type: DataTypes.ENUM('vente', 'achat'),
            allowNull: false,
            defaultValue: 'vente'
        },
        prix_achat_produit: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        base_calcul_prix_achat: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    }, {
        tableName: 'parametre_document',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return ParametreDocument;
};
