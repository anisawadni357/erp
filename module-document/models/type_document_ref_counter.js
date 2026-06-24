const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TypeDocumentRefCounter = sequelize.define('TypeDocumentRefCounter', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            comment: 'Station ; 0 si non renseigné sur le document'
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type_document_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        ref_counter: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            comment: 'Dernier numéro séquentiel pour ce triplet station / user / type'
        }
    }, {
        tableName: 'type_document_ref_counters',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            {
                unique: true,
                name: 'uk_type_doc_ref_station_user_type',
                fields: ['station_id', 'user_id', 'type_document_id']
            },
            { fields: ['type_document_id'] }
        ]
    });

    return TypeDocumentRefCounter;
};
