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

function resolveEntity(body, query) {
    let entity_type = body.entity_type ?? query.entity_type;
    let entity_id = body.entity_id ?? query.entity_id;
    if ((!entity_type || String(entity_type).trim() === '') && (body.product_id != null || query.product_id != null)) {
        entity_type = 'product';
        entity_id = body.product_id ?? query.product_id;
    }
    const et = entity_type != null ? String(entity_type).trim() : '';
    const eidRaw = entity_id !== undefined && entity_id !== null ? parseInt(entity_id, 10) : NaN;
    return { entity_type: et, entity_id: eidRaw };
}

async function createCoordinateParam(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const { param_table_id, valeur, valeur_json } = req.body || {};
    const { entity_type, entity_id } = resolveEntity(req.body || {}, {});

    const ptId = parseInt(param_table_id, 10);
    if (!Number.isInteger(ptId) || ptId < 1) {
        return res.status(400).json({ error: 'param_table_id invalide' });
    }
    if (!entity_type || !Number.isInteger(entity_id) || entity_id < 1) {
        return res.status(400).json({
            error: 'entity_type et entity_id sont obligatoires (ou product_id pour compatibilité)'
        });
    }

    try {
        const parent = await assertParamTableInScope(ptId, scope);
        if (!parent) {
            return res.status(404).json({ error: 'param_table introuvable pour cette station / utilisateur' });
        }

        const row = await CoordinateParam.create({
            param_table_id: ptId,
            station_id: scope.station_id,
            entity_type,
            entity_id,
            valeur: valeur != null ? String(valeur) : null,
            valeur_json: valeur_json !== undefined ? valeur_json : null
        });
        return res.status(201).json(row);
    } catch (err) {
        console.error('createCoordinateParam', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

async function listCoordinateParams(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const { param_table_id } = req.query;
    const whereJoin = {
        station_id: scope.station_id,
        user_id: scope.user_id
    };

    try {
        const include = {
            model: ParamTable,
            as: 'param_table',
            where: whereJoin,
            required: true
        };

        const whereCoord = {
            station_id: scope.station_id
        };
        if (param_table_id !== undefined && param_table_id !== '') {
            const pt = parseInt(param_table_id, 10);
            if (!Number.isInteger(pt) || pt < 1) {
                return res.status(400).json({ error: 'param_table_id de requête invalide' });
            }
            whereCoord.param_table_id = pt;
        }
        const { entity_type, entity_id } = resolveEntity({}, req.query);
        if (entity_type) {
            whereCoord.entity_type = entity_type;
        }
        if (Number.isInteger(entity_id) && entity_id > 0) {
            whereCoord.entity_id = entity_id;
        }
        if (req.query.product_id !== undefined && req.query.product_id !== '') {
            const p = parseInt(req.query.product_id, 10);
            if (Number.isInteger(p) && p > 0) {
                whereCoord.entity_type = 'product';
                whereCoord.entity_id = p;
            }
        }

        const rows = await CoordinateParam.findAll({
            where: whereCoord,
            include: [include],
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listCoordinateParams', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function getCoordinateParamsByParamTableAndProduct(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const ptId = parseInt(req.params.param_table_id, 10);
    const prodId = parseInt(req.params.product_id, 10);
    if (!Number.isInteger(ptId) || ptId < 1) {
        return res.status(400).json({ error: 'param_table_id invalide' });
    }
    if (!Number.isInteger(prodId) || prodId < 1) {
        return res.status(400).json({ error: 'product_id invalide' });
    }

    try {
        const parent = await assertParamTableInScope(ptId, scope);
        if (!parent) {
            return res.status(404).json({ error: 'param_table introuvable pour cette station / utilisateur' });
        }

        const rows = await CoordinateParam.findAll({
            where: {
                param_table_id: ptId,
                station_id: scope.station_id,
                entity_type: 'product',
                entity_id: prodId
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
        console.error('getCoordinateParamsByParamTableAndProduct', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function getCoordinateParamById(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await CoordinateParam.findOne({
            where: { id, station_id: scope.station_id },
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
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        return res.json(row);
    } catch (err) {
        console.error('getCoordinateParamById', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function updateCoordinateParam(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const { param_table_id, valeur, valeur_json } = req.body || {};
    const patch = {};
    if (param_table_id !== undefined) {
        const pt = parseInt(param_table_id, 10);
        if (!Number.isInteger(pt) || pt < 1) {
            return res.status(400).json({ error: 'param_table_id invalide' });
        }
        patch.param_table_id = pt;
    }
    if (req.body.entity_type !== undefined) {
        patch.entity_type = String(req.body.entity_type).trim();
    }
    if (req.body.entity_id !== undefined) {
        const e = parseInt(req.body.entity_id, 10);
        if (!Number.isInteger(e) || e < 1) {
            return res.status(400).json({ error: 'entity_id invalide' });
        }
        patch.entity_id = e;
    }
    if (req.body.product_id !== undefined) {
        const p = parseInt(req.body.product_id, 10);
        if (Number.isInteger(p) && p > 0) {
            patch.entity_type = 'product';
            patch.entity_id = p;
        }
    }
    if (valeur !== undefined) {
        patch.valeur = valeur === null ? null : String(valeur);
    }
    if (valeur_json !== undefined) {
        patch.valeur_json = valeur_json;
    }

    if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
    }

    try {
        const row = await CoordinateParam.findOne({
            where: { id, station_id: scope.station_id },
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
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }

        if (patch.param_table_id !== undefined) {
            const parent = await assertParamTableInScope(patch.param_table_id, scope);
            if (!parent) {
                return res.status(404).json({ error: 'param_table introuvable pour cette station / utilisateur' });
            }
        }

        await row.update(patch);
        const fresh = await CoordinateParam.findByPk(row.id, {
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
        console.error('updateCoordinateParam', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour', details: err.message });
    }
}

module.exports = {
    createCoordinateParam,
    listCoordinateParams,
    getCoordinateParamsByParamTableAndProduct,
    getCoordinateParamById,
    updateCoordinateParam
};
