const { ParamRule } = require('../models');
const { requireStationOnly } = require('../utils/scope');

async function listParamRules(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const table_db_id_raw = req.query.table_db_id ?? req.query.tableDbId;
    const table_db_id = table_db_id_raw !== undefined && String(table_db_id_raw).trim() !== '' ? parseInt(table_db_id_raw, 10) : NaN;
    if (!Number.isInteger(table_db_id) || table_db_id < 1) {
        return res.status(400).json({ error: 'table_db_id est requis' });
    }

    try {
        const rows = await ParamRule.findAll({
            where: {
                station_id: scope.station_id,
                table_db_id
            },
            order: [['priorite', 'DESC'], ['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listParamRules', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function getParamRuleById(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await ParamRule.findOne({
            where: { id, station_id: scope.station_id }
        });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        return res.json(row);
    } catch (err) {
        console.error('getParamRuleById', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function createParamRule(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const body = req.body || {};
    const { table_db_id, champ_source, operateur, action } = body;
    const tId = parseInt(table_db_id, 10);
    if (!Number.isInteger(tId) || tId < 1 || !champ_source || !operateur || !action) {
        return res.status(400).json({ error: 'table_db_id, champ_source, operateur et action sont obligatoires' });
    }

    try {
        const row = await ParamRule.create({
            station_id: scope.station_id,
            table_db_id: tId,
            champ_source: String(champ_source).trim(),
            operateur: String(operateur).trim(),
            valeur_comparaison: body.valeur_comparaison != null ? String(body.valeur_comparaison) : null,
            action: String(action).trim(),
            champ_cible: body.champ_cible != null ? String(body.champ_cible).trim() : null,
            priorite: body.priorite !== undefined ? parseInt(body.priorite, 10) || 0 : 0,
            statut: body.statut != null ? String(body.statut).trim() : null,
            active: body.active !== undefined ? Boolean(body.active) : true
        });
        return res.status(201).json(row);
    } catch (err) {
        console.error('createParamRule', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

async function updateParamRule(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const patch = {};
    if (body.table_db_id !== undefined) {
        const tId = parseInt(body.table_db_id, 10);
        if (!Number.isInteger(tId) || tId < 1) {
            return res.status(400).json({ error: 'table_db_id invalide' });
        }
        patch.table_db_id = tId;
    }
    if (body.champ_source !== undefined) patch.champ_source = String(body.champ_source).trim();
    if (body.operateur !== undefined) patch.operateur = String(body.operateur).trim();
    if (body.valeur_comparaison !== undefined) {
        patch.valeur_comparaison = body.valeur_comparaison === null ? null : String(body.valeur_comparaison);
    }
    if (body.action !== undefined) patch.action = String(body.action).trim();
    if (body.champ_cible !== undefined) patch.champ_cible = body.champ_cible === null ? null : String(body.champ_cible).trim();
    if (body.priorite !== undefined) patch.priorite = parseInt(body.priorite, 10) || 0;
    if (body.statut !== undefined) patch.statut = body.statut === null ? null : String(body.statut).trim();
    if (body.active !== undefined) patch.active = Boolean(body.active);

    if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
    }

    try {
        const row = await ParamRule.findOne({ where: { id, station_id: scope.station_id } });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        await row.update(patch);
        return res.json(row);
    } catch (err) {
        console.error('updateParamRule', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour', details: err.message });
    }
}

async function deleteParamRule(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await ParamRule.findOne({ where: { id, station_id: scope.station_id } });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        await row.destroy();
        return res.status(204).send();
    } catch (err) {
        console.error('deleteParamRule', err);
        return res.status(500).json({ error: 'Erreur lors de la suppression', details: err.message });
    }
}

module.exports = {
    listParamRules,
    getParamRuleById,
    createParamRule,
    updateParamRule,
    deleteParamRule
};
