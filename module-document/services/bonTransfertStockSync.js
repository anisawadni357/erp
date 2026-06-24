const http = require('http');
const https = require('https');

function postJson(urlString, body) {
    return new Promise((resolve, reject) => {
        const url = new URL(urlString);
        const isHttps = url.protocol === 'https:';
        const lib = isHttps ? https : http;
        const data = JSON.stringify(body);
        const opts = {
            hostname: url.hostname,
            port: url.port || (isHttps ? 443 : 80),
            path: `${url.pathname}${url.search}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };
        const req = lib.request(opts, (res) => {
            let raw = '';
            res.on('data', (c) => {
                raw += c;
            });
            res.on('end', () => {
                let json = {};
                try {
                    json = raw ? JSON.parse(raw) : {};
                } catch (_) {
                    json = { raw };
                }
                resolve({ statusCode: res.statusCode, json });
            });
        });
        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

/**
 * Après création d'un document BON TRANSFERT : crée un mouvement_stock par ligne produit (service stocks).
 * Configurez STOCKS_SERVICE_URL (ex. http://127.0.0.1:3008) si le service stocks n'est pas sur localhost:3008.
 */
async function syncBonTransfertMouvementsStock(params) {
    const {
        typeTitre,
        isBrouillon,
        lignes_document,
        documentId,
        refExterne,
        date,
        entrepot_id,
        entrepot_dest_id,
        station_id,
        user_id,
        station_id_sortie,
        user_id_sortie,
        station_id_entree,
        user_id_entree
    } = params;

    if (typeTitre !== 'BON TRANSFERT' || isBrouillon) {
        return { skipped: true };
    }
    if (!entrepot_id || !entrepot_dest_id) {
        console.warn('[bonTransfertStockSync] entrepot_id ou entrepot_dest_id manquant, mouvements non créés');
        return { skipped: true, reason: 'missing_entrepots' };
    }

    const baseUrl = (
        process.env.STOCKS_SERVICE_URL ||
        process.env.STOCKS_API_URL ||
        'http://127.0.0.1:3008'
    ).replace(/\/$/, '');
    const transferUrl = `${baseUrl}/api/stock/transfer`;

    const lignes = Array.isArray(lignes_document) ? lignes_document : [];
    const results = [];

    for (const ligne of lignes) {
        const productId = ligne.product_id;
        const qnt = ligne.qnt != null ? ligne.qnt : ligne.quantity;
        if (!productId || qnt == null || Number(qnt) <= 0) continue;

        const dateIso = date ? new Date(date).toISOString() : new Date().toISOString();
        const q = Number(qnt);
        // API transfert : met à jour les 2 stocks et crée 2 mouvements du MEME type BON TRANSFERT
        const transferPayload = {
            entrepot_initial_id: Number(entrepot_id),
            entrepot_dest_id: Number(entrepot_dest_id),
            product_id: Number(productId),
            quantity: q,
            reference_document: refExterne || null,
            document_id: documentId,
            date: dateIso
        };
        if (station_id != null && station_id !== '') transferPayload.station_id = Number(station_id);
        if (user_id != null && user_id !== '') transferPayload.user_id = Number(user_id);
        if (station_id_sortie != null && station_id_sortie !== '') {
            transferPayload.station_id_sortie = Number(station_id_sortie);
        }
        if (user_id_sortie != null && user_id_sortie !== '') {
            transferPayload.user_id_sortie = Number(user_id_sortie);
        }
        if (station_id_entree != null && station_id_entree !== '') {
            transferPayload.station_id_entree = Number(station_id_entree);
        }
        if (user_id_entree != null && user_id_entree !== '') {
            transferPayload.user_id_entree = Number(user_id_entree);
        }

        try {
            const trx = await postJson(transferUrl, transferPayload);
            if (trx.statusCode < 200 || trx.statusCode >= 300 || trx.json.success === false) {
                console.error('[bonTransfertStockSync] Échec transfert:', trx.statusCode, trx.json);
                results.push({ product_id: productId, ok: false, error: trx.json });
            } else {
                results.push({ product_id: productId, ok: true });
            }
        } catch (e) {
            console.error('[bonTransfertStockSync] Erreur HTTP:', e.message);
            results.push({ product_id: productId, ok: false, error: e.message });
        }
    }

    return { skipped: false, results };
}

module.exports = { syncBonTransfertMouvementsStock };
