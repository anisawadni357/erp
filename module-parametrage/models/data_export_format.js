const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('DataExportFormat', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: { type: DataTypes.INTEGER, allowNull: false },
        table_db_id: { type: DataTypes.INTEGER, allowNull: false },
        nom: { type: DataTypes.STRING(255), allowNull: false },
        type: { type: DataTypes.STRING(64), allowNull: false },
        config_json: { type: DataTypes.JSON, allowNull: true },
        actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
    }, {
        tableName: 'data_export_format',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
};
