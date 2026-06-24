const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Station = sequelize.define('Station', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        label: {
            type: DataTypes.STRING(250),
            allowNull: false,
        },
        logo: {
            type: DataTypes.STRING(450),
            allowNull: true,
        },
        nb_employer: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        id_user: {
            type: DataTypes.INTEGER,
            allowNull: false,
        }
    }, {
        tableName: 'stations',
        timestamps: false,
    });

    return Station;
};