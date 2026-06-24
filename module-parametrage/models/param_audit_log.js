const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('ParamAuditLog', {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true
        },
        station_id: { type: DataTypes.INTEGER, allowNull: false },
        table_db_id: { type: DataTypes.INTEGER, allowNull: false },
        logged_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        user_id: { type: DataTypes.INTEGER, allowNull: false },
        action: { type: DataTypes.STRING(64), allowNull: false },
        objet: { type: DataTypes.STRING(500), allowNull: true },
        ancienne_valeur: { type: DataTypes.TEXT, allowNull: true },
        nouvelle_valeur: { type: DataTypes.TEXT, allowNull: true },
        source: { type: DataTypes.STRING(255), allowNull: true }
    }, {
        tableName: 'param_audit_log',
        timestamps: false
    });
};
