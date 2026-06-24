const { ParamAuditLog } = require('../models');

function stringifyForAudit(v) {
    if (v === undefined) return null;
    if (v === null) return null;
    if (typeof v === 'string') return v;
    try {
        return JSON.stringify(v);
    } catch (e) {
        return String(v);
    }
}

async function writeParamAudit({
    station_id,
    user_id,
    table_db_id,
    action,
    objet,
    ancienne_valeur,
    nouvelle_valeur,
    source
}) {
    return ParamAuditLog.create({
        station_id,
        user_id,
        table_db_id: parseInt(table_db_id, 10),
        action: String(action),
        objet: objet != null ? String(objet) : null,
        ancienne_valeur: stringifyForAudit(ancienne_valeur),
        nouvelle_valeur: stringifyForAudit(nouvelle_valeur),
        source: source != null ? String(source) : null,
        logged_at: new Date()
    });
}

module.exports = { writeParamAudit, stringifyForAudit };
