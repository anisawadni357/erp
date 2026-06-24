const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const AjoutLigne = sequelize.define('AjoutLigne', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        contenu_text: {
            type: DataTypes.STRING(500),
            allowNull: true,
            defaultValue: null
        },
        rubrique: {
            type: DataTypes.STRING(500),
            allowNull: true,
            defaultValue: null
        },
        separateur: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
        },
        sous_total: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0
        },
        order: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0
        },
        ligne_document_id: {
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
        tableName: 'ajout_ligne',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return AjoutLigne;
};


