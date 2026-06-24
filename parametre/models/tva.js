const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Tva = sequelize.define('Tva', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        client_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
        },
        station_id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
        },

        valeur: {
            type: DataTypes.DOUBLE,
            allowNull: true,
        },

        type: {
            type: DataTypes.STRING,
            allowNull: true,
            validate: {
                isIn: {
                    args: [
                        ['+', '-']
                    ],

                },
            },
        },


        statut: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            default: 1
        },

    }, {
        tableName: 'tva',
        timestamps: false,
    });

    return Tva;
};