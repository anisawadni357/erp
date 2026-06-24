const { DataModuleSettings, RefDataModule } = require('../models');
const { requireStationOnly } = require('../utils/scope');
const { resolveModuleIdFromRequest } = require('../utils/moduleResolve');

async function getModuleSettings(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const moduleId = await resolveModuleIdFromRequest(req);
    if (!moduleId) {
        return res.status(400).json({
            error: 'Fournir module_id, module_code ou table_db_id (réf. ref_data_module)'
        });
    }

    try {
        let row = await DataModuleSettings.findOne({
            where: { station_id: scope.station_id, module_id: moduleId },
            include: [{ model: RefDataModule, as: 'module' }]
        });
        if (!row) {
            row = await DataModuleSettings.create({
                station_id: scope.station_id,
                module_id: moduleId,
                champs_perso_actifs: false,
                groupes_actifs: false,
                tags_actifs: false,
                variantes_actives: false,
                max_champs_perso: null,
                historisation: false,
                filtres_avances: false
            });
            row = await DataModuleSettings.findByPk(row.id, {
                include: [{ model: RefDataModule, as: 'module' }]
            });
        }
        return res.json(row);
    } catch (err) {
        console.error('getModuleSettings', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function putModuleSettings(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const moduleId = await resolveModuleIdFromRequest(req);
    if (!moduleId) {
        return res.status(400).json({
            error: 'Fournir module_id, module_code ou table_db_id (réf. ref_data_module)'
        });
    }

    const body = req.body || {};
    const patch = {};
    const boolKeys = [
        'champs_perso_actifs', 'groupes_actifs', 'tags_actifs', 'variantes_actives',
        'historisation', 'filtres_avances'
    ];
    for (const k of boolKeys) {
        if (body[k] !== undefined) {
            patch[k] = Boolean(body[k]);
        }
    }
    if (body.max_champs_perso !== undefined) {
        patch.max_champs_perso = body.max_champs_perso === null ? null : parseInt(body.max_champs_perso, 10);
        if (patch.max_champs_perso !== null && !Number.isInteger(patch.max_champs_perso)) {
            return res.status(400).json({ error: 'max_champs_perso invalide' });
        }
    }

    try {
        const [row] = await DataModuleSettings.findOrCreate({
            where: { station_id: scope.station_id, module_id: moduleId },
            defaults: {
                station_id: scope.station_id,
                module_id: moduleId,
                champs_perso_actifs: false,
                groupes_actifs: false,
                tags_actifs: false,
                variantes_actives: false,
                max_champs_perso: null,
                historisation: false,
                filtres_avances: false
            }
        });
        if (Object.keys(patch).length > 0) {
            await row.update(patch);
        }
        const fresh = await DataModuleSettings.findByPk(row.id, {
            include: [{ model: RefDataModule, as: 'module' }]
        });
        return res.json(fresh);
    } catch (err) {
        console.error('putModuleSettings', err);
        return res.status(500).json({ error: 'Erreur lors de l’enregistrement', details: err.message });
    }
}

module.exports = { getModuleSettings, putModuleSettings };
