const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Liste = sequelize.define('Liste', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        type: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        nom_gamme: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        descrip: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        updated_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'liste',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Liste;
};
