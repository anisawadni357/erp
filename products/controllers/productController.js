const { Product, ListePrixProduct, InformationLogistique, Taxes, sequelize } = require('../models');
const axios = require('axios');

// Configuration du service paramètre
const PARAMETRE_SERVICE_URL = process.env.PARAMETRE_SERVICE || 'http://127.0.0.1:4000/api/settings/';

// Fonction utilitaire pour appeler les APIs du service paramètre
async function fetchParametreData(parametreType, id, stationId = null) {
    try {
        let url;

        switch (parametreType) {
            case 'unite':
                url = `${PARAMETRE_SERVICE_URL}unite/id/${id}`;
                break;
            case 'categorie':
                url = `${PARAMETRE_SERVICE_URL}categorie/id/${id}`;
                break;
            case 'marque':
                url = `${PARAMETRE_SERVICE_URL}marque/id/${id}`;
                break;
            case 'taxe':
                url = `${PARAMETRE_SERVICE_URL}taxe/id/${stationId}/${id}`;
                break;
            case 'tva':
                url = `${PARAMETRE_SERVICE_URL}tva/id/${stationId}/${id}`;
                break;
            default:
                return null;
        }

        const response = await axios.get(url, { timeout: 5000 });

        if (response.data.success) {
            return response.data[parametreType];
        }

        return null;
    } catch (error) {
        console.warn(`Erreur lors de la récupération de ${parametreType} ID ${id}:`, error.message);
        return null;
    }
}

/** Ajoute applique_sur_tous_document (défaut true) aux taxes : la colonne peut être absente en base erp_product. */
function normalizeTaxesForApiResponse(taxes) {
    if (!Array.isArray(taxes)) return taxes;
    return taxes.map((tx) => {
        const t = tx && typeof tx.toJSON === 'function' ? tx.toJSON() : { ...tx };
        if (t.applique_sur_tous_document === undefined) {
            t.applique_sur_tous_document = true;
        }
        return t;
    });
}

// Fonction pour enrichir un produit avec les données des paramètres
async function enrichProductWithParametres(product, stationId) {
    const enrichedProduct = product.toJSON ? product.toJSON() : product;

    // Récupérer les données des paramètres en parallèle
    const [unite, categorie, marque, tva] = await Promise.all([
        enrichedProduct.unite_id ? fetchParametreData('unite', enrichedProduct.unite_id) : null,
        enrichedProduct.categories_id ? fetchParametreData('categorie', enrichedProduct.categories_id) : null,
        enrichedProduct.marque_id ? fetchParametreData('marque', enrichedProduct.marque_id) : null,
        enrichedProduct.tva_id ? fetchParametreData('tva', enrichedProduct.tva_id, stationId) : null
    ]);

    // Ajouter les objets enrichis
    enrichedProduct.unite = unite;
    enrichedProduct.categorie = categorie;
    enrichedProduct.marque = marque;
    enrichedProduct.tva = tva;

    if (Array.isArray(enrichedProduct.taxes)) {
        enrichedProduct.taxes = normalizeTaxesForApiResponse(enrichedProduct.taxes);
    }

    return enrichedProduct;
}

// Fonction pour enrichir une liste de produits
async function enrichProductsWithParametres(products, stationId) {
    const enrichedProducts = [];

    for (const product of products) {
        const enrichedProduct = await enrichProductWithParametres(product, stationId);
        enrichedProducts.push(enrichedProduct);
    }

    return enrichedProducts;
}

function toNull(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

function describeSequelizeType(attrDef) {
    if (!attrDef || !attrDef.type) return 'unknown';
    const t = attrDef.type;
    if (t && typeof t.key === 'string') {
        if (Array.isArray(t.values) && t.values.length) {
            return `${t.key}(${t.values.join('|')})`;
        }
        return t.key;
    }
    if (typeof t === 'string') return t;
    if (t && t.constructor && t.constructor.name) return t.constructor.name;
    return 'unknown';
}

/** Valeur par défaut sérialisable pour l’API (ignore NOW(), fonctions, littéraux Sequelize). */
function serializableDefault(def) {
    if (!def || def.defaultValue === undefined) return null;
    const d = def.defaultValue;
    if (typeof d === 'function') return null;
    if (d === null) return null;
    if (typeof d === 'boolean' || typeof d === 'number' || typeof d === 'string') return d;
    if (typeof d === 'object') return null;
    return null;
}

/**
 * GET /api/products/attributes — tous les champs du modèle Product (comme la base d’un GET by id),
 * sans id produit. Décrit aussi ce que getById ajoute (includes + enrichissement paramètre).
 */
async function getProductAttributes(req, res) {
    try {
        const raw = Product.rawAttributes;
        const keys = Object.keys(raw).sort();

        const schema = keys.map((key) => {
            const def = raw[key];
            return {
                key,
                type: describeSequelizeType(def),
                allowNull: def ? def.allowNull !== false : true,
                primaryKey: Boolean(def && def.primaryKey)
            };
        });

        const defaults = {};
        keys.forEach((key) => {
            defaults[key] = serializableDefault(raw[key]);
        });

        return res.status(200).json({
            schema,
            defaults,
            get_by_id: {
                includes: [
                    { association: 'liste_prix', description: 'ListePrixProduct (station_id)' },
                    { association: 'informations_logistique', description: 'InformationLogistique (station_id)' },
                    { association: 'taxes', description: 'Taxes (station_id)' }
                ],
                enriched_from_parametre_service: ['unite', 'categorie', 'marque', 'tva']
            }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

function validateProductPayload(payload, options = {}) {
    const isUpdate = options.isUpdate === true;
    const errors = [];
    const { type, nom, station_id, client_id } = payload;

    if (!isUpdate) {
        if (!type || !['matériel', 'service'].includes(type)) {
            errors.push('type invalide (doit être "matériel" ou "service")');
        }
        if (!nom || typeof nom !== 'string' || nom.length < 1 || nom.length > 255) {
            errors.push('nom invalide (requis, 1-255 caractères)');
        }
    } else {
        if (type !== undefined) {
            if (type === null || !['matériel', 'service'].includes(type)) {
                errors.push('type invalide (doit être "matériel" ou "service")');
            }
        }
        if (nom !== undefined) {
            if (nom === null || typeof nom !== 'string' || nom.length < 1 || nom.length > 255) {
                errors.push('nom invalide (1-255 caractères si fourni)');
            }
        }
    }
    if (!station_id || !Number.isInteger(Number(station_id)) || Number(station_id) < 0) {
        errors.push('station_id invalide (entier positif requis)');
    }
    if (!client_id || !Number.isInteger(Number(client_id)) || Number(client_id) < 0) {
        errors.push('client_id invalide (entier positif requis)');
    }
    if (payload.prix_unitaires != null && (isNaN(Number(payload.prix_unitaires)) || Number(payload.prix_unitaires) < 0)) {
        errors.push('prix_unitaires invalide (doit être un nombre positif)');
    }
    if (payload.tva_id != null && (!Number.isInteger(Number(payload.tva_id)) || Number(payload.tva_id) < 0)) {
        errors.push('tva_id invalide (doit être un entier positif)');
    }
    if (payload.marque_id != null && (!Number.isInteger(Number(payload.marque_id)) || Number(payload.marque_id) < 0)) {
        errors.push('marque_id invalide (doit être un entier positif)');
    }
    if (payload.categories_id != null && (!Number.isInteger(Number(payload.categories_id)) || Number(payload.categories_id) < 0)) {
        errors.push('categories_id invalide (doit être un entier positif)');
    }
    if (payload.unite_id != null && (!Number.isInteger(Number(payload.unite_id)) || Number(payload.unite_id) < 0)) {
        errors.push('unite_id invalide (doit être un entier positif)');
    }
    if (payload.ref_interne != null && (typeof payload.ref_interne !== 'string' || payload.ref_interne.length > 100)) {
        errors.push('ref_interne invalide (max 100 caractères)');
    }
    if (payload.ref_fabricant != null && (typeof payload.ref_fabricant !== 'string' || payload.ref_fabricant.length > 100)) {
        errors.push('ref_fabricant invalide (max 100 caractères)');
    }
    const str255 = ['code_barre', 'couleur', 'taille', 'rayon', 'famille', 'sous_famille'];
    for (const key of str255) {
        if (payload[key] != null && (typeof payload[key] !== 'string' || payload[key].length > 255)) {
            errors.push(`${key} invalide (max 255 caractères)`);
        }
    }
    if (payload.image != null && (typeof payload.image !== 'string' || payload.image.length > 500)) {
        errors.push('image invalide (max 500 caractères)');
    }
    if (payload.autoriser_vente_stock_vide != null && typeof payload.autoriser_vente_stock_vide !== 'boolean') {
        errors.push('autoriser_vente_stock_vide invalide (doit être un booléen)');
    }
    if (payload.result_ht != null && (isNaN(Number(payload.result_ht)) || Number(payload.result_ht) < 0)) {
        errors.push('result_ht invalide (doit être un nombre positif)');
    }
    if (payload.result_ttc != null && (isNaN(Number(payload.result_ttc)) || Number(payload.result_ttc) < 0)) {
        errors.push('result_ttc invalide (doit être un nombre positif)');
    }
    if (payload.produit_avec_numero_serie != null && typeof payload.produit_avec_numero_serie !== 'boolean') {
        errors.push('produit_avec_numero_serie invalide (doit être un booléen)');
    }
    if (payload.stock != null && (!Number.isInteger(Number(payload.stock)) || Number(payload.stock) < 0)) {
        errors.push('stock invalide (doit être un entier positif)');
    }
    if (payload.valeur_unitaire !== undefined) {
        const v = Number(payload.valeur_unitaire);
        if (isNaN(v) || v < 0) {
            errors.push('valeur_unitaire invalide (nombre >= 0 requis)');
        }
    }
    if (payload.quantity !== undefined) {
        const q = Number(payload.quantity);
        if (isNaN(q) || q < 0) {
            errors.push('quantity invalide (nombre >= 0 requis)');
        }
    }

    return errors;
}

function validateListePrix(listePrix) {
    const errors = [];
    if (!Array.isArray(listePrix)) return errors;

    for (const prix of listePrix) {
        if (!prix.prix_id || !Number.isInteger(Number(prix.prix_id))) {
            errors.push('liste_prix.prix_id invalide (entier requis)');
        }
        if (!prix.bascul_calcul || !['prix_public', 'arbitraires'].includes(prix.bascul_calcul)) {
            errors.push('liste_prix.bascul_calcul invalide (doit être "prix_public" ou "arbitraires")');
        }
        if (!prix.regles || !['fixe', 'pourcentage'].includes(prix.regles)) {
            errors.push('liste_prix.regles invalide (doit être "fixe" ou "pourcentage")');
        }
        if (!prix.montant || isNaN(Number(prix.montant)) || Number(prix.montant) < 0) {
            errors.push('liste_prix.montant invalide (nombre positif requis)');
        }
        if (!prix.client_id || !Number.isInteger(Number(prix.client_id))) {
            errors.push('liste_prix.client_id invalide (entier requis)');
        }
        if (!prix.station_id || !Number.isInteger(Number(prix.station_id))) {
            errors.push('liste_prix.station_id invalide (entier requis)');
        }
    }
    return errors;
}

function validateInformationLogistique(infoLogistique) {
    const errors = [];
    if (!Array.isArray(infoLogistique)) return errors;

    for (const info of infoLogistique) {
        if (!info.entrepot_id || !Number.isInteger(Number(info.entrepot_id))) {
            errors.push('information_logistique.entrepot_id invalide (entier requis)');
        }
        if (info.minimum != null && (!Number.isInteger(Number(info.minimum)) || Number(info.minimum) < 0)) {
            errors.push('information_logistique.minimum invalide (entier positif requis)');
        }
        if (info.maximum != null && (!Number.isInteger(Number(info.maximum)) || Number(info.maximum) < 0)) {
            errors.push('information_logistique.maximum invalide (entier positif requis)');
        }
        if (info.is_active_alert != null && typeof info.is_active_alert !== 'boolean') {
            errors.push('information_logistique.is_active_alert invalide (booléen requis)');
        }
        if (!info.client_id || !Number.isInteger(Number(info.client_id))) {
            errors.push('information_logistique.client_id invalide (entier requis)');
        }
        if (!info.station_id || !Number.isInteger(Number(info.station_id))) {
            errors.push('information_logistique.station_id invalide (entier requis)');
        }
    }
    return errors;
}

function validateTaxes(taxes) {
    const errors = [];
    if (!Array.isArray(taxes)) return errors;

    for (const taxe of taxes) {
        if (taxe.taxes_id != null && (!Number.isInteger(Number(taxe.taxes_id)) || Number(taxe.taxes_id) < 0)) {
            errors.push('taxes.taxes_id invalide (doit être un entier positif)');
        }
        if (!taxe.client_id || !Number.isInteger(Number(taxe.client_id))) {
            errors.push('taxes.client_id invalide (entier requis)');
        }
        if (!taxe.station_id || !Number.isInteger(Number(taxe.station_id))) {
            errors.push('taxes.station_id invalide (entier requis)');
        }
        if (taxe.nom != null && (typeof taxe.nom !== 'string' || taxe.nom.length > 350)) {
            errors.push('taxes.nom invalide (max 350 caractères)');
        }
        if (taxe.label != null && (typeof taxe.label !== 'string' || taxe.label.length > 350)) {
            errors.push('taxes.label invalide (max 350 caractères)');
        }
        if (taxe.valeur != null && (isNaN(Number(taxe.valeur)) || Number(taxe.valeur) < 0)) {
            errors.push('taxes.valeur invalide (doit être un nombre positif)');
        }
        if (taxe.valeur_fixe != null && typeof taxe.valeur_fixe !== 'boolean') {
            errors.push('taxes.valeur_fixe invalide (doit être un booléen)');
        }
        if (taxe.valeur_pourcentage != null && typeof taxe.valeur_pourcentage !== 'boolean') {
            errors.push('taxes.valeur_pourcentage invalide (doit être un booléen)');
        }
        if (taxe.applique_avant_tva != null && typeof taxe.applique_avant_tva !== 'boolean') {
            errors.push('taxes.applique_avant_tva invalide (doit être un booléen)');
        }
        if (taxe.applique_apres_tva != null && typeof taxe.applique_apres_tva !== 'boolean') {
            errors.push('taxes.applique_apres_tva invalide (doit être un booléen)');
        }
        if (taxe.taxe_applique_sur_produits != null && typeof taxe.taxe_applique_sur_produits !== 'boolean') {
            errors.push('taxes.taxe_applique_sur_produits invalide (doit être un booléen)');
        }
        if (taxe.type != null && !['+', '-'].includes(taxe.type)) {
            errors.push('taxes.type invalide (doit être "+" ou "-")');
        }
        if (taxe.applique_sur_product != null && typeof taxe.applique_sur_product !== 'boolean') {
            errors.push('taxes.applique_sur_product invalide (doit être un booléen)');
        }
        if (taxe.statut != null && typeof taxe.statut !== 'boolean') {
            errors.push('taxes.statut invalide (doit être un booléen)');
        }
    }
    return errors;
}

// POST /api/products
async function create(req, res) {
    try {
        const {
            type,
            nom,
            tva_id,
            prix_unitaires,
            image,
            marque_id,
            categories_id,
            unite_id,
            ref_interne,
            ref_fabricant,
            code_barre,
            couleur,
            taille,
            rayon,
            famille,
            sous_famille,
            description,
            station_id,
            client_id,
            autoriser_vente_stock_vide,
            result_ht,
            result_ttc,
            produit_avec_numero_serie,
            stock,
            liste_prix,
            information_logistique,
            taxes
        } = req.body;

        // Validation du produit principal
        const errors = validateProductPayload({
            type,
            nom,
            tva_id,
            prix_unitaires,
            image,
            marque_id,
            categories_id,
            unite_id,
            ref_interne,
            ref_fabricant,
            code_barre,
            couleur,
            taille,
            rayon,
            famille,
            sous_famille,
            station_id,
            client_id,
            autoriser_vente_stock_vide,
            result_ht,
            result_ttc,
            produit_avec_numero_serie,
            stock
        });

        // Validation des listes de prix
        if (Array.isArray(liste_prix)) {
            errors.push(...validateListePrix(liste_prix));
        }

        // Validation des informations logistiques
        if (Array.isArray(information_logistique)) {
            errors.push(...validateInformationLogistique(information_logistique));
        }

        // Validation des taxes
        if (Array.isArray(taxes)) {
            errors.push(...validateTaxes(taxes));
        }

        if (errors.length > 0) {
            return res.status(400).json({ message: 'Validation échouée', errors });
        }

        // Création du produit principal
        const product = await Product.create({
            type,
            nom,
            tva_id: toNull(tva_id),
            prix_unitaires: toNull(prix_unitaires),
            image: toNull(image),
            marque_id: toNull(marque_id),
            categories_id: toNull(categories_id),
            unite_id: toNull(unite_id),
            ref_interne: toNull(ref_interne),
            ref_fabricant: toNull(ref_fabricant),
            code_barre: toNull(code_barre),
            couleur: toNull(couleur),
            taille: toNull(taille),
            rayon: toNull(rayon),
            famille: toNull(famille),
            sous_famille: toNull(sous_famille),
            description: toNull(description),
            station_id,
            client_id,
            autoriser_vente_stock_vide: autoriser_vente_stock_vide !== undefined ? autoriser_vente_stock_vide : false,
            result_ht: toNull(result_ht),
            result_ttc: toNull(result_ttc),
            produit_avec_numero_serie: produit_avec_numero_serie !== undefined ? produit_avec_numero_serie : false,
            stock: stock !== undefined ? Number(stock) : 0
        });

        const createdRelations = {};

        // Création des listes de prix
        if (Array.isArray(liste_prix) && liste_prix.length > 0) {
            const prixPayload = liste_prix.map(prix => ({
                prix_id: prix.prix_id,
                bascul_calcul: prix.bascul_calcul,
                regles: prix.regles,
                montant: prix.montant,
                result_ttc: toNull(prix.result_ttc),
                result_ht: toNull(prix.result_ht),
                product_id: product.id,
                client_id: prix.client_id,
                station_id: prix.station_id
            }));
            createdRelations.liste_prix = await ListePrixProduct.bulkCreate(prixPayload);
        }

        // Création des informations logistiques
        if (Array.isArray(information_logistique) && information_logistique.length > 0) {
            const infoPayload = information_logistique.map(info => ({
                entrepot_id: info.entrepot_id,
                minimum: toNull(info.minimum),
                maximum: toNull(info.maximum),
                is_active_alert: info.is_active_alert || false,
                product_id: product.id,
                client_id: info.client_id,
                station_id: info.station_id
            }));
            createdRelations.information_logistique = await InformationLogistique.bulkCreate(infoPayload);
        }

        // Création des taxes
        if (Array.isArray(taxes) && taxes.length > 0) {
            const taxesPayload = taxes.map(taxe => ({
                taxes_id: toNull(taxe.taxes_id || taxe.taxe_id), // Accepter taxes_id ou taxe_id
                product_id: product.id,
                client_id: taxe.client_id,
                station_id: taxe.station_id,
                nom: toNull(taxe.nom),
                label: toNull(taxe.label),
                valeur: toNull(taxe.valeur),
                valeur_fixe: taxe.valeur_fixe !== undefined ? taxe.valeur_fixe : true,
                valeur_pourcentage: taxe.valeur_pourcentage !== undefined ? taxe.valeur_pourcentage : false,
                applique_avant_tva: taxe.applique_avant_tva !== undefined ? taxe.applique_avant_tva : true,
                applique_apres_tva: taxe.applique_apres_tva !== undefined ? taxe.applique_apres_tva : false,
                taxe_applique_sur_produits: taxe.taxe_applique_sur_produits !== undefined ? taxe.taxe_applique_sur_produits : true,
                type: toNull(taxe.type),
                applique_sur_product: taxe.applique_sur_product !== undefined ? taxe.applique_sur_product : false,
                statut: taxe.statut !== undefined ? taxe.statut : true
            }));
            createdRelations.taxes = await Taxes.bulkCreate(taxesPayload);
        }

        if (createdRelations.taxes) {
            createdRelations.taxes = normalizeTaxesForApiResponse(createdRelations.taxes);
        }

        return res.status(201).json({
            message: 'Produit créé avec succès',
            product,
            ...createdRelations
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                message: 'Conflit d\'unicité',
                error: error.errors?.[0]?.message || error.message,
                hint: 'code_barre doit être unique pour ce couple station_id + client_id'
            });
        }
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/products/station/:station_id
async function getByStation(req, res) {
    try {
        const { station_id } = req.params;
        const { is_archive } = req.query;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        if (!station_id) {
            return res.status(400).json({ message: 'station_id manquant' });
        }

        // Construire la condition where pour is_archive
        let whereCondition = {};
        if (is_archive !== undefined) {
            // Convertir le paramètre string en boolean
            const isArchiveBool = is_archive === 'true' || is_archive === '1';
            whereCondition.is_archive = isArchiveBool;
        } else {
            // Par défaut, ne pas inclure les produits archivés
            whereCondition.is_archive = false;
        }
        whereCondition.station_id = Number(station_id);
        if (req.query.ref_fabricant != null && String(req.query.ref_fabricant).trim() !== '') {
            whereCondition.ref_fabricant = String(req.query.ref_fabricant).trim();
        }

        const { rows, count } = await Product.findAndCountAll({
            where: whereCondition,
            include: [{
                    model: ListePrixProduct,
                    as: 'liste_prix',
                    where: { station_id: Number(station_id) },
                    required: false
                },
                {
                    model: InformationLogistique,
                    as: 'informations_logistique',
                    where: { station_id: Number(station_id) },
                    required: false
                },
                {
                    model: Taxes,
                    as: 'taxes',
                    where: { station_id: Number(station_id) },
                    required: false
                }
            ],
            order: [
                ['created_at', 'DESC']
            ],
            limit,
            offset
        });

        // Enrichir les produits avec les données des paramètres
        const enrichedProducts = await enrichProductsWithParametres(rows, Number(station_id));

        const totalPages = Math.ceil(count / limit) || 1;
        return res.status(200).json({
            data: enrichedProducts,
            meta: { page, limit, total: count, pages: totalPages, nb_total_pages: totalPages }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/products/entrepot/:entrepot_id/station/:station_id
async function getByEntrepot(req, res) {
    try {
        const { entrepot_id, station_id } = req.params;
        const { is_archive } = req.query;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        if (!entrepot_id) {
            return res.status(400).json({ message: 'entrepot_id manquant' });
        }

        if (!station_id) {
            return res.status(400).json({ message: 'station_id manquant' });
        }

        // Construire la condition where pour is_archive
        let whereCondition = {};
        if (is_archive !== undefined) {
            // Convertir le paramètre string en boolean
            const isArchiveBool = is_archive === 'true' || is_archive === '1';
            whereCondition.is_archive = isArchiveBool;
        } else {
            // Par défaut, ne pas inclure les produits archivés
            whereCondition.is_archive = false;
        }
        whereCondition.station_id = Number(station_id);

        const { rows, count } = await Product.findAndCountAll({
            where: whereCondition,
            include: [
                {
                    model: ListePrixProduct,
                    as: 'liste_prix',
                    where: { station_id: Number(station_id) },
                    required: false
                },
                {
                    model: InformationLogistique,
                    as: 'informations_logistique',
                    where: { 
                        entrepot_id: Number(entrepot_id),
                        station_id: Number(station_id) 
                    },
                    required: true  // Seulement les produits qui ont cette information logistique
                },
                {
                    model: Taxes,
                    as: 'taxes',
                    where: { station_id: Number(station_id) },
                    required: false
                }
            ],
            order: [
                ['created_at', 'DESC']
            ],
            limit,
            offset,
            distinct: true  // Important pour compter correctement avec les includes
        });

        // Enrichir les produits avec les données des paramètres
        const enrichedProducts = await enrichProductsWithParametres(rows, Number(station_id));

        const totalPages = Math.ceil(count / limit) || 1;
        return res.status(200).json({
            data: enrichedProducts,
            meta: { page, limit, total: count, pages: totalPages, nb_total_pages: totalPages }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/products/by-code-barre?code_barre=...&station_id=...&user_id=...
// Accepte aussi code_bar en alias pour code_barre.
async function getByCodeBarre(req, res) {
    try {
        const rawCode = req.query.code_barre ?? req.query.code_bar;
        const code_barre = rawCode != null ? String(rawCode).trim() : '';
        const station_id = req.query.station_id;
        const user_id = req.query.user_id;

        if (!code_barre) {
            return res.status(400).json({
                message: 'Paramètre requis manquant',
                hint: 'Fournir code_barre (ou code_bar), station_id et user_id en query string'
            });
        }
        if (station_id === undefined || station_id === null || String(station_id).trim() === '') {
            return res.status(400).json({ message: 'station_id requis' });
        }
        if (user_id === undefined || user_id === null || String(user_id).trim() === '') {
            return res.status(400).json({ message: 'user_id requis' });
        }

        const sid = Number(station_id);
        const uid = Number(user_id);
        if (!Number.isInteger(sid) || sid < 0) {
            return res.status(400).json({ message: 'station_id invalide (entier positif requis)' });
        }
        if (!Number.isInteger(uid) || uid < 0) {
            return res.status(400).json({ message: 'user_id invalide (entier positif requis)' });
        }

        const product = await Product.findOne({
            where: {
                code_barre,
                station_id: sid,
                client_id: uid,
                is_archive: false
            },
            include: [
                { model: ListePrixProduct, as: 'liste_prix', where: { station_id: sid }, required: false },
                { model: InformationLogistique, as: 'informations_logistique', where: { station_id: sid }, required: false },
                { model: Taxes, as: 'taxes', where: { station_id: sid }, required: false }
            ]
        });

        if (!product) {
            return res.status(404).json({ message: 'Produit introuvable pour ce code-barres, station et utilisateur' });
        }

        const enrichedProduct = await enrichProductWithParametres(product, sid);
        return res.status(200).json(enrichedProduct);
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/products/:id
async function getById(req, res) {
    try {
        const { id } = req.params;

        /** Si la route littérale /attributes n’a pas été matchée en premier, éviter id = "attributes" → 404. */
        if (String(id).toLowerCase() === 'attributes') {
            return getProductAttributes(req, res);
        }

        const product = await Product.findByPk(Number(id), {
            include: [
                { model: ListePrixProduct, as: 'liste_prix' },
                { model: InformationLogistique, as: 'informations_logistique' },
                { model: Taxes, as: 'taxes' }
            ]
        });

        if (!product) {
            return res.status(404).json({ message: 'Produit introuvable' });
        }

        // Enrichir le produit avec les données des paramètres
        const enrichedProduct = await enrichProductWithParametres(product, product.station_id);

        return res.status(200).json(enrichedProduct);
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PUT /api/products/:id
async function update(req, res) {
    try {
        const { id } = req.params;
        const {
            type,
            nom,
            tva_id,
            prix_unitaires,
            image,
            marque_id,
            categories_id,
            unite_id,
            ref_interne,
            ref_fabricant,
            code_barre,
            couleur,
            taille,
            rayon,
            famille,
            sous_famille,
            description,
            station_id,
            client_id,
            autoriser_vente_stock_vide,
            result_ht,
            result_ttc,
            produit_avec_numero_serie,
            stock,
            quantity,
            valeur_unitaire,
            liste_prix,
            information_logistique,
            taxes
        } = req.body;

        // Validation du produit principal
        const errors = validateProductPayload({
            type,
            nom,
            tva_id,
            prix_unitaires,
            image,
            marque_id,
            categories_id,
            unite_id,
            ref_interne,
            ref_fabricant,
            code_barre,
            couleur,
            taille,
            rayon,
            famille,
            sous_famille,
            station_id,
            client_id,
            autoriser_vente_stock_vide,
            result_ht,
            result_ttc,
            produit_avec_numero_serie,
            stock,
            quantity,
            valeur_unitaire
        }, { isUpdate: true });

        // Validation des listes de prix
        if (Array.isArray(liste_prix)) {
            errors.push(...validateListePrix(liste_prix));
        }

        // Validation des informations logistiques
        if (Array.isArray(information_logistique)) {
            errors.push(...validateInformationLogistique(information_logistique));
        }

        // Validation des taxes
        if (Array.isArray(taxes)) {
            errors.push(...validateTaxes(taxes));
        }

        if (errors.length > 0) {
            return res.status(400).json({ message: 'Validation échouée', errors });
        }

        const existing = await Product.findByPk(Number(id));
        if (!existing) {
            return res.status(404).json({ message: 'Produit introuvable' });
        }

        const body = req.body || {};
        const patchProduit = {
            station_id,
            client_id
        };
        if (body.type !== undefined) patchProduit.type = type;
        if (body.nom !== undefined) patchProduit.nom = nom;
        if (body.tva_id !== undefined) patchProduit.tva_id = toNull(tva_id);
        if (body.prix_unitaires !== undefined) patchProduit.prix_unitaires = toNull(prix_unitaires);
        if (body.image !== undefined) patchProduit.image = toNull(image);
        if (body.marque_id !== undefined) patchProduit.marque_id = toNull(marque_id);
        if (body.categories_id !== undefined) patchProduit.categories_id = toNull(categories_id);
        if (body.unite_id !== undefined) patchProduit.unite_id = toNull(unite_id);
        if (body.ref_interne !== undefined) patchProduit.ref_interne = toNull(ref_interne);
        if (body.ref_fabricant !== undefined) patchProduit.ref_fabricant = toNull(ref_fabricant);
        if (body.code_barre !== undefined) patchProduit.code_barre = toNull(code_barre);
        if (body.couleur !== undefined) patchProduit.couleur = toNull(couleur);
        if (body.taille !== undefined) patchProduit.taille = toNull(taille);
        if (body.rayon !== undefined) patchProduit.rayon = toNull(rayon);
        if (body.famille !== undefined) patchProduit.famille = toNull(famille);
        if (body.sous_famille !== undefined) patchProduit.sous_famille = toNull(sous_famille);
        if (body.description !== undefined) patchProduit.description = toNull(description);
        if (body.autoriser_vente_stock_vide !== undefined) patchProduit.autoriser_vente_stock_vide = autoriser_vente_stock_vide;
        if (body.result_ht !== undefined) patchProduit.result_ht = toNull(result_ht);
        if (body.result_ttc !== undefined) patchProduit.result_ttc = toNull(result_ttc);
        if (body.produit_avec_numero_serie !== undefined) patchProduit.produit_avec_numero_serie = produit_avec_numero_serie;
        if (body.stock !== undefined) patchProduit.stock = Number(stock);
        if (body.quantity !== undefined) patchProduit.quantity = Number(quantity);
        if (body.valeur_unitaire !== undefined) patchProduit.valeur_unitaire = Number(valeur_unitaire);

        // Transaction pour mettre à jour le produit et ses relations
        await sequelize.transaction(async(t) => {
            // Mise à jour du produit principal (champs partiels : omis = inchangés)
            await Product.update(patchProduit, { where: { id: Number(id) }, transaction: t });

            // Mise à jour des listes de prix
            if (Array.isArray(liste_prix)) {
                // Supprimer les anciennes listes de prix
                await ListePrixProduct.destroy({ where: { product_id: Number(id) }, transaction: t });

                // Créer les nouvelles listes de prix
                if (liste_prix.length > 0) {
                    const prixPayload = liste_prix.map(prix => ({
                        prix_id: prix.prix_id,
                        bascul_calcul: prix.bascul_calcul,
                        regles: prix.regles,
                        montant: prix.montant,
                        result_ttc: toNull(prix.result_ttc),
                        result_ht: toNull(prix.result_ht),
                        product_id: Number(id),
                        client_id: prix.client_id,
                        station_id: prix.station_id
                    }));
                    await ListePrixProduct.bulkCreate(prixPayload, { transaction: t });
                }
            }

            // Mise à jour des informations logistiques
            if (Array.isArray(information_logistique)) {
                // Supprimer les anciennes informations logistiques
                await InformationLogistique.destroy({ where: { product_id: Number(id) }, transaction: t });

                // Créer les nouvelles informations logistiques
                if (information_logistique.length > 0) {
                    const infoPayload = information_logistique.map(info => ({
                        entrepot_id: info.entrepot_id,
                        minimum: toNull(info.minimum),
                        maximum: toNull(info.maximum),
                        is_active_alert: info.is_active_alert || false,
                        product_id: Number(id),
                        client_id: info.client_id,
                        station_id: info.station_id
                    }));
                    await InformationLogistique.bulkCreate(infoPayload, { transaction: t });
                }
            }

            // Mise à jour des taxes
            if (Array.isArray(taxes)) {
                // Supprimer les anciennes taxes
                await Taxes.destroy({ where: { product_id: Number(id) }, transaction: t });

                // Créer les nouvelles taxes
                if (taxes.length > 0) {
                    const taxesPayload = taxes.map(taxe => ({
                        taxes_id: toNull(taxe.taxes_id || taxe.taxe_id), // Accepter taxes_id ou taxe_id
                        product_id: Number(id),
                        client_id: taxe.client_id,
                        station_id: taxe.station_id,
                        nom: toNull(taxe.nom),
                        label: toNull(taxe.label),
                        valeur: toNull(taxe.valeur),
                        valeur_fixe: taxe.valeur_fixe !== undefined ? taxe.valeur_fixe : true,
                        valeur_pourcentage: taxe.valeur_pourcentage !== undefined ? taxe.valeur_pourcentage : false,
                        applique_avant_tva: taxe.applique_avant_tva !== undefined ? taxe.applique_avant_tva : true,
                        applique_apres_tva: taxe.applique_apres_tva !== undefined ? taxe.applique_apres_tva : false,
                        taxe_applique_sur_produits: taxe.taxe_applique_sur_produits !== undefined ? taxe.taxe_applique_sur_produits : true,
                        type: toNull(taxe.type),
                        applique_sur_product: taxe.applique_sur_product !== undefined ? taxe.applique_sur_product : false,
                        statut: taxe.statut !== undefined ? taxe.statut : true
                    }));
                    await Taxes.bulkCreate(taxesPayload, { transaction: t });
                }
            }
        });

        const updatedProduct = await Product.findByPk(Number(id), {
            include: [
                { model: ListePrixProduct, as: 'liste_prix' },
                { model: InformationLogistique, as: 'informations_logistique' },
                { model: Taxes, as: 'taxes' }
            ]
        });

        // Enrichir le produit avec les données des paramètres
        const enrichedProduct = await enrichProductWithParametres(updatedProduct, updatedProduct.station_id);

        return res.status(200).json({
            message: 'Produit mis à jour avec succès',
            product: enrichedProduct
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                message: 'Conflit d\'unicité',
                error: error.errors?.[0]?.message || error.message,
                hint: 'code_barre doit être unique pour ce couple station_id + client_id'
            });
        }
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PATCH /api/products/:id/archive
async function updateArchive(req, res) {
    try {
        const { id } = req.params;
        const { is_archive } = req.body;

        if (typeof is_archive !== 'boolean') {
            return res.status(400).json({ message: 'is_archive doit être un booléen' });
        }

        const product = await Product.findByPk(Number(id));
        if (!product) {
            return res.status(404).json({ message: 'Produit introuvable' });
        }

        await Product.update({ is_archive }, { where: { id: Number(id) } });

        const updatedProduct = await Product.findByPk(Number(id), {
            include: [
                { model: ListePrixProduct, as: 'liste_prix' },
                { model: InformationLogistique, as: 'informations_logistique' },
                { model: Taxes, as: 'taxes' }
            ]
        });

        // Enrichir le produit avec les données des paramètres
        const enrichedProduct = await enrichProductWithParametres(updatedProduct, updatedProduct.station_id);

        return res.status(200).json({
            message: 'Statut archive mis à jour avec succès',
            product: enrichedProduct
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// POST /api/products/bulk
async function createMultiple(req, res) {
    try {
        const input = Array.isArray(req.body) ? req.body : req.body && Array.isArray(req.body.products) ? req.body.products : null;
        if (!input) {
            return res.status(400).json({ message: 'Corps de requête invalide: fournissez un tableau de produits ou { products: [...] }' });
        }

        const validationErrors = [];
        const sanitizedPayload = [];

        input.forEach((item, index) => {
            const payload = {
                type: item.type,
                nom: item.nom,
                tva_id: item.tva_id,
                prix_unitaires: item.prix_unitaires,
                image: item.image,
                marque_id: item.marque_id,
                categories_id: item.categories_id,
                unite_id: item.unite_id,
                ref_interne: item.ref_interne,
                ref_fabricant: item.ref_fabricant,
                code_barre: item.code_barre,
                couleur: item.couleur,
                taille: item.taille,
                rayon: item.rayon,
                famille: item.famille,
                sous_famille: item.sous_famille,
                description: item.description,
                station_id: item.station_id,
                client_id: item.client_id
            };

            const errors = validateProductPayload(payload);
            if (errors.length > 0) {
                validationErrors.push({ index, errors });
            } else {
                sanitizedPayload.push({
                    type: payload.type,
                    nom: payload.nom,
                    tva_id: toNull(payload.tva_id),
                    prix_unitaires: toNull(payload.prix_unitaires),
                    image: toNull(payload.image),
                    marque_id: toNull(payload.marque_id),
                    categories_id: toNull(payload.categories_id),
                    unite_id: toNull(payload.unite_id),
                    ref_interne: toNull(payload.ref_interne),
                    ref_fabricant: toNull(payload.ref_fabricant),
                    code_barre: toNull(payload.code_barre),
                    couleur: toNull(payload.couleur),
                    taille: toNull(payload.taille),
                    rayon: toNull(payload.rayon),
                    famille: toNull(payload.famille),
                    sous_famille: toNull(payload.sous_famille),
                    description: toNull(payload.description),
                    station_id: payload.station_id,
                    client_id: payload.client_id
                });
            }
        });

        if (validationErrors.length > 0) {
            return res.status(400).json({ message: 'Validation échouée', items: validationErrors });
        }

        let createdProducts = [];
        await sequelize.transaction(async(t) => {
            createdProducts = await Product.bulkCreate(sanitizedPayload, { validate: true, transaction: t });
        });

        return res.status(201).json({
            message: 'Produits créés avec succès',
            products: createdProducts
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                message: 'Conflit d\'unicité (ex. même code_barre pour la même station et le même client)',
                error: error.errors?.[0]?.message || error.message,
                hint: 'Un code_barre ne peut se répéter qu\'entre stations ou clients différents'
            });
        }
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PATCH /api/products/:id - Mettre à jour uniquement valeur_unitaire
async function updateValeurUnitaire(req, res) {
    try {
        const { id } = req.params;
        const { valeur_unitaire } = req.body;

        // Validation
        if (valeur_unitaire === undefined || valeur_unitaire === null) {
            return res.status(400).json({ 
                message: 'Le champ valeur_unitaire est requis',
                error: 'valeur_unitaire doit être fourni dans le corps de la requête'
            });
        }

        // Vérifier que valeur_unitaire est un nombre
        const valeurUnitaireNumber = parseFloat(valeur_unitaire);
        if (isNaN(valeurUnitaireNumber)) {
            return res.status(400).json({ 
                message: 'valeur_unitaire doit être un nombre valide',
                error: `Valeur reçue: ${valeur_unitaire}`
            });
        }

        // Vérifier que le produit existe
        const product = await Product.findByPk(Number(id));
        if (!product) {
            return res.status(404).json({ message: 'Produit introuvable' });
        }

        // Mettre à jour uniquement valeur_unitaire
        await Product.update(
            { valeur_unitaire: valeurUnitaireNumber }, 
            { where: { id: Number(id) } }
        );

        // Récupérer le produit mis à jour avec ses relations
        const updatedProduct = await Product.findByPk(Number(id), {
            include: [
                { model: ListePrixProduct, as: 'liste_prix' },
                { model: InformationLogistique, as: 'informations_logistique' },
                { model: Taxes, as: 'taxes' }
            ]
        });

        // Enrichir le produit avec les données des paramètres
        const enrichedProduct = await enrichProductWithParametres(updatedProduct, updatedProduct.station_id);

        return res.status(200).json({
            message: 'valeur_unitaire mis à jour avec succès',
            product: enrichedProduct
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de valeur_unitaire:', error);
        return res.status(500).json({ 
            message: 'Erreur serveur', 
            error: error.message 
        });
    }
}

module.exports = {
    create,
    getByStation,
    getByEntrepot,
    getByCodeBarre,
    getProductAttributes,
    getById,
    update,
    updateArchive,
    createMultiple,
    updateValeurUnitaire
};
