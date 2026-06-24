const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const CoordinateParam = sequelize.define('CoordinateParam', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        param_table_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        entity_type: {
            type: DataTypes.STRING(64),
            allowNull: false
        },
        entity_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        valeur: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        valeur_json: {
            type: DataTypes.JSON,
            allowNull: true
        }
    }, {
        tableName: 'coordinate_param',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return CoordinateParam;
};
