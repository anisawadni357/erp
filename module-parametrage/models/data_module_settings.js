const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('DataModuleSettings', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: { type: DataTypes.INTEGER, allowNull: false },
        module_id: { type: DataTypes.INTEGER, allowNull: false },
        champs_perso_actifs: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        groupes_actifs: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        tags_actifs: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        variantes_actives: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        max_champs_perso: { type: DataTypes.INTEGER, allowNull: true },
        historisation: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        filtres_avances: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
    }, {
        tableName: 'data_module_settings',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
};
