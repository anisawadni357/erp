const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('DataImportMapping', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        import_format_id: { type: DataTypes.INTEGER, allowNull: false },
        colonne_fichier: { type: DataTypes.STRING(255), allowNull: false },
        champ_cible: { type: DataTypes.STRING(255), allowNull: false },
        transformation: { type: DataTypes.STRING(255), allowNull: true }
    }, {
        tableName: 'data_import_mapping',
        timestamps: false
    });
};
