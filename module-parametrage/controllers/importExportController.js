const {
    DataImportFormat,
    DataImportMapping,
    DataExportFormat,
    DataExportMapping,
    DataExportDestination,
    RefDataModule,
    sequelize
} = require('../models');
const { requireStationOnly, requireScope } = require('../utils/scope');

async function resolveTableDbIdFromRequest(req) {
    const q = req && req.query != null && typeof req.query === 'object' ? req.query : {};
    const b = req && req.body != null && typeof req.body === 'object' ? req.body : {};
    const src = { ...q, ...b };
    const raw = src.table_db_id ?? src.tableDbId;
    if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
        const n = parseInt(raw, 10);
        if (Number.isInteger(n) && n > 0) return n;
    }
    return null;
}

function applyMappingRow(rowObj, mappings) {
    const out = {};
    for (const m of mappings) {
        const key = m.colonne_fichier;
        const target = m.champ_cible;
        let val = rowObj[key];
        if (m.transformation === 'upper' && typeof val === 'string') {
            val = val.toUpperCase();
        } else if (m.transformation === 'trim' && typeof val === 'string') {
            val = val.trim();
        }
        out[target] = val;
    }
    return out;
}

async function listImportFormats(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const table_db_id = await resolveTableDbIdFromRequest(req);
    if (!table_db_id) return res.status(400).json({ error: 'table_db_id est requis' });

    try {
        const rows = await DataImportFormat.findAll({
            where: {
                station_id: scope.station_id,
                table_db_id
            },
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listImportFormats', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function createImportFormat(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const body = req.body || {};
    const { nom } = body;
    const table_db_id = await resolveTableDbIdFromRequest(req);
    if (!table_db_id || !nom) return res.status(400).json({ error: 'table_db_id et nom sont obligatoires' });

    try {
        const rdm = await RefDataModule.findByPk(table_db_id);
        if (!rdm) return res.status(400).json({ error: 'table_db_id invalide' });
        const row = await DataImportFormat.create({
            station_id: scope.station_id,
            table_db_id,
            nom: String(nom).trim(),
            extension: body.extension != null ? String(body.extension).trim() : null,
            description: body.description != null ? String(body.description) : null,
            config_json: body.config_json,
            actif: body.actif !== undefined ? Boolean(body.actif) : true
        });
        return res.status(201).json(row);
    } catch (err) {
        console.error('createImportFormat', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

async function updateImportFormat(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const patch = {};
    if (body.table_db_id !== undefined) {
        const n = parseInt(body.table_db_id, 10);
        if (!Number.isInteger(n) || n < 1) return res.status(400).json({ error: 'table_db_id invalide' });
        const rdm = await RefDataModule.findByPk(n);
        if (!rdm) return res.status(400).json({ error: 'table_db_id invalide' });
        patch.table_db_id = n;
        patch.table_db = String(rdm.table_db || '').trim();
    }
    if (body.nom !== undefined) patch.nom = String(body.nom).trim();
    if (body.extension !== undefined) patch.extension = body.extension === null ? null : String(body.extension).trim();
    if (body.description !== undefined) patch.description = body.description === null ? null : String(body.description);
    if (body.config_json !== undefined) patch.config_json = body.config_json;
    if (body.actif !== undefined) patch.actif = Boolean(body.actif);

    if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
    }

    try {
        const row = await DataImportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        await row.update(patch);
        return res.json(row);
    } catch (err) {
        console.error('updateImportFormat', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour', details: err.message });
    }
}

/** DELETE /import-formats/:id — station_id et user_id requis (query ou body). */
async function deleteImportFormat(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await DataImportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        await row.destroy();
        return res.status(204).send();
    } catch (err) {
        console.error('deleteImportFormat', err);
        return res.status(500).json({ error: 'Erreur lors de la suppression', details: err.message });
    }
}

async function getImportMapping(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const fmt = await DataImportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format introuvable' });
        }
        const mappings = await DataImportMapping.findAll({
            where: { import_format_id: id },
            order: [['id', 'ASC']]
        });
        return res.json(mappings);
    } catch (err) {
        console.error('getImportMapping', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function putImportMapping(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const mappings = body.mappings;
    if (!Array.isArray(mappings)) {
        return res.status(400).json({ error: 'mappings doit être un tableau' });
    }

    const t = await sequelize.transaction();
    try {
        const fmt = await DataImportFormat.findOne({
            where: { id, station_id: scope.station_id },
            transaction: t
        });
        if (!fmt) {
            await t.rollback();
            return res.status(404).json({ error: 'Format introuvable' });
        }

        await DataImportMapping.destroy({ where: { import_format_id: id }, transaction: t });
        for (const m of mappings) {
            if (!m.colonne_fichier || !m.champ_cible) {
                await t.rollback();
                return res.status(400).json({ error: 'Chaque mapping requiert colonne_fichier et champ_cible' });
            }
            await DataImportMapping.create({
                import_format_id: id,
                colonne_fichier: String(m.colonne_fichier).trim(),
                champ_cible: String(m.champ_cible).trim(),
                transformation: m.transformation != null ? String(m.transformation).trim() : null
            }, { transaction: t });
        }
        await t.commit();
        const rows = await DataImportMapping.findAll({
            where: { import_format_id: id },
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        await t.rollback();
        console.error('putImportMapping', err);
        return res.status(500).json({ error: 'Erreur lors de l’enregistrement', details: err.message });
    }
}

/** POST /import-formats/:id/mapping — crée un mapping (sans remplacer les autres) */
async function postImportMapping(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    if (!body.colonne_fichier || !body.champ_cible) {
        return res.status(400).json({ error: 'colonne_fichier et champ_cible sont requis' });
    }

    try {
        const fmt = await DataImportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format introuvable' });
        }
        const row = await DataImportMapping.create({
            import_format_id: id,
            colonne_fichier: String(body.colonne_fichier).trim(),
            champ_cible: String(body.champ_cible).trim(),
            transformation: body.transformation != null ? String(body.transformation).trim() : null
        });
        return res.status(201).json(row);
    } catch (err) {
        console.error('postImportMapping', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

/** GET /import-mappings/by-import-format/:import_format_id — liste des mappings pour un import_format_id */
async function getImportMappingsByImportFormatId(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const importFormatId = parseInt(req.params.import_format_id, 10);
    if (!Number.isInteger(importFormatId) || importFormatId < 1) {
        return res.status(400).json({ error: 'import_format_id invalide' });
    }

    try {
        const fmt = await DataImportFormat.findOne({ where: { id: importFormatId, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format introuvable' });
        }
        const mappings = await DataImportMapping.findAll({
            where: { import_format_id: importFormatId },
            order: [['id', 'ASC']]
        });
        return res.json(mappings);
    } catch (err) {
        console.error('getImportMappingsByImportFormatId', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function postImportPreview(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const rows = body.rows;
    if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ error: 'rows doit être un tableau non vide' });
    }

    try {
        const fmt = await DataImportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format introuvable' });
        }
        const mappings = await DataImportMapping.findAll({
            where: { import_format_id: id },
            order: [['id', 'ASC']]
        });
        const preview = rows.slice(0, Math.min(rows.length, 50)).map((r) => applyMappingRow(r, mappings));
        return res.json({ format_id: id, count_input: rows.length, preview });
    } catch (err) {
        console.error('postImportPreview', err);
        return res.status(500).json({ error: 'Erreur lors du pré-affichage', details: err.message });
    }
}

async function postImportSimulate(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const rows = body.rows;
    if (!Array.isArray(rows)) {
        return res.status(400).json({ error: 'rows doit être un tableau' });
    }

    try {
        const fmt = await DataImportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format introuvable' });
        }
        const mappings = await DataImportMapping.findAll({ where: { import_format_id: id } });
        const errors = [];
        rows.forEach((r, i) => {
            try {
                applyMappingRow(r, mappings);
            } catch (e) {
                errors.push({ line: i, message: e.message });
            }
        });
        return res.json({
            format_id: id,
            row_count: rows.length,
            mapped_ok: rows.length - errors.length,
            errors
        });
    } catch (err) {
        console.error('postImportSimulate', err);
        return res.status(500).json({ error: 'Erreur lors de la simulation', details: err.message });
    }
}

async function postImportExecute(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const fmt = await DataImportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format introuvable' });
        }
        return res.status(501).json({
            message: 'Import réel non branché : brancher la logique métier (cible table_db_id, upsert, etc.)',
            format_id: id,
            table_db_id: fmt.table_db_id
        });
    } catch (err) {
        console.error('postImportExecute', err);
        return res.status(500).json({ error: 'Erreur', details: err.message });
    }
}

async function listExportFormats(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const table_db_id = await resolveTableDbIdFromRequest(req);
    if (!table_db_id) return res.status(400).json({ error: 'table_db_id (ou table_db) est requis' });

    try {
        const rows = await DataExportFormat.findAll({
            where: {
                station_id: scope.station_id,
                table_db_id
            },
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listExportFormats', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function getExportFormatsByTableDbId(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const raw = req.params.table_db_id;
    const table_db_id = raw !== undefined && String(raw).trim() !== '' ? parseInt(raw, 10) : NaN;
    if (!Number.isInteger(table_db_id) || table_db_id < 1) {
        return res.status(400).json({ error: 'table_db_id invalide' });
    }

    try {
        const rows = await DataExportFormat.findAll({
            where: { station_id: scope.station_id, table_db_id },
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('getExportFormatsByTableDbId', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function createExportFormat(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const body = req.body || {};
    const { nom, type } = body;
    const table_db_id = await resolveTableDbIdFromRequest(req);
    if (!table_db_id || !nom || !type) return res.status(400).json({ error: 'table_db_id (ou table_db), nom et type sont obligatoires' });

    try {
        const rdm = await RefDataModule.findByPk(table_db_id);
        if (!rdm) return res.status(400).json({ error: 'table_db_id invalide' });
        const row = await DataExportFormat.create({
            station_id: scope.station_id,
            table_db_id,
            nom: String(nom).trim(),
            type: String(type).trim(),
            config_json: body.config_json,
            actif: body.actif !== undefined ? Boolean(body.actif) : true
        });
        return res.status(201).json(row);
    } catch (err) {
        console.error('createExportFormat', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

async function getExportFormatById(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await DataExportFormat.findOne({
            where: { id, station_id: scope.station_id },
            include: [
                { model: DataExportMapping, as: 'mappings', separate: true, order: [['ordre', 'ASC'], ['id', 'ASC']] },
                { model: DataExportDestination, as: 'destinations' }
            ]
        });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        return res.json(row);
    } catch (err) {
        console.error('getExportFormatById', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function updateExportFormat(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const patch = {};
    if (body.table_db_id !== undefined) {
        const n = parseInt(body.table_db_id, 10);
        if (!Number.isInteger(n) || n < 1) return res.status(400).json({ error: 'table_db_id invalide' });
        const rdm = await RefDataModule.findByPk(n);
        if (!rdm) return res.status(400).json({ error: 'table_db_id invalide' });
        patch.table_db_id = n;
    }
    if (body.nom !== undefined) patch.nom = String(body.nom).trim();
    if (body.type !== undefined) patch.type = String(body.type).trim();
    if (body.config_json !== undefined) patch.config_json = body.config_json;
    if (body.actif !== undefined) patch.actif = Boolean(body.actif);

    if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
    }

    try {
        const row = await DataExportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        await row.update(patch);
        return res.json(row);
    } catch (err) {
        console.error('updateExportFormat', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour', details: err.message });
    }
}

/** DELETE /export-formats/:id — supprime le format (mappings et destinations en CASCADE côté MySQL).
 * Requis : station_id et user_id (query ou body ; pour DELETE sans corps, utiliser la query string). */
async function deleteExportFormat(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await DataExportFormat.findOne({ where: { id, station_id: scope.station_id } });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        await row.destroy();
        return res.status(204).send();
    } catch (err) {
        console.error('deleteExportFormat', err);
        return res.status(500).json({ error: 'Erreur lors de la suppression', details: err.message });
    }
}

async function listExportDestinations(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const table_db_id = await resolveTableDbIdFromRequest(req);
    if (!table_db_id) return res.status(400).json({ error: 'table_db_id (ou table_db) est requis' });

    const where = {
        station_id: scope.station_id,
        table_db_id
    };
    const eid = req.query.export_format_id;
    if (eid !== undefined && eid !== null && String(eid).trim() !== '') {
        const n = parseInt(eid, 10);
        if (Number.isInteger(n) && n > 0) {
            where.export_format_id = n;
        }
    }

    try {
        const rows = await DataExportDestination.findAll({
            where,
            order: [['id', 'ASC']],
            include: [{ model: DataExportFormat, as: 'export_format' }]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listExportDestinations', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function updateExportDestination(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const patch = {};
    if (body.table_db_id !== undefined) {
        const n = parseInt(body.table_db_id, 10);
        if (!Number.isInteger(n) || n < 1) return res.status(400).json({ error: 'table_db_id invalide' });
        const rdm = await RefDataModule.findByPk(n);
        if (!rdm) return res.status(400).json({ error: 'table_db_id invalide' });
        patch.table_db_id = n;
        patch.table_db = String(rdm.table_db || '').trim();
    }
    if (body.export_format_id !== undefined) patch.export_format_id = parseInt(body.export_format_id, 10);
    if (body.type_destination !== undefined) patch.type_destination = String(body.type_destination).trim();
    if (body.config_json !== undefined) patch.config_json = body.config_json;

    if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
    }

    try {
        const row = await DataExportDestination.findOne({ where: { id, station_id: scope.station_id } });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        if (patch.export_format_id !== undefined) {
            const fmt = await DataExportFormat.findOne({
                where: { id: patch.export_format_id, station_id: scope.station_id }
            });
            if (!fmt) {
                return res.status(400).json({ error: 'export_format_id invalide pour cette station' });
            }
        }
        await row.update(patch);
        const fresh = await DataExportDestination.findByPk(id, {
            include: [{ model: DataExportFormat, as: 'export_format' }]
        });
        return res.json(fresh);
    } catch (err) {
        console.error('updateExportDestination', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour', details: err.message });
    }
}

async function postExportTest(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await DataExportFormat.findOne({
            where: { id, station_id: scope.station_id },
            include: [
                { model: DataExportMapping, as: 'mappings', separate: true, order: [['ordre', 'ASC'], ['id', 'ASC']] },
                { model: DataExportDestination, as: 'destinations' }
            ]
        });
        if (!row) {
            return res.status(404).json({ error: 'Format d’export introuvable' });
        }
        return res.json({
            ok: true,
            format: row.toJSON(),
            message: 'Test factice : valider la config_json et les destinations côté intégration'
        });
    } catch (err) {
        console.error('postExportTest', err);
        return res.status(500).json({ error: 'Erreur', details: err.message });
    }
}

/** GET /export-formats/:id/mapping — liste des mappings pour un format d’export */
async function getExportMappings(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const formatId = parseInt(req.params.id, 10);
    if (!Number.isInteger(formatId) || formatId < 1) {
        return res.status(400).json({ error: 'id format invalide' });
    }

    try {
        const fmt = await DataExportFormat.findOne({ where: { id: formatId, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format d’export introuvable' });
        }
        const mappings = await DataExportMapping.findAll({
            where: { export_format_id: formatId },
            order: [['ordre', 'ASC'], ['id', 'ASC']]
        });
        return res.json(mappings);
    } catch (err) {
        console.error('getExportMappings', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

/** GET /export-mappings/by-export-format/:export_format_id — liste des mappings pour un export_format_id */
async function getExportMappingsByExportFormatId(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const exportFormatId = parseInt(req.params.export_format_id, 10);
    if (!Number.isInteger(exportFormatId) || exportFormatId < 1) {
        return res.status(400).json({ error: 'export_format_id invalide' });
    }

    try {
        const fmt = await DataExportFormat.findOne({ where: { id: exportFormatId, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format d’export introuvable' });
        }
        const mappings = await DataExportMapping.findAll({
            where: { export_format_id: exportFormatId },
            order: [['ordre', 'ASC'], ['id', 'ASC']]
        });
        return res.json(mappings);
    } catch (err) {
        console.error('getExportMappingsByExportFormatId', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

/** GET /export-formats/:id/mapping/:mappingId — un mapping */
async function getExportMappingById(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const formatId = parseInt(req.params.id, 10);
    const mappingId = parseInt(req.params.mappingId, 10);
    if (!Number.isInteger(formatId) || formatId < 1 || !Number.isInteger(mappingId) || mappingId < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const fmt = await DataExportFormat.findOne({ where: { id: formatId, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format d’export introuvable' });
        }
        const row = await DataExportMapping.findOne({
            where: { id: mappingId, export_format_id: formatId }
        });
        if (!row) {
            return res.status(404).json({ error: 'Mapping introuvable' });
        }
        return res.json(row);
    } catch (err) {
        console.error('getExportMappingById', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

/** POST /export-formats/:id/mapping — crée un mapping (sans remplacer les autres) */
async function postExportMapping(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const formatId = parseInt(req.params.id, 10);
    if (!Number.isInteger(formatId) || formatId < 1) {
        return res.status(400).json({ error: 'id format invalide' });
    }

    const body = req.body || {};
    if (!body.champ_source || !body.colonne_fichier) {
        return res.status(400).json({ error: 'champ_source et colonne_fichier sont requis' });
    }

    let ordre = 0;
    if (body.ordre !== undefined && body.ordre !== null && String(body.ordre).trim() !== '') {
        const n = parseInt(body.ordre, 10);
        if (!Number.isInteger(n)) {
            return res.status(400).json({ error: 'ordre doit être un entier' });
        }
        ordre = n;
    }

    try {
        const fmt = await DataExportFormat.findOne({ where: { id: formatId, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format d’export introuvable' });
        }
        const row = await DataExportMapping.create({
            export_format_id: formatId,
            champ_source: String(body.champ_source).trim(),
            colonne_fichier: String(body.colonne_fichier).trim(),
            transformation: body.transformation != null ? String(body.transformation).trim() : null,
            ordre
        });
        return res.status(201).json(row);
    } catch (err) {
        console.error('postExportMapping', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

/** PUT /export-formats/:id/mapping — remplace tous les mappings (body: { mappings: [...] }) */
async function putExportMapping(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const formatId = parseInt(req.params.id, 10);
    if (!Number.isInteger(formatId) || formatId < 1) {
        return res.status(400).json({ error: 'id format invalide' });
    }

    const body = req.body || {};
    const mappings = body.mappings;
    if (!Array.isArray(mappings)) {
        return res.status(400).json({ error: 'mappings doit être un tableau' });
    }

    const t = await sequelize.transaction();
    try {
        const fmt = await DataExportFormat.findOne({
            where: { id: formatId, station_id: scope.station_id },
            transaction: t
        });
        if (!fmt) {
            await t.rollback();
            return res.status(404).json({ error: 'Format d’export introuvable' });
        }

        await DataExportMapping.destroy({ where: { export_format_id: formatId }, transaction: t });
        for (const m of mappings) {
            if (!m.champ_source || !m.colonne_fichier) {
                await t.rollback();
                return res.status(400).json({ error: 'Chaque mapping requiert champ_source et colonne_fichier' });
            }
            let ordre = 0;
            if (m.ordre !== undefined && m.ordre !== null && String(m.ordre).trim() !== '') {
                const n = parseInt(m.ordre, 10);
                if (!Number.isInteger(n)) {
                    await t.rollback();
                    return res.status(400).json({ error: 'ordre doit être un entier' });
                }
                ordre = n;
            }
            await DataExportMapping.create({
                export_format_id: formatId,
                champ_source: String(m.champ_source).trim(),
                colonne_fichier: String(m.colonne_fichier).trim(),
                transformation: m.transformation != null ? String(m.transformation).trim() : null,
                ordre
            }, { transaction: t });
        }
        await t.commit();
        const rows = await DataExportMapping.findAll({
            where: { export_format_id: formatId },
            order: [['ordre', 'ASC'], ['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        await t.rollback();
        console.error('putExportMapping', err);
        return res.status(500).json({ error: 'Erreur lors de l’enregistrement', details: err.message });
    }
}

/** DELETE /export-formats/:id/mapping/:mappingId — supprime un mapping (station_id et user_id requis). */
async function deleteExportMapping(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const formatId = parseInt(req.params.id, 10);
    const mappingId = parseInt(req.params.mappingId, 10);
    if (!Number.isInteger(formatId) || formatId < 1 || !Number.isInteger(mappingId) || mappingId < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const fmt = await DataExportFormat.findOne({ where: { id: formatId, station_id: scope.station_id } });
        if (!fmt) {
            return res.status(404).json({ error: 'Format d’export introuvable' });
        }
        const deleted = await DataExportMapping.destroy({
            where: { id: mappingId, export_format_id: formatId }
        });
        if (deleted === 0) {
            return res.status(404).json({ error: 'Mapping introuvable' });
        }
        return res.status(204).send();
    } catch (err) {
        console.error('deleteExportMapping', err);
        return res.status(500).json({ error: 'Erreur lors de la suppression', details: err.message });
    }
}

module.exports = {
    listImportFormats,
    createImportFormat,
    updateImportFormat,
    deleteImportFormat,
    getImportMapping,
    postImportMapping,
    putImportMapping,
    getImportMappingsByImportFormatId,
    postImportPreview,
    postImportSimulate,
    postImportExecute,
    listExportFormats,
    getExportFormatsByTableDbId,
    createExportFormat,
    getExportFormatById,
    updateExportFormat,
    deleteExportFormat,
    listExportDestinations,
    updateExportDestination,
    postExportTest,
    getExportMappings,
    getExportMappingsByExportFormatId,
    getExportMappingById,
    postExportMapping,
    putExportMapping,
    deleteExportMapping
};
