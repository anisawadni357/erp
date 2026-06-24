const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('DataExportMapping', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        export_format_id: { type: DataTypes.INTEGER, allowNull: false },
        champ_source: { type: DataTypes.STRING(255), allowNull: false },
        colonne_fichier: { type: DataTypes.STRING(255), allowNull: false },
        transformation: { type: DataTypes.STRING(255), allowNull: true },
        ordre: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
    }, {
        tableName: 'data_export_mapping',
        timestamps: false
    });
};
