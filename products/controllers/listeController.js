const { Liste, Product } = require('../models');

function validateContextFields(payload) {
    const errors = [];
    const { station_id, user_id } = payload;

    if (!station_id || !Number.isInteger(Number(station_id)) || Number(station_id) < 1) {
        errors.push('station_id invalide (entier positif requis)');
    }
    if (!user_id || !Number.isInteger(Number(user_id)) || Number(user_id) < 1) {
        errors.push('user_id invalide (entier positif requis)');
    }

    return errors;
}

function validateListePayload(payload) {
    const errors = [];
    const { type, nom_gamme, product_id } = payload;

    if (!type || typeof type !== 'string' || type.trim().length < 1 || type.length > 255) {
        errors.push('type invalide (requis, 1-255 caractères)');
    }
    if (!nom_gamme || typeof nom_gamme !== 'string' || nom_gamme.trim().length < 1 || nom_gamme.length > 255) {
        errors.push('nom_gamme invalide (requis, 1-255 caractères)');
    }
    if (!product_id || !Number.isInteger(Number(product_id)) || Number(product_id) < 1) {
        errors.push('product_id invalide (entier positif requis)');
    }
    if (payload.descrip !== undefined && payload.descrip !== null && typeof payload.descrip !== 'string') {
        errors.push('descrip invalide (texte attendu)');
    }

    return errors;
}

// POST /api/products/liste
async function create(req, res) {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const { type, nom_gamme, descrip, product_id, station_id, user_id } = body;

        const errors = [
            ...validateContextFields({ station_id, user_id }),
            ...validateListePayload({ type, nom_gamme, descrip, product_id })
        ];
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation échouée', errors });
        }

        const product = await Product.findByPk(Number(product_id));
        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Produit avec l'ID ${product_id} introuvable`
            });
        }

        const liste = await Liste.create({
            type: type.trim(),
            nom_gamme: nom_gamme.trim(),
            descrip: descrip != null ? String(descrip) : null,
            product_id: Number(product_id),
            station_id: Number(station_id),
            user_id: Number(user_id)
        });

        return res.status(201).json({
            success: true,
            message: 'Liste créée avec succès',
            liste
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
    }
}

// POST /api/products/liste/bulk
async function createBulk(req, res) {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const { items, station_id, user_id } = body;

        const contextErrors = validateContextFields({ station_id, user_id });
        if (contextErrors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation échouée', errors: contextErrors });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation échouée',
                errors: ['items doit être un tableau non vide']
            });
        }

        const allErrors = [];
        items.forEach((item, index) => {
            const itemErrors = validateListePayload(item);
            itemErrors.forEach((err) => allErrors.push(`items[${index}].${err}`));
        });

        if (allErrors.length > 0) {
            return res.status(400).json({ success: false, message: 'Validation échouée', errors: allErrors });
        }

        const productIds = [...new Set(items.map((item) => Number(item.product_id)))];
        const products = await Product.findAll({ where: { id: productIds } });
        const foundIds = new Set(products.map((p) => p.id));
        const missingIds = productIds.filter((id) => !foundIds.has(id));

        if (missingIds.length > 0) {
            return res.status(404).json({
                success: false,
                message: 'Produit(s) introuvable(s)',
                errors: missingIds.map((id) => `product_id ${id} introuvable`)
            });
        }

        const sid = Number(station_id);
        const uid = Number(user_id);
        const payload = items.map((item) => ({
            type: item.type.trim(),
            nom_gamme: item.nom_gamme.trim(),
            descrip: item.descrip != null ? String(item.descrip) : null,
            product_id: Number(item.product_id),
            station_id: sid,
            user_id: uid
        }));

        const listes = await Liste.bulkCreate(payload);

        return res.status(201).json({
            success: true,
            message: `${listes.length} liste(s) créée(s) avec succès`,
            listes
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
    }
}

module.exports = {
    create,
    createBulk
};
