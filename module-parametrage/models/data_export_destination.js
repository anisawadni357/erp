const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('DataExportDestination', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: { type: DataTypes.INTEGER, allowNull: false },
        table_db_id: { type: DataTypes.INTEGER, allowNull: true },
        table_db: { type: DataTypes.STRING(255), allowNull: false },
        export_format_id: { type: DataTypes.INTEGER, allowNull: false },
        type_destination: { type: DataTypes.STRING(64), allowNull: false },
        config_json: { type: DataTypes.JSON, allowNull: true }
    }, {
        tableName: 'data_export_destination',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
};
