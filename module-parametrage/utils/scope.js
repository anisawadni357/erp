/**
 * station_id et user_id peuvent venir du query (GET) ou du body (POST/PUT).
 * req.query / req.body peuvent être absents selon le client ou Express.
 */
function safeQueryBody(req) {
    if (!req || typeof req !== 'object') {
        return { q: {}, b: {} };
    }
    const q = req.query != null && typeof req.query === 'object' ? req.query : {};
    const b = req.body != null && typeof req.body === 'object' ? req.body : {};
    return { q, b };
}

function readScope(req) {
    const { q, b } = safeQueryBody(req);
    const stationRaw = q.station_id ?? b.station_id;
    const userRaw = q.user_id ?? b.user_id;
    const station_id = stationRaw !== undefined && stationRaw !== '' ? parseInt(stationRaw, 10) : NaN;
    const user_id = userRaw !== undefined && userRaw !== '' ? parseInt(userRaw, 10) : NaN;
    return { station_id, user_id };
}

/** Périmètre station uniquement (ex. module-settings, module-usage : pas de user_id en base). */
function readStationScope(req) {
    const { q, b } = safeQueryBody(req);
    const stationRaw = q.station_id ?? b.station_id;
    const station_id = stationRaw !== undefined && stationRaw !== '' ? parseInt(stationRaw, 10) : NaN;
    return { station_id };
}

function requireScope(req, res) {
    const { station_id, user_id } = readScope(req);
    if (!Number.isInteger(station_id) || station_id < 1) {
        res.status(400).json({ error: 'station_id requis et doit être un entier positif' });
        return null;
    }
    if (!Number.isInteger(user_id) || user_id < 1) {
        res.status(400).json({ error: 'user_id requis et doit être un entier positif' });
        return null;
    }
    return { station_id, user_id };
}

function requireStationOnly(req, res) {
    const { station_id } = readStationScope(req);
    if (!Number.isInteger(station_id) || station_id < 1) {
        res.status(400).json({ error: 'station_id requis et doit être un entier positif' });
        return null;
    }
    return { station_id };
}

/** user_id optionnel (query / body), ex. audit sur DELETE sans corps. */
function readOptionalUserId(req) {
    const { q, b } = safeQueryBody(req);
    const raw = q.user_id ?? b.user_id;
    if (raw === undefined || raw === null || String(raw).trim() === '') {
        return null;
    }
    const n = parseInt(raw, 10);
    return Number.isInteger(n) && n > 0 ? n : null;
}

module.exports = {
    readScope,
    readStationScope,
    requireScope,
    requireStationOnly,
    readOptionalUserId
};
