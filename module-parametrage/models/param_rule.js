const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('ParamRule', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: { type: DataTypes.INTEGER, allowNull: false },
        table_db_id: { type: DataTypes.INTEGER, allowNull: false },
        champ_source: { type: DataTypes.STRING(255), allowNull: false },
        operateur: { type: DataTypes.STRING(64), allowNull: false },
        valeur_comparaison: { type: DataTypes.TEXT, allowNull: true },
        action: { type: DataTypes.STRING(64), allowNull: false },
        champ_cible: { type: DataTypes.STRING(255), allowNull: true },
        priorite: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        statut: { type: DataTypes.STRING(32), allowNull: true },
        active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
    }, {
        tableName: 'param_rule',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
};
