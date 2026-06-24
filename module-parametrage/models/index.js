const path = require('path');
const { Sequelize } = require('sequelize');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), override: true });

const dbHost = process.env.DB_HOST === 'localhost' ? '127.0.0.1' : (process.env.DB_HOST || '127.0.0.1');
const dbName = process.env.DB_NAME || 'erp_parametrage';

const sequelize = new Sequelize(
    dbName,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: dbHost,
        port: process.env.DB_PORT || 3307,
        dialect: 'mysql',
        logging: false
    }
);

const ParamTableModel = require('./param_table');
const CoordinateParamModel = require('./coordinate_param');
const SelectParamModel = require('./select_param');
const RefDataModuleModel = require('./ref_data_module');
const DataModuleSettingsModel = require('./data_module_settings');
const DataModuleUsageModel = require('./data_module_usage');
const ParamRuleModel = require('./param_rule');
const ParamAuditLogModel = require('./param_audit_log');
const DataImportFormatModel = require('./data_import_format');
const DataImportMappingModel = require('./data_import_mapping');
const DataExportFormatModel = require('./data_export_format');
const DataExportMappingModel = require('./data_export_mapping');
const DataExportDestinationModel = require('./data_export_destination');

const ParamTable = ParamTableModel(sequelize);
const CoordinateParam = CoordinateParamModel(sequelize);
const SelectParam = SelectParamModel(sequelize);
const RefDataModule = RefDataModuleModel(sequelize);
const DataModuleSettings = DataModuleSettingsModel(sequelize);
const DataModuleUsage = DataModuleUsageModel(sequelize);
const ParamRule = ParamRuleModel(sequelize);
const ParamAuditLog = ParamAuditLogModel(sequelize);
const DataImportFormat = DataImportFormatModel(sequelize);
const DataImportMapping = DataImportMappingModel(sequelize);
const DataExportFormat = DataExportFormatModel(sequelize);
const DataExportMapping = DataExportMappingModel(sequelize);
const DataExportDestination = DataExportDestinationModel(sequelize);

ParamTable.hasMany(CoordinateParam, {
    foreignKey: 'param_table_id',
    as: 'coordinate_params',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
});

CoordinateParam.belongsTo(ParamTable, {
    foreignKey: 'param_table_id',
    as: 'param_table'
});

ParamTable.hasMany(SelectParam, {
    foreignKey: 'param_table_id',
    as: 'select_params',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
});

SelectParam.belongsTo(ParamTable, {
    foreignKey: 'param_table_id',
    as: 'param_table'
});

RefDataModule.hasMany(DataModuleSettings, { foreignKey: 'module_id', as: 'settings' });
DataModuleSettings.belongsTo(RefDataModule, { foreignKey: 'module_id', as: 'module' });

RefDataModule.hasMany(DataModuleUsage, { foreignKey: 'module_id', as: 'usages' });
DataModuleUsage.belongsTo(RefDataModule, { foreignKey: 'module_id', as: 'module' });

DataImportFormat.hasMany(DataImportMapping, { foreignKey: 'import_format_id', as: 'mappings', onDelete: 'CASCADE' });
DataImportMapping.belongsTo(DataImportFormat, { foreignKey: 'import_format_id', as: 'import_format' });

DataExportFormat.hasMany(DataExportMapping, { foreignKey: 'export_format_id', as: 'mappings', onDelete: 'CASCADE' });
DataExportMapping.belongsTo(DataExportFormat, { foreignKey: 'export_format_id', as: 'export_format' });

DataExportFormat.hasMany(DataExportDestination, { foreignKey: 'export_format_id', as: 'destinations', onDelete: 'CASCADE' });
DataExportDestination.belongsTo(DataExportFormat, { foreignKey: 'export_format_id', as: 'export_format' });

module.exports = {
    sequelize,
    ParamTable,
    CoordinateParam,
    SelectParam,
    RefDataModule,
    DataModuleSettings,
    DataModuleUsage,
    ParamRule,
    ParamAuditLog,
    DataImportFormat,
    DataImportMapping,
    DataExportFormat,
    DataExportMapping,
    DataExportDestination
};
