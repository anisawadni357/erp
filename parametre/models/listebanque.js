const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ListeBanques = sequelize.define('ListeBanques', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },

        nom: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        logo: {
            type: DataTypes.STRING(350),
            allowNull: true,
        }


    }, {
        tableName: 'listebanques',
        timestamps: false,
    });

    return ListeBanques;
};