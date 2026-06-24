const { ParamTable, CoordinateParam } = require('../models');
const { requireScope } = require('../utils/scope');

async function assertParamTableInScope(param_table_id, scope) {
    return ParamTable.findOne({
        where: {
            id: param_table_id,
            station_id: scope.station_id,
            user_id: scope.user_id
        }
    });
}

function readEntity(req) {
    const q = req.query;
    let entity_type = q.entity_type;
    let entity_id = q.entity_id;
    if ((!entity_type || entity_type === '') && q.product_id !== undefined && q.product_id !== '') {
        entity_type = 'product';
        entity_id = q.product_id;
    }
    const et = entity_type != null ? String(entity_type).trim() : '';
    const eid = entity_id !== undefined && entity_id !== null && String(entity_id).trim() !== ''
        ? parseInt(entity_id, 10)
        : NaN;
    return { entity_type: et, entity_id: eid };
}

async function getParamValues(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const { entity_type, entity_id } = readEntity(req);
    if (!entity_type || !Number.isInteger(entity_id) || entity_id < 1) {
        return res.status(400).json({
            error: 'entity_type et entity_id sont requis (ou product_id pour compatibilité)'
        });
    }

    try {
        const rows = await CoordinateParam.findAll({
            where: {
                station_id: scope.station_id,
                entity_type,
                entity_id
            },
            include: [{
                model: ParamTable,
                as: 'param_table',
                where: {
                    station_id: scope.station_id,
                    user_id: scope.user_id
                },
                required: true
            }],
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('getParamValues', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function putParamValues(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const body = req.body || {};
    let entity_type = body.entity_type;
    let entity_id = body.entity_id;
    if ((!entity_type || String(entity_type).trim() === '') && body.product_id != null) {
        entity_type = 'product';
        entity_id = body.product_id;
    }
    entity_type = entity_type != null ? String(entity_type).trim() : '';
    const entity_id_num = parseInt(entity_id, 10);

    if (!entity_type || !Number.isInteger(entity_id_num) || entity_id_num < 1) {
        return res.status(400).json({
            error: 'entity_type et entity_id sont requis dans le corps (ou product_id pour compatibilité)'
        });
    }

    const values = body.values;
    if (!Array.isArray(values) || values.length === 0) {
        return res.status(400).json({ error: 'values doit être un tableau non vide' });
    }

    try {
        const out = [];
        for (const item of values) {
            const ptId = parseInt(item.param_table_id, 10);
            if (!Number.isInteger(ptId) || ptId < 1) {
                return res.status(400).json({ error: 'param_table_id invalide dans values' });
            }
            const parent = await assertParamTableInScope(ptId, scope);
            if (!parent) {
                return res.status(404).json({ error: `param_table ${ptId} introuvable pour ce périmètre` });
            }

            const [row, created] = await CoordinateParam.findOrCreate({
                where: {
                    param_table_id: ptId,
                    station_id: scope.station_id,
                    entity_type,
                    entity_id: entity_id_num
                },
                defaults: {
                    param_table_id: ptId,
                    station_id: scope.station_id,
                    entity_type,
                    entity_id: entity_id_num,
                    valeur: item.valeur != null ? String(item.valeur) : null,
                    valeur_json: item.valeur_json !== undefined ? item.valeur_json : null
                }
            });
            if (!created) {
                await row.update({
                    valeur: item.valeur !== undefined
                        ? (item.valeur === null ? null : String(item.valeur))
                        : row.valeur,
                    valeur_json: item.valeur_json !== undefined ? item.valeur_json : row.valeur_json
                });
            }
            out.push(row);
        }

        const fresh = await CoordinateParam.findAll({
            where: {
                id: out.map((r) => r.id)
            },
            include: [{
                model: ParamTable,
                as: 'param_table',
                where: {
                    station_id: scope.station_id,
                    user_id: scope.user_id
                },
                required: true
            }]
        });
        return res.json(fresh);
    } catch (err) {
        console.error('putParamValues', err);
        return res.status(500).json({ error: 'Erreur lors de l’enregistrement', details: err.message });
    }
}

module.exports = { getParamValues, putParamValues };
