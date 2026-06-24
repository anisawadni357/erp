const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const SelectParam = sequelize.define('SelectParam', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        libelle: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        code: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        couleur: {
            type: DataTypes.STRING(64),
            allowNull: true
        },
        param_table_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'select_param',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return SelectParam;
};
