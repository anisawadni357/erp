const { ParamTable, SelectParam } = require('../models');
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

async function createSelectParam(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const { param_table_id, libelle, code, couleur } = req.body;
    const ptId = parseInt(param_table_id, 10);
    if (!Number.isInteger(ptId) || ptId < 1) {
        return res.status(400).json({ error: 'param_table_id invalide' });
    }
    if (libelle === undefined || libelle === null || String(libelle).trim() === '') {
        return res.status(400).json({ error: 'libelle est obligatoire' });
    }

    try {
        const parent = await assertParamTableInScope(ptId, scope);
        if (!parent) {
            return res.status(404).json({ error: 'param_table introuvable pour cette station / utilisateur' });
        }

        const row = await SelectParam.create({
            param_table_id: ptId,
            libelle: String(libelle).trim(),
            code: code !== undefined && code !== null && String(code).trim() !== '' ? String(code).trim() : null,
            couleur: couleur !== undefined && couleur !== null && String(couleur).trim() !== ''
                ? String(couleur).trim()
                : null
        });
        return res.status(201).json(row);
    } catch (err) {
        console.error('createSelectParam', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

async function listSelectParams(req, res) {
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

        const whereSel = {};
        if (param_table_id !== undefined && param_table_id !== '') {
            const pt = parseInt(param_table_id, 10);
            if (!Number.isInteger(pt) || pt < 1) {
                return res.status(400).json({ error: 'param_table_id de requête invalide' });
            }
            whereSel.param_table_id = pt;
        }

        const rows = await SelectParam.findAll({
            where: Object.keys(whereSel).length ? whereSel : undefined,
            include: [include],
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listSelectParams', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

/** GET /select-params/param-table/:param_table_id — toutes les options select pour un param_table */
async function getSelectParamsByParamTableId(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const paramTableId = parseInt(req.params.param_table_id, 10);
    if (!Number.isInteger(paramTableId) || paramTableId < 1) {
        return res.status(400).json({ error: 'param_table_id invalide' });
    }

    try {
        const parent = await assertParamTableInScope(paramTableId, scope);
        if (!parent) {
            return res.status(404).json({ error: 'param_table introuvable pour cette station / utilisateur' });
        }

        const rows = await SelectParam.findAll({
            where: { param_table_id: paramTableId },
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
        console.error('getSelectParamsByParamTableId', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function getSelectParamById(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await SelectParam.findOne({
            where: { id },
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
        console.error('getSelectParamById', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function updateSelectParam(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const { param_table_id, libelle, code, couleur } = req.body;
    const patch = {};
    if (param_table_id !== undefined) {
        const pt = parseInt(param_table_id, 10);
        if (!Number.isInteger(pt) || pt < 1) {
            return res.status(400).json({ error: 'param_table_id invalide' });
        }
        patch.param_table_id = pt;
    }
    if (libelle !== undefined) {
        if (libelle === null || String(libelle).trim() === '') {
            return res.status(400).json({ error: 'libelle ne peut pas être vide' });
        }
        patch.libelle = String(libelle).trim();
    }
    if (code !== undefined) {
        patch.code = code === null || String(code).trim() === '' ? null : String(code).trim();
    }
    if (couleur !== undefined) {
        patch.couleur = couleur === null || String(couleur).trim() === '' ? null : String(couleur).trim();
    }

    if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
    }

    try {
        const row = await SelectParam.findOne({
            where: { id },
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
        const fresh = await SelectParam.findByPk(row.id, {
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
        console.error('updateSelectParam', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour', details: err.message });
    }
}

module.exports = {
    createSelectParam,
    listSelectParams,
    getSelectParamsByParamTableId,
    getSelectParamById,
    updateSelectParam
};
