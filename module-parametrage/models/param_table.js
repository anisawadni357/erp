const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ParamTable = sequelize.define('ParamTable', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        table_db_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        champ_db: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        libelle_champ: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        type: {
            type: DataTypes.STRING(64),
            allowNull: false,
            defaultValue: 'texte'
        },
        ordre: {
            type: DataTypes.SMALLINT,
            allowNull: false,
            defaultValue: 0
        },
        groupe: { type: DataTypes.STRING(255), allowNull: true },
        description: { type: DataTypes.TEXT, allowNull: true },
        placeholder: { type: DataTypes.STRING(500), allowNull: true },
        valeur_defaut: { type: DataTypes.TEXT, allowNull: true },
        obligatoire: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        unique_value: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        lecture_seule: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        utilise_dans: { type: DataTypes.STRING(500), allowNull: true },
        options_json: { type: DataTypes.JSON, allowNull: true },
        display_json: { type: DataTypes.JSON, allowNull: true },
        api_json: { type: DataTypes.JSON, allowNull: true },
        usage_json: { type: DataTypes.JSON, allowNull: true },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'param_table',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            {
                unique: true,
                fields: ['station_id', 'table_db_id', 'champ_db'],
                name: 'uk_param_table_station_table_champ'
            }
        ]
    });

    return ParamTable;
};
