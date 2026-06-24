const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('RefDataModule', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        code: {
            type: DataTypes.STRING(32),
            allowNull: false,
            unique: true
        },
        libelle: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        table_db: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        ordre: {
            type: DataTypes.SMALLINT,
            allowNull: false,
            defaultValue: 0
        }
    }, {
        tableName: 'ref_data_module',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
};
