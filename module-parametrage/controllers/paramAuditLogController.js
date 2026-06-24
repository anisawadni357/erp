const { Op } = require('sequelize');
const { ParamAuditLog } = require('../models');
const { requireStationOnly } = require('../utils/scope');

async function listParamAuditLog(req, res) {
    const scope = requireStationOnly(req, res);
    if (!scope) return;

    const table_db_id_raw = req.query.table_db_id ?? req.query.tableDbId;
    const table_db_id = table_db_id_raw !== undefined && String(table_db_id_raw).trim() !== '' ? parseInt(table_db_id_raw, 10) : NaN;
    if (!Number.isInteger(table_db_id) || table_db_id < 1) {
        return res.status(400).json({ error: 'table_db_id est requis' });
    }

    const where = {
        station_id: scope.station_id,
        table_db_id
    };

    const uid = req.query.user_id;
    if (uid !== undefined && uid !== null && String(uid).trim() !== '') {
        const n = parseInt(uid, 10);
        if (Number.isInteger(n) && n > 0) {
            where.user_id = n;
        }
    }
    if (req.query.action !== undefined && String(req.query.action).trim() !== '') {
        where.action = String(req.query.action).trim();
    }
    if (req.query.objet !== undefined && String(req.query.objet).trim() !== '') {
        where.objet = { [Op.like]: `%${String(req.query.objet).trim()}%` };
    }

    const date_debut = req.query.date_debut;
    const date_fin = req.query.date_fin;
    if ((date_debut && String(date_debut).trim() !== '') || (date_fin && String(date_fin).trim() !== '')) {
        where.logged_at = {};
        if (date_debut && String(date_debut).trim() !== '') {
            where.logged_at[Op.gte] = new Date(String(date_debut).trim());
        }
        if (date_fin && String(date_fin).trim() !== '') {
            where.logged_at[Op.lte] = new Date(String(date_fin).trim());
        }
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const page_size = Math.min(Math.max(parseInt(req.query.page_size, 10) || 20, 1), 500);
    const offset = (page - 1) * page_size;

    try {
        const { count, rows } = await ParamAuditLog.findAndCountAll({
            where,
            order: [['logged_at', 'DESC'], ['id', 'DESC']],
            limit: page_size,
            offset
        });
        return res.json({
            total: count,
            page,
            page_size,
            items: rows
        });
    } catch (err) {
        console.error('listParamAuditLog', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

module.exports = { listParamAuditLog };
