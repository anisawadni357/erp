const { Op } = require('sequelize');
const {
    ParamTable,
    CoordinateParam,
    SelectParam,
    sequelize
} = require('../models');
const { requireScope, requireStationOnly, readOptionalUserId } = require('../utils/scope');
const { isValidParamType, resolveStoredParamType, PARAM_TYPES } = require('../utils/paramTypes');
const { writeParamAudit } = require('../utils/audit');
const { snapshotParamField, diffParamFieldAudit } = require('../utils/paramAuditSnapshot');

/** Colonne param_audit_log.objet : libellé lisible, sinon champ_db, sinon id. */
function auditObjetParamField(row) {
    if (!row) return null;
    const lib = row.libelle_champ;
    if (lib != null && String(lib).trim() !== '') {
        return String(lib).trim();
    }
    const ch = row.champ_db;
    if (ch != null && String(ch).trim() !== '') {
        return String(ch).trim();
    }
    return row.id != null ? String(row.id) : null;
}

function boolOrUndef(v, def) {
    if (v === undefined) return def;
    if (v === null) return null;
    if (typeof v === 'boolean') return v;
    if (v === 1 || v === '1' || v === 'true') return true;
    if (v === 0 || v === '0' || v === 'false') return false;
    return def;
}

function parseOrdre(v, def = 0) {
    if (v === undefined || v === null || v === '') return def;
    const n = parseInt(v, 10);
    return Number.isInteger(n) ? n : def;
}

async function assertParamTableInScope(id, scope) {
    return ParamTable.findOne({
        where: {
            id,
            station_id: scope.station_id,
            user_id: scope.user_id
        }
    });
}

async function createParamField(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const body = req.body || {};
    const { table_db_id, champ_db, libelle_champ, type } = body;
    const tId = parseInt(table_db_id, 10);
    if (!Number.isInteger(tId) || tId < 1 || !champ_db) {
        return res.status(400).json({ error: 'table_db_id et champ_db sont obligatoires' });
    }
    if (type !== undefined && type !== null && String(type).trim() !== '' && !isValidParamType(type)) {
        return res.status(400).json({
            error: 'type invalide',
            allowed: PARAM_TYPES,
            legacy_aliases: { varchar: 'texte', double: 'nombre', select: 'liste' }
        });
    }

    const cDb = String(champ_db).trim();

    try {
        const dup = await ParamTable.findOne({
            where: {
                station_id: scope.station_id,
                table_db_id: tId,
                champ_db: cDb
            }
        });
        if (dup) {
            return res.status(409).json({ error: 'champ_db doit être unique pour cette station et cette table_db_id' });
        }

        const row = await ParamTable.create({
            table_db_id: tId,
            champ_db: cDb,
            libelle_champ: libelle_champ != null ? String(libelle_champ).trim() : null,
            type: resolveStoredParamType(type),
            ordre: parseOrdre(body.ordre, 0),
            groupe: body.groupe != null ? String(body.groupe).trim() : null,
            description: body.description != null ? String(body.description) : null,
            placeholder: body.placeholder != null ? String(body.placeholder).trim() : null,
            valeur_defaut: body.valeur_defaut != null ? String(body.valeur_defaut) : null,
            obligatoire: boolOrUndef(body.obligatoire, false),
            actif: boolOrUndef(body.actif, true),
            unique_value: boolOrUndef(body.unique_value, false),
            lecture_seule: boolOrUndef(body.lecture_seule, false),
            utilise_dans: body.utilise_dans != null ? String(body.utilise_dans).trim() : null,
            options_json: body.options_json,
            display_json: body.display_json,
            api_json: body.api_json,
            usage_json: body.usage_json,
            station_id: scope.station_id,
            user_id: scope.user_id
        });

        await writeParamAudit({
            station_id: scope.station_id,
            user_id: scope.user_id,
            table_db_id: tId,
            action: 'CREATE',
            objet: auditObjetParamField(row),
            ancienne_valeur: null,
            nouvelle_valeur: snapshotParamField(row),
            source: 'param-fields'
        });

        return res.status(201).json(row);
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ error: 'champ_db doit être unique pour cette station et cette table_db_id' });
        }
        console.error('createParamField', err);
        return res.status(500).json({ error: 'Erreur lors de la création', details: err.message });
    }
}

async function listParamFields(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const where = {
        station_id: scope.station_id,
        user_id: scope.user_id
    };
    const q = req.query.table_db_id ?? req.query.tableDbId;
    if (q !== undefined && q !== null && String(q).trim() !== '') {
        const n = parseInt(q, 10);
        if (!Number.isInteger(n) || n < 1) return res.status(400).json({ error: 'table_db_id invalide' });
        where.table_db_id = n;
    }

    try {
        const rows = await ParamTable.findAll({
            where,
            order: [['ordre', 'ASC'], ['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listParamFields', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function getParamFieldsByTableDb(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const raw = req.params.table_db_id;
    const table_db_id = raw !== undefined && String(raw).trim() !== '' ? parseInt(raw, 10) : NaN;
    if (!Number.isInteger(table_db_id) || table_db_id < 1) {
        return res.status(400).json({ error: 'table_db_id requis dans l’URL' });
    }

    try {
        const rows = await ParamTable.findAll({
            where: {
                station_id: scope.station_id,
                user_id: scope.user_id,
                table_db_id
            },
            order: [['ordre', 'ASC'], ['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('getParamFieldsByTableDb', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function getParamFieldById(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await assertParamTableInScope(id, scope);
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        return res.json(row);
    } catch (err) {
        console.error('getParamFieldById', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

async function updateParamField(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const body = req.body || {};
    const patch = {};
    if (body.table_db_id !== undefined) {
        const tId = parseInt(body.table_db_id, 10);
        if (!Number.isInteger(tId) || tId < 1) return res.status(400).json({ error: 'table_db_id invalide' });
        patch.table_db_id = tId;
    }
    if (body.champ_db !== undefined) patch.champ_db = String(body.champ_db).trim();
    if (body.libelle_champ !== undefined) patch.libelle_champ = body.libelle_champ === null ? null : String(body.libelle_champ).trim();
    if (body.type !== undefined) {
        if (body.type === null || String(body.type).trim() === '') {
            return res.status(400).json({ error: 'type ne peut pas être vide' });
        }
        if (!isValidParamType(body.type)) {
            return res.status(400).json({
                error: 'type invalide',
                allowed: PARAM_TYPES,
                legacy_aliases: { varchar: 'texte', double: 'nombre', select: 'liste' }
            });
        }
        patch.type = resolveStoredParamType(body.type);
    }
    if (body.ordre !== undefined) patch.ordre = parseOrdre(body.ordre, 0);
    if (body.groupe !== undefined) patch.groupe = body.groupe === null ? null : String(body.groupe).trim();
    if (body.description !== undefined) patch.description = body.description === null ? null : String(body.description);
    if (body.placeholder !== undefined) patch.placeholder = body.placeholder === null ? null : String(body.placeholder).trim();
    if (body.valeur_defaut !== undefined) patch.valeur_defaut = body.valeur_defaut === null ? null : String(body.valeur_defaut);
    if (body.obligatoire !== undefined) patch.obligatoire = boolOrUndef(body.obligatoire, false);
    if (body.actif !== undefined) patch.actif = boolOrUndef(body.actif, true);
    if (body.unique_value !== undefined) patch.unique_value = boolOrUndef(body.unique_value, false);
    if (body.lecture_seule !== undefined) patch.lecture_seule = boolOrUndef(body.lecture_seule, false);
    if (body.utilise_dans !== undefined) patch.utilise_dans = body.utilise_dans === null ? null : String(body.utilise_dans).trim();
    if (body.options_json !== undefined) patch.options_json = body.options_json;
    if (body.display_json !== undefined) patch.display_json = body.display_json;
    if (body.api_json !== undefined) patch.api_json = body.api_json;
    if (body.usage_json !== undefined) patch.usage_json = body.usage_json;

    if (Object.keys(patch).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
    }

    try {
        const row = await assertParamTableInScope(id, scope);
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }

        const beforeSnapshot = row.toJSON();
        const nextTable = patch.table_db_id !== undefined ? patch.table_db_id : row.table_db_id;
        const nextChamp = patch.champ_db !== undefined ? patch.champ_db : row.champ_db;
        if (patch.champ_db !== undefined || patch.table_db_id !== undefined) {
            const conflict = await ParamTable.findOne({
                where: {
                    station_id: scope.station_id,
                    table_db_id: nextTable,
                    champ_db: nextChamp,
                    id: { [Op.ne]: id }
                }
            });
            if (conflict) {
                return res.status(409).json({ error: 'champ_db doit être unique pour cette station et cette table_db_id' });
            }
        }

        await row.update(patch);
        const fresh = await ParamTable.findByPk(id);

        const { ancienne, nouvelle } = diffParamFieldAudit(beforeSnapshot, fresh);

        await writeParamAudit({
            station_id: scope.station_id,
            user_id: scope.user_id,
            table_db_id: fresh.table_db_id,
            action: 'UPDATE',
            objet: auditObjetParamField(fresh),
            ancienne_valeur: ancienne,
            nouvelle_valeur: nouvelle,
            source: 'param-fields'
        });

        return res.json(fresh);
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ error: 'champ_db doit être unique pour cette station et cette table_db_id' });
        }
        console.error('updateParamField', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour', details: err.message });
    }
}

async function deleteParamField(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    try {
        const row = await ParamTable.findOne({
            where: {
                id,
                station_id: scope.station_id
            }
        });
        if (!row) {
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }
        const tableDbDel = row.table_db_id;
        const avantSuppression = snapshotParamField(row);
        const auditUserId = readOptionalUserId(req) ?? row.user_id;
        await row.destroy();

        await writeParamAudit({
            station_id: scope.station_id,
            user_id: auditUserId,
            table_db_id: tableDbDel,
            action: 'DELETE',
            objet: auditObjetParamField(row),
            ancienne_valeur: avantSuppression,
            nouvelle_valeur: null,
            source: 'param-fields'
        });

        return res.status(204).send();
    } catch (err) {
        console.error('deleteParamField', err);
        return res.status(500).json({ error: 'Erreur lors de la suppression', details: err.message });
    }
}

async function duplicateParamField(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ error: 'id invalide' });
    }

    const suffix = `_copy_${Date.now()}`;
    const t = await sequelize.transaction();
    try {
        const orig = await ParamTable.findOne({
            where: {
                id,
                station_id: scope.station_id,
                user_id: scope.user_id
            },
            include: [{ model: SelectParam, as: 'select_params' }],
            transaction: t
        });
        if (!orig) {
            await t.rollback();
            return res.status(404).json({ error: 'Enregistrement non trouvé' });
        }

        let newChamp = `${String(orig.champ_db).trim()}${suffix}`;
        const body = req.body || {};
        if (body.champ_db !== undefined && String(body.champ_db).trim() !== '') {
            newChamp = String(body.champ_db).trim();
        }

        const exists = await ParamTable.findOne({
            where: {
                station_id: scope.station_id,
                table_db_id: orig.table_db_id,
                champ_db: newChamp
            },
            transaction: t
        });
        if (exists) {
            await t.rollback();
            return res.status(409).json({ error: 'champ_db cible déjà utilisé pour cette table' });
        }

        const data = orig.toJSON();
        delete data.id;
        delete data.created_at;
        delete data.updated_at;
        delete data.select_params;
        data.champ_db = newChamp;
        data.libelle_champ = data.libelle_champ ? `${data.libelle_champ} (copie)` : null;

        const copy = await ParamTable.create(data, { transaction: t });

        const sels = orig.select_params || [];
        for (const sp of sels) {
            await SelectParam.create({
                param_table_id: copy.id,
                libelle: sp.libelle,
                code: sp.code != null && String(sp.code).trim() !== '' ? String(sp.code).trim() : null,
                couleur: sp.couleur != null && String(sp.couleur).trim() !== '' ? String(sp.couleur).trim() : null
            }, { transaction: t });
        }

        await writeParamAudit({
            station_id: scope.station_id,
            user_id: scope.user_id,
            table_db_id: copy.table_db_id,
            action: 'DUPLICATE',
            objet: auditObjetParamField(copy),
            ancienne_valeur: { source_id: id, champ_db: orig.champ_db },
            nouvelle_valeur: snapshotParamField(copy),
            source: 'param-fields'
        });

        await t.commit();
        return res.status(201).json(copy);
    } catch (err) {
        await t.rollback();
        console.error('duplicateParamField', err);
        return res.status(500).json({ error: 'Erreur lors de la duplication', details: err.message });
    }
}

async function getParamFieldUsages(req, res) {
    const scope = requireScope(req, res);
    if (!scope) return;

    const fieldId = parseInt(req.params.fieldId, 10);
    if (!Number.isInteger(fieldId) || fieldId < 1) {
        return res.status(400).json({ error: 'fieldId invalide' });
    }

    try {
        const field = await assertParamTableInScope(fieldId, scope);
        if (!field) {
            return res.status(404).json({ error: 'Champ paramétrable introuvable' });
        }

        const rows = await CoordinateParam.findAll({
            where: {
                param_table_id: fieldId,
                station_id: scope.station_id
            },
            order: [['id', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('getParamFieldUsages', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

module.exports = {
    createParamField,
    listParamFields,
    getParamFieldsByTableDb,
    getParamFieldById,
    updateParamField,
    deleteParamField,
    duplicateParamField,
    getParamFieldUsages,
    createParamTable: createParamField,
    listParamTables: listParamFields,
    getParamTablesByTableDb: getParamFieldsByTableDb,
    getParamTableById: getParamFieldById,
    updateParamTable: updateParamField
};
