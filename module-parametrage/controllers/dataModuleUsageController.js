const { DataModuleUsage, RefDataModule } = require('../models');
const { requireStationOnly } = require('../utils/scope');
const { resolveModuleIdFromRequest } = require('../utils/moduleResolve');

const BOOL_KEYS = [
    'promo_declenchement', 'promo_exclusion', 'promo_regroupement',
    'tarif_regles', 'tarif_generation_prix', 'reporting_bi', 'reporting_exports',
    'workflow_validations', 'workflow_automatisations', 'recherche_simple', 'recherche_avancee'
];

async function getModuleUsage(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const moduleId = await resolveModuleIdFromRequest(req);
    if (!moduleId) {
        return res.status(400).json({
            error: 'Fournir module_id, module_code ou table_db_id (réf. ref_data_module)'
        });
    }

    try {
        let row = await DataModuleUsage.findOne({
            where: { station_id: scope.station_id, module_id: moduleId },
            include: [{ model: RefDataModule, as: 'module' }]
        });
        if (!row) {
            row = await DataModuleUsage.create({
                station_id: scope.station_id,
                module_id: moduleId
            });
            row = await DataModuleUsage.findByPk(row.id, {
                include: [{ model: RefDataModule, as: 'module' }]
            });
        }
        return res.json(row);
    } catch (err) {
        console.error('getModuleUsage', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function putModuleUsage(req, res) {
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
    for (const k of BOOL_KEYS) {
        if (body[k] !== undefined) {
            patch[k] = Boolean(body[k]);
        }
    }

    try {
        const [row] = await DataModuleUsage.findOrCreate({
            where: { station_id: scope.station_id, module_id: moduleId },
            defaults: {
                station_id: scope.station_id,
                module_id: moduleId
            }
        });
        if (Object.keys(patch).length > 0) {
            await row.update(patch);
        }
        const fresh = await DataModuleUsage.findByPk(row.id, {
            include: [{ model: RefDataModule, as: 'module' }]
        });
        return res.json(fresh);
    } catch (err) {
        console.error('putModuleUsage', err);
        return res.status(500).json({ error: 'Erreur lors de l’enregistrement', details: err.message });
    }
}

module.exports = { getModuleUsage, putModuleUsage };
