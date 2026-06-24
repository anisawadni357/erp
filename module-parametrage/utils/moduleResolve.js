const { RefDataModule } = require('../models');

/**
 * Résout module_id depuis query ou body : module_id | module_code | table_db_id
 */
async function resolveModuleIdFromRequest(req) {
    const q = req && req.query != null && typeof req.query === 'object' ? req.query : {};
    const b = req && req.body != null && typeof req.body === 'object' ? req.body : {};
    const src = { ...q, ...b };
    const rawId = src.module_id;
    if (rawId !== undefined && rawId !== null && String(rawId).trim() !== '') {
        const module_id = parseInt(rawId, 10);
        if (Number.isInteger(module_id) && module_id > 0) {
            const row = await RefDataModule.findByPk(module_id);
            return row ? row.id : null;
        }
    }
    const code = src.module_code;
    if (code !== undefined && code !== null && String(code).trim() !== '') {
        const row = await RefDataModule.findOne({ where: { code: String(code).trim() } });
        return row ? row.id : null;
    }
    const tableDbId = src.table_db_id ?? src.tableDbId;
    if (tableDbId !== undefined && tableDbId !== null && String(tableDbId).trim() !== '') {
        const module_id = parseInt(tableDbId, 10);
        if (Number.isInteger(module_id) && module_id > 0) {
            const row = await RefDataModule.findByPk(module_id);
            return row ? row.id : null;
        }
    }
    return null;
}

module.exports = { resolveModuleIdFromRequest };
