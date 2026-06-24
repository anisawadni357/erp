const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('DataModuleUsage', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: { type: DataTypes.INTEGER, allowNull: false },
        module_id: { type: DataTypes.INTEGER, allowNull: false },
        promo_declenchement: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        promo_exclusion: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        promo_regroupement: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        tarif_regles: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        tarif_generation_prix: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        reporting_bi: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        reporting_exports: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        workflow_validations: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        workflow_automatisations: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        recherche_simple: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        recherche_avancee: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
    }, {
        tableName: 'data_module_usage',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
};
