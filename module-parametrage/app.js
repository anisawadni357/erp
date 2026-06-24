const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config({ path: path.join(__dirname, '.env'), override: true });

let sequelize;
try {
    const models = require('./models');
    sequelize = models.sequelize;
} catch (error) {
    console.error('Erreur chargement modèles:', error);
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3010;

app.use(cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const API = '/api/parametrage';

app.get('/', (req, res) => {
    res.json({
        message: 'Module Paramétrage API',
        base: API,
        endpoints: {
            data_modules: `${API}/data-modules`,
            module_settings: `${API}/module-settings`,
            module_usage: `${API}/module-usage`,
            param_fields: `${API}/param-fields`,
            param_field_types: `${API}/param-field-types`,
            param_values: `${API}/param-values`,
            param_rules: `${API}/param-rules`,
            param_audit_log: `${API}/param-audit-log`,
            import_formats: `${API}/import-formats`,
            export_formats: `${API}/export-formats`,
            export_format_mappings: `${API}/export-formats/:id/mapping`,
            export_formats_by_table_db_id: `${API}/export-formats/by-table/:table_db_id`,
            export_mappings_by_export_format_id: `${API}/export-mappings/by-export-format/:export_format_id`,
            export_destinations: `${API}/export-destinations`,
            legacy_param_tables: `${API}/param-tables`,
            legacy_coordinate_params: `${API}/coordinate-params`,
            legacy_select_params: `${API}/select-params`,
            select_params_by_param_table: `${API}/select-params/param-table/:param_table_id`,
            param_fields_by_table_db_id: `${API}/param-fields/by-table/:table_db_id`,
            legacy_param_tables_by_table_db_id: `${API}/param-tables/by-table/:table_db_id`
        }
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const refDataModuleRoutes = require('./routes/refDataModuleRoutes');
const dataModuleSettingsRoutes = require('./routes/dataModuleSettingsRoutes');
const dataModuleUsageRoutes = require('./routes/dataModuleUsageRoutes');
const paramFieldsRoutes = require('./routes/paramFieldsRoutes');
const paramFieldTypesRoutes = require('./routes/paramFieldTypesRoutes');
const paramValuesRoutes = require('./routes/paramValuesRoutes');
const paramRuleRoutes = require('./routes/paramRuleRoutes');
const paramAuditRoutes = require('./routes/paramAuditRoutes');
const importFormatRoutes = require('./routes/importFormatRoutes');
const exportFormatRoutes = require('./routes/exportFormatRoutes');
const exportDestinationRoutes = require('./routes/exportDestinationRoutes');
const exportMappingRoutes = require('./routes/exportMappingRoutes');
const importMappingRoutes = require('./routes/importMappingRoutes');
const paramTableRoutes = require('./routes/paramTableRoutes');
const coordinateParamRoutes = require('./routes/coordinateParamRoutes');
const selectParamRoutes = require('./routes/selectParamRoutes');

app.use(`${API}/data-modules`, refDataModuleRoutes);
app.use(`${API}/module-settings`, dataModuleSettingsRoutes);
app.use(`${API}/module-usage`, dataModuleUsageRoutes);
app.use(`${API}/param-fields`, paramFieldsRoutes);
app.use(`${API}/param-field-types`, paramFieldTypesRoutes);
app.use(`${API}/param-values`, paramValuesRoutes);
app.use(`${API}/param-rules`, paramRuleRoutes);
app.use(`${API}/param-audit-log`, paramAuditRoutes);
app.use(`${API}/import-formats`, importFormatRoutes);
app.use(`${API}/export-formats`, exportFormatRoutes);
app.use(`${API}/export-destinations`, exportDestinationRoutes);
app.use(`${API}/export-mappings`, exportMappingRoutes);
app.use(`${API}/import-mappings`, importMappingRoutes);
app.use(`${API}/param-tables`, paramTableRoutes);
app.use(`${API}/coordinate-params`, coordinateParamRoutes);
app.use(`${API}/select-params`, selectParamRoutes);

app.use((req, res) => {
    res.status(404).json({
        error: 'Route non trouvée',
        message: `${req.method} ${req.originalUrl}`
    });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        error: 'Erreur interne',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const HOST = process.env.HOST || '0.0.0.0';

sequelize.authenticate()
    .then(() => {
        console.log('Connexion base OK (module-parametrage) — DB:', process.env.DB_NAME || 'erp_parametrage');
        return Promise.resolve();
    })
    .then(() => {
        app.listen(PORT, HOST, () => {
            console.log(`Module paramétrage à l'écoute sur ${HOST}:${PORT}`);
            console.log('  Test local: http://127.0.0.1:' + PORT + '/health');
            console.log('  Schéma : database/create_tables_parametrage.sql ou migrate_parametrage_v2.sql');
        });
    })
    .catch((err) => {
        console.error('Erreur démarrage:', err);
        process.exit(1);
    });

module.exports = app;
