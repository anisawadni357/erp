/**
 * Contenu stocké dans param_audit_log (ancienne_valeur / nouvelle_valeur) :
 * pas l’objet Sequelize complet — uniquement les champs métier utiles,
 * sans station_id / user_id / created_at / updated_at.
 * Sur UPDATE : uniquement les attributs qui ont changé (diff).
 */

const AUDIT_STRIP_KEYS = new Set(['station_id', 'user_id', 'created_at', 'updated_at']);

function toPlain(row) {
    if (row == null) return null;
    if (typeof row.get === 'function') {
        return row.get({ plain: true });
    }
    if (typeof row.toJSON === 'function') {
        return row.toJSON();
    }
    return { ...row };
}

/** Instantané « léger » pour CREATE / DELETE / DUPLICATE. */
function snapshotParamField(row) {
    const o = toPlain(row);
    if (!o || typeof o !== 'object') return null;
    const out = {};
    for (const [k, v] of Object.entries(o)) {
        if (AUDIT_STRIP_KEYS.has(k)) continue;
        if (k === 'select_params') continue;
        out[k] = v;
    }
    return out;
}

/** Pour UPDATE : seulement les clés dont la valeur a changé. */
function diffParamFieldAudit(beforeRow, afterRow) {
    const b = snapshotParamField(beforeRow);
    const a = snapshotParamField(afterRow);
    if (!b || !a) {
        return { ancienne: b, nouvelle: a };
    }
    const ancienne = {};
    const nouvelle = {};
    const keys = new Set([...Object.keys(b), ...Object.keys(a)]);
    for (const k of keys) {
        const vb = b[k];
        const va = a[k];
        if (JSON.stringify(vb) !== JSON.stringify(va)) {
            ancienne[k] = vb;
            nouvelle[k] = va;
        }
    }
    return { ancienne, nouvelle };
}

module.exports = {
    AUDIT_STRIP_KEYS,
    snapshotParamField,
    diffParamFieldAudit
};
