const { DataTypes } = require('sequelize');

/**
 * Table de liaison many-to-many entre lignes_document et taxe.
 * Une ligne de document peut avoir plusieurs taxes.
 */
module.exports = (sequelize) => {
    const LigneDocumentTaxe = sequelize.define('LigneDocumentTaxe', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        ligne_document_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        taxe_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    }, {
        tableName: 'lignes_document_taxe',
        timestamps: false,
        indexes: [
            { unique: true, fields: ['ligne_document_id', 'taxe_id'] },
            { fields: ['ligne_document_id'] },
            { fields: ['taxe_id'] },
        ],
    });

    return LigneDocumentTaxe;
};
