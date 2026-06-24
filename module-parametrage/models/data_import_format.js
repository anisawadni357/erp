const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('DataImportFormat', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: { type: DataTypes.INTEGER, allowNull: false },
        table_db_id: { type: DataTypes.INTEGER, allowNull: false },
        nom: { type: DataTypes.STRING(255), allowNull: false },
        extension: { type: DataTypes.STRING(32), allowNull: true },
        description: { type: DataTypes.TEXT, allowNull: true },
        config_json: { type: DataTypes.JSON, allowNull: true },
        actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
    }, {
        tableName: 'data_import_format',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
};
