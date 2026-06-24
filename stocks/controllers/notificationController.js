const { UserNotification } = require('../models');

function pickPositiveInt(v) {
    const n = Number(v);
    return Number.isInteger(n) && n > 0 ? n : null;
}

/** user_id, station_id, client_id : query ou body */
function parseScope(req) {
    const uid = pickPositiveInt(req.query.user_id ?? req.body.user_id);
    const sid = pickPositiveInt(req.query.station_id ?? req.body.station_id);
    const cid = pickPositiveInt(req.query.client_id ?? req.body.client_id);
    return { uid, sid, cid };
}

// POST /api/notifications
exports.create = async (req, res) => {
    try {
        const {
            client_id,
            station_id,
            user_id,
            titre,
            message,
            type = 'alerte',
            lu = false,
            erp_product_id: erpProductId,
            stock_product_id: stockProductId,
            entrepot_id: entrepotId,
            stock_id: stockId
        } = req.body;

        const cid = pickPositiveInt(client_id);
        const sid = pickPositiveInt(station_id);
        const uid = pickPositiveInt(user_id);
        if (!cid || !sid || !uid) {
            return res.status(400).json({
                success: false,
                message: 'client_id, station_id et user_id sont obligatoires (entiers positifs)'
            });
        }
        if (!titre || typeof titre !== 'string') {
            return res.status(400).json({ success: false, message: 'titre est obligatoire' });
        }

        const n = await UserNotification.create({
            client_id: cid,
            station_id: sid,
            user_id: uid,
            titre: titre.trim(),
            message: message != null ? String(message) : null,
            type: String(type || 'alerte'),
            lu: !!lu,
            erp_product_id: erpProductId != null ? Number(erpProductId) : null,
            stock_product_id: stockProductId != null ? Number(stockProductId) : null,
            entrepot_id: entrepotId != null ? Number(entrepotId) : null,
            stock_id: stockId != null ? Number(stockId) : null
        });

        return res.status(201).json({ success: true, data: n });
    } catch (error) {
        console.error('notification create:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// PUT /api/notifications/:id — mise à jour partielle (titre, message, type, lu, ids optionnels)
exports.update = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!id || id <= 0) {
            return res.status(400).json({ success: false, message: 'id invalide' });
        }

        const { uid, sid, cid } = parseScope(req);
        if (!uid || !sid || !cid) {
            return res.status(400).json({
                success: false,
                message: 'user_id, station_id et client_id sont obligatoires (query ou body)'
            });
        }

        const row = await UserNotification.findOne({
            where: { id, user_id: uid, station_id: sid, client_id: cid }
        });
        if (!row) {
            return res.status(404).json({ success: false, message: 'Notification introuvable' });
        }

        const allowed = [
            'titre',
            'message',
            'type',
            'lu',
            'erp_product_id',
            'stock_product_id',
            'entrepot_id',
            'stock_id'
        ];
        const patch = {};
        for (const key of allowed) {
            if (req.body[key] !== undefined) {
                if (key === 'titre' && req.body[key] != null) {
                    patch[key] = String(req.body[key]).trim();
                } else if (key === 'message' && req.body[key] !== undefined) {
                    patch[key] = req.body[key] == null ? null : String(req.body[key]);
                } else if (key === 'lu') {
                    patch[key] = !!req.body[key];
                } else if (['erp_product_id', 'stock_product_id', 'entrepot_id', 'stock_id'].includes(key)) {
                    const v = req.body[key];
                    patch[key] = v == null || v === '' ? null : Number(v);
                } else if (key === 'type') {
                    patch[key] = String(req.body[key] || 'alerte');
                }
            }
        }

        if (Object.keys(patch).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Aucun champ à mettre à jour (titre, message, type, lu, erp_product_id, stock_product_id, entrepot_id, stock_id)'
            });
        }

        await row.update(patch);
        return res.status(200).json({ success: true, data: row });
    } catch (error) {
        console.error('notification update:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/notifications?user_id=&station_id=&client_id=&lu=&page=&limit=
exports.list = async (req, res) => {
    try {
        const uid = pickPositiveInt(req.query.user_id);
        const sid = pickPositiveInt(req.query.station_id);
        const cid = pickPositiveInt(req.query.client_id);
        if (!uid || !sid || !cid) {
            return res.status(400).json({
                success: false,
                message: 'user_id, station_id et client_id sont obligatoires en query'
            });
        }

        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 200);
        const offset = (page - 1) * limit;

        const where = {
            user_id: uid,
            station_id: sid,
            client_id: cid
        };
        if (req.query.lu === '0' || req.query.lu === 'false') where.lu = false;
        if (req.query.lu === '1' || req.query.lu === 'true') where.lu = true;

        const { count, rows } = await UserNotification.findAndCountAll({
            where,
            order: [['created_at', 'DESC']],
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: {
                notifications: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit) || 1
                }
            }
        });
    } catch (error) {
        console.error('notification list:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};
