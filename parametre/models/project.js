const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Projects = sequelize.define('Projects', {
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
        libelle: {
            type: DataTypes.STRING(350),
            allowNull: true,
        },
        statut: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
        },

    }, {
        tableName: 'projects',
        timestamps: false,
    });

    return Projects;
};