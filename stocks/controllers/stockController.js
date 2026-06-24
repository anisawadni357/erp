const { Stock, Product, ProductStocks, Entrepot, MouvementStock, sequelize, sequelizeDocument, sequelizeUsers } = require('../models');
const { Op } = require('sequelize');
const { getStatutTitreFromDocumentId } = require('../utils/documentStatutHelper');
const { verifyUserPassword } = require('../utils/verifyUserPassword');

/** Tolérance pour comparer les DECIMAL(15,3) (évite faux « stock insuffisant ») */
const QTY_EPS = 0.0005;

/** Premier entier strictement positif parmi les candidats (station_id / user_id). */
function pickPositiveInt(...candidates) {
    for (const v of candidates) {
        if (v === undefined || v === null || v === '') continue;
        const n = Number(v);
        if (Number.isInteger(n) && n > 0) return n;
    }
    return null;
}

/** station_id et user_id obligatoires dans le body (sans repli sur l'entrepôt). */
function parseRequiredStationUserBody(body) {
    if (!body || typeof body !== 'object') {
        return {
            error: 'Les champs station_id et user_id sont obligatoires dans le body (entiers positifs).'
        };
    }
    const { station_id, user_id } = body;
    if (
        station_id === undefined ||
        station_id === null ||
        String(station_id).trim() === '' ||
        user_id === undefined ||
        user_id === null ||
        String(user_id).trim() === ''
    ) {
        return {
            error: 'Les champs station_id et user_id sont obligatoires dans le body (entiers positifs).'
        };
    }
    const sid = pickPositiveInt(station_id);
    const uid = pickPositiveInt(user_id);
    if (!sid || !uid) {
        return { error: 'station_id et user_id invalides dans le body (entiers positifs requis).' };
    }
    return { station_id: sid, user_id: uid };
}

/** GET : station_id et user_id obligatoires en query pour filtrer. */
function parseRequiredStationUserQuery(req) {
    const { station_id, user_id } = req.query;
    if (
        station_id === undefined ||
        station_id === null ||
        String(station_id).trim() === '' ||
        user_id === undefined ||
        user_id === null ||
        String(user_id).trim() === ''
    ) {
        return {
            error: 'Les paramètres station_id et user_id sont obligatoires en query string pour filtrer.'
        };
    }
    const sid = pickPositiveInt(station_id);
    const uid = pickPositiveInt(user_id);
    if (!sid || !uid) {
        return { error: 'station_id et user_id invalides en query (entiers positifs requis).' };
    }
    return { station_id: sid, user_id: uid };
}

/**
 * Liste ordonnée d'IDs candidats pour stock.product_id (erp_stocks.stock) :
 * id erp_document.products, id / product_id erp_stocks.products, puis l'ID brut reçu.
 */
async function resolveProductIdsForStockLookup(rawProductId, transaction) {
    const pid = Number(rawProductId);
    const ordered = [];
    const seen = new Set();
    const push = (x) => {
        const n = Number(x);
        if (!Number.isFinite(n) || n <= 0 || seen.has(n)) return;
        seen.add(n);
        ordered.push(n);
    };

    const dbStocks = process.env.DB_NAME || 'erp_stocks';
    const docDb = process.env.DB_DOCUMENT_NAME || 'erp_document';
    const qOpts = { type: sequelize.QueryTypes.SELECT, transaction };

    try {
        const docRow = await sequelizeDocument.query(
            `SELECT id FROM \`${docDb}\`.products WHERE id = :pid OR product_id = :pid LIMIT 1`,
            { replacements: { pid }, type: sequelizeDocument.QueryTypes.SELECT }
        );
        if (docRow && docRow.length) push(docRow[0].id);
    } catch (e) {
        console.warn('[resolveProductIdsForStockLookup] document products:', e.message);
    }

    try {
        const sp1 = await sequelize.query(
            `SELECT id FROM \`${dbStocks}\`.products WHERE id = :pid LIMIT 1`,
            { replacements: { pid }, ...qOpts }
        );
        if (sp1 && sp1.length) push(sp1[0].id);

        const sp2 = await sequelize.query(
            `SELECT id FROM \`${dbStocks}\`.products WHERE product_id = :pid LIMIT 1`,
            { replacements: { pid }, ...qOpts }
        );
        if (sp2 && sp2.length) push(sp2[0].id);
    } catch (e) {
        console.warn('[resolveProductIdsForStockLookup] erp_stocks.products:', e.message);
    }

    push(pid);
    return ordered;
}

/**
 * Fonction helper pour mettre à jour quantity dans erp_product.products
 * après une modification de stock
 * @param {number} stockProductId - ID du produit dans erp_document.products (stock.product_id)
 */
async function updateProductQuantityFromStock(stockProductId) {
    try {
        // Récupérer le product_id (erp_product.products.id) depuis erp_document.products
        // Note: Les transactions ne peuvent pas être partagées entre différentes connexions Sequelize
        const [productResult] = await sequelizeDocument.query(`
            SELECT product_id 
            FROM \`erp_document\`.products 
            WHERE id = :stockProductId 
            LIMIT 1
        `, {
            replacements: { stockProductId },
            type: sequelizeDocument.QueryTypes.SELECT
        });

        if (!productResult || !productResult.product_id) {
            console.log(`⚠️ [updateProductQuantityFromStock] Aucun product_id trouvé pour stock_product_id: ${stockProductId}`);
            return;
        }

        const productIdErpProduct = productResult.product_id;

        // Calculer la somme totale des quantités pour ce produit dans tous les entrepôts
        // Relation: erp_product.products.id → erp_document.products.product_id → erp_document.products.id → erp_stocks.stock.product_id
        const [quantityResult] = await sequelize.query(`
            SELECT COALESCE(SUM(s.quantity), 0) as total_quantity
            FROM \`erp_stocks\`.stock s
            INNER JOIN \`erp_document\`.products sp ON s.product_id = sp.id
            WHERE sp.product_id = :productIdErpProduct
        `, {
            replacements: { productIdErpProduct },
            type: sequelize.QueryTypes.SELECT
        });

        const totalQuantity = parseFloat(quantityResult?.total_quantity || 0);

        // Mettre à jour quantity dans erp_product.products
        // Note: Les transactions ne peuvent pas être partagées entre différentes connexions Sequelize
        // Donc on exécute cette requête sans transaction (elle sera atomique)
        await sequelizeDocument.query(`
            UPDATE \`erp_product\`.products 
            SET quantity = :totalQuantity, updated_at = NOW()
            WHERE id = :productIdErpProduct
        `, {
            replacements: { totalQuantity, productIdErpProduct }
        });

        console.log(`✅ [updateProductQuantityFromStock] Quantité mise à jour pour product_id ${productIdErpProduct}: ${totalQuantity}`);
    } catch (error) {
        console.error(`❌ [updateProductQuantityFromStock] Erreur lors de la mise à jour de quantity:`, error);
        // Ne pas throw l'erreur pour ne pas bloquer l'opération principale
    }
}

// Fonction de validation
function validateStock(payload) {
    const errors = [];
    const { entrepot_id, product_id, quantity } = payload;

    if (!entrepot_id || !Number.isInteger(Number(entrepot_id)) || Number(entrepot_id) <= 0) {
        errors.push('entrepot_id invalide (entier positif requis)');
    }

    if (!product_id || !Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
        errors.push('product_id invalide (entier positif requis)');
    }

    if (quantity == null || isNaN(Number(quantity)) || Number(quantity) < 0) {
        errors.push('quantity invalide (nombre positif requis)');
    }

    return errors;
}

// POST /api/stock - Créer ou mettre à jour un stock
exports.createOrUpdateStock = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { entrepot_id, product_id, quantity } = req.body;

        const errors = validateStock({ entrepot_id, product_id, quantity });
        if (errors.length > 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Validation échouée',
                errors
            });
        }

        // Vérifier que l'entrepôt existe
        const entrepot = await Entrepot.findByPk(Number(entrepot_id), { transaction });
        if (!entrepot) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Entrepôt introuvable'
            });
        }

        const suBody = parseRequiredStationUserBody(req.body);
        if (suBody.error) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: suBody.error
            });
        }
        const sidStock = suBody.station_id;
        const uidStock = suBody.user_id;

        // Vérifier que le produit existe dans la table products locale
        const product = await Product.findByPk(Number(product_id), { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Produit avec l'ID ${product_id} introuvable. Veuillez d'abord créer le produit.`
            });
        }

        // Chercher un stock existant
        const [stock, created] = await Stock.findOrCreate({
            where: {
                entrepot_id: Number(entrepot_id),
                product_id: Number(product_id)
            },
            defaults: {
                entrepot_id: Number(entrepot_id),
                product_id: Number(product_id),
                quantity: parseFloat(quantity),
                station_id: sidStock,
                user_id: uidStock
            },
            transaction
        });

        if (!created) {
            await stock.update({
                quantity: parseFloat(quantity),
                station_id: sidStock,
                user_id: uidStock
            }, { transaction });
        }

        await transaction.commit();

        // Mettre à jour quantity dans erp_product.products pour ce produit (après commit car transaction différente)
        await updateProductQuantityFromStock(Number(product_id));

        const updatedStock = await Stock.findByPk(stock.id, {
            include: [
                { model: Product, as: 'product' },
                { model: Entrepot, as: 'entrepot' }
            ]
        });

        return res.status(created ? 201 : 200).json({
            success: true,
            message: created ? 'Stock créé avec succès' : 'Stock mis à jour avec succès',
            data: updatedStock
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la création/mise à jour du stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/stock - Récupérer tous les stocks
exports.getAllStocks = async (req, res) => {
    try {
        const suQ = parseRequiredStationUserQuery(req);
        if (suQ.error) {
            return res.status(400).json({
                success: false,
                message: suQ.error
            });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const where = {
            station_id: suQ.station_id,
            user_id: suQ.user_id
        };

        if (req.query.entrepot_id) {
            where.entrepot_id = Number(req.query.entrepot_id);
        }
        if (req.query.product_id) {
            where.product_id = Number(req.query.product_id);
        }

        const { count, rows } = await Stock.findAndCountAll({
            where,
            include: [
                { model: Product, as: 'product', required: false },
                { model: Entrepot, as: 'entrepot', required: false }
            ],
            order: [['updated_at', 'DESC']],
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: {
                stocks: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stocks:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/stock/:id - Récupérer un stock par ID
exports.getStockById = async (req, res) => {
    try {
        const suQ = parseRequiredStationUserQuery(req);
        if (suQ.error) {
            return res.status(400).json({
                success: false,
                message: suQ.error
            });
        }

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        const stock = await Stock.findByPk(Number(id), {
            include: [
                { model: Product, as: 'product' },
                { model: Entrepot, as: 'entrepot' }
            ]
        });

        if (!stock) {
            return res.status(404).json({
                success: false,
                message: 'Stock introuvable'
            });
        }

        if (Number(stock.station_id) !== suQ.station_id || Number(stock.user_id) !== suQ.user_id) {
            return res.status(404).json({
                success: false,
                message: 'Stock introuvable pour cette combinaison station_id / user_id'
            });
        }

        return res.status(200).json({
            success: true,
            data: stock
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// PUT /api/stock/:id - Mettre à jour un stock
exports.updateStock = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        if (quantity == null || isNaN(Number(quantity)) || Number(quantity) < 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'quantity invalide (nombre positif requis)'
            });
        }

        const stock = await Stock.findByPk(Number(id), { transaction });
        if (!stock) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Stock introuvable'
            });
        }

        const suPut = parseRequiredStationUserBody(req.body);
        if (suPut.error) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: suPut.error
            });
        }

        const patch = {
            quantity: parseFloat(quantity),
            station_id: suPut.station_id,
            user_id: suPut.user_id
        };

        await stock.update(patch, { transaction });

        const productIdForUpdate = stock.product_id;
        await transaction.commit();

        // Mettre à jour quantity dans erp_product.products pour ce produit (après commit car transaction différente)
        await updateProductQuantityFromStock(productIdForUpdate);

        const updatedStock = await Stock.findByPk(Number(id), {
            include: [
                { model: Product, as: 'product' },
                { model: Entrepot, as: 'entrepot' }
            ]
        });

        return res.status(200).json({
            success: true,
            message: 'Stock mis à jour avec succès',
            data: updatedStock
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la mise à jour du stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// DELETE /api/stock/:id - Supprimer un stock
exports.deleteStock = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const suQ = parseRequiredStationUserQuery(req);
        if (suQ.error) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: suQ.error
            });
        }

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        const stock = await Stock.findByPk(Number(id), { transaction });
        if (!stock) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Stock introuvable'
            });
        }

        if (Number(stock.station_id) !== suQ.station_id || Number(stock.user_id) !== suQ.user_id) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Stock introuvable pour cette combinaison station_id / user_id'
            });
        }

        const productId = stock.product_id;
        await stock.destroy({ transaction });
        await transaction.commit();

        // Mettre à jour quantity dans erp_product.products pour ce produit (après commit car transaction différente)
        await updateProductQuantityFromStock(productId);

        return res.status(200).json({
            success: true,
            message: 'Stock supprimé avec succès'
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la suppression du stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/stock/entrepot/:entrepot_id - Récupérer les stocks d'un entrepôt
exports.getStocksByEntrepot = async (req, res) => {
    try {
        const suQ = parseRequiredStationUserQuery(req);
        if (suQ.error) {
            return res.status(400).json({
                success: false,
                message: suQ.error
            });
        }

        const { entrepot_id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        if (!Number.isInteger(Number(entrepot_id)) || Number(entrepot_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'entrepot_id invalide (entier positif requis)'
            });
        }

        const whereEntrepot = {
            entrepot_id: Number(entrepot_id),
            station_id: suQ.station_id,
            user_id: suQ.user_id
        };

        const { count, rows } = await Stock.findAndCountAll({
            where: whereEntrepot,
            include: [
                { model: Product, as: 'product', required: false }
            ],
            order: [['updated_at', 'DESC']],
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: {
                stocks: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stocks par entrepôt:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/stock/product/:product_id - Récupérer les stocks d'un produit
exports.getStocksByProduct = async (req, res) => {
    try {
        const suQ = parseRequiredStationUserQuery(req);
        if (suQ.error) {
            return res.status(400).json({
                success: false,
                message: suQ.error
            });
        }

        const { product_id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        if (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier positif requis)'
            });
        }

        const whereByProduct = {
            product_id: Number(product_id),
            station_id: suQ.station_id,
            user_id: suQ.user_id
        };

        const { count, rows } = await Stock.findAndCountAll({
            where: whereByProduct,
            include: [
                { model: Product, as: 'product', required: false },
                { model: Entrepot, as: 'entrepot', required: false }
            ],
            order: [['updated_at', 'DESC']],
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: {
                stocks: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stocks par produit:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/stock/product/:product_id - Récupérer la quantité totale en stock d'un produit
// Le product_id peut être :
// 1. L'ID du produit dans stock.products (recherche directe dans stock)
// 2. L'ID du produit dans erp_product.products (recherche via product_id dans stock.products puis dans stock)
exports.getTotalQuantityByProduct = async (req, res) => {
    try {
        const { product_id } = req.params;

        if (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier positif requis)'
            });
        }

        const suQ = parseRequiredStationUserQuery(req);
        if (suQ.error) {
            return res.status(400).json({
                success: false,
                message: suQ.error
            });
        }

        const extraWhereStock = {
            station_id: suQ.station_id,
            user_id: suQ.user_id
        };

        const productIdNumber = Number(product_id);
        console.log(`🔍 Recherche des stocks pour product_id ${productIdNumber}...`);

        let product = null;
        let stockProductId = null; // ID du produit dans stock.products à utiliser pour chercher dans stock

            // IMPORTANT: Les produits sont dans erp_stocks.products, utiliser sequelize (pas sequelizeDocument)
            // Méthode 1: Chercher directement dans stock.products avec l'ID (cas où product_id = ID dans stock.products)
            console.log(`📦 Méthode 1: Recherche dans erp_stocks.products avec id=${productIdNumber}...`);
            try {
                // Utiliser une requête SQL directe sur erp_stocks car Product utilise sequelizeDocument
                // Récupérer le nom de la base de données depuis la configuration
                const dbName = process.env.DB_NAME || 'erp_stocks';
                console.log(`📋 Base de données utilisée: ${dbName}`);
                console.log(`📋 Configuration sequelize:`, {
                    database: sequelize.config.database,
                    host: sequelize.config.host,
                    port: sequelize.config.port
                });
                
                // Essayer d'abord sans spécifier la base (utilise la base par défaut de sequelize)
                let productResults1 = [];
                try {
                    const results1 = await sequelize.query(`
                        SELECT id, product_id, ref_interne, nom, prix_achat, prix_vente 
                        FROM products 
                        WHERE id = :productId 
                        LIMIT 1
                    `, {
                        replacements: { productId: productIdNumber },
                        type: sequelize.QueryTypes.SELECT
                    });
                    productResults1 = Array.isArray(results1) ? results1 : [];
                } catch (err1) {
                    console.warn(`⚠️ Erreur avec requête sans base explicite:`, err1.message);
                    // Essayer avec le nom de base explicite
                    try {
                        const results1 = await sequelize.query(`
                            SELECT id, product_id, ref_interne, nom, prix_achat, prix_vente 
                            FROM \`${dbName}\`.products 
                            WHERE id = :productId 
                            LIMIT 1
                        `, {
                            replacements: { productId: productIdNumber },
                            type: sequelize.QueryTypes.SELECT
                        });
                        productResults1 = Array.isArray(results1) ? results1 : [];
                    } catch (err2) {
                        console.error(`❌ Erreur avec base explicite:`, err2.message);
                        throw err1; // Relancer l'erreur originale
                    }
                }

                console.log(`📊 Résultats méthode 1 (${productResults1.length} résultats):`, productResults1);

                if (productResults1 && productResults1.length > 0) {
                    product = productResults1[0];
                    stockProductId = product.id;
                    console.log(`✅ Produit trouvé dans ${dbName}.products avec ID ${productIdNumber}:`, product);
                } else {
                    // Méthode 2: Chercher dans stock.products avec product_id (cas où product_id = ID dans erp_product.products)
                    console.log(`📦 Méthode 2: Recherche dans ${dbName}.products avec product_id=${productIdNumber}...`);
                    let productResults2 = [];
                    try {
                        const results2 = await sequelize.query(`
                            SELECT id, product_id, ref_interne, nom, prix_achat, prix_vente 
                            FROM products 
                            WHERE product_id = :productId 
                            LIMIT 1
                        `, {
                            replacements: { productId: productIdNumber },
                            type: sequelize.QueryTypes.SELECT
                        });
                        productResults2 = Array.isArray(results2) ? results2 : [];
                    } catch (err1) {
                        console.warn(`⚠️ Erreur méthode 2 sans base explicite:`, err1.message);
                        try {
                            const results2 = await sequelize.query(`
                                SELECT id, product_id, ref_interne, nom, prix_achat, prix_vente 
                                FROM \`${dbName}\`.products 
                                WHERE product_id = :productId 
                                LIMIT 1
                            `, {
                                replacements: { productId: productIdNumber },
                                type: sequelize.QueryTypes.SELECT
                            });
                            productResults2 = Array.isArray(results2) ? results2 : [];
                        } catch (err2) {
                            console.error(`❌ Erreur méthode 2 avec base explicite:`, err2.message);
                            throw err1;
                        }
                    }

                    console.log(`📊 Résultats méthode 2 (${productResults2.length} résultats):`, productResults2);

                    if (productResults2 && productResults2.length > 0) {
                        product = productResults2[0];
                        stockProductId = product.id;
                        console.log(`✅ Produit trouvé dans ${dbName}.products avec product_id=${productIdNumber}:`, product);
                    } else {
                        // Méthode 3: Chercher directement dans la table stock (peut-être que le produit n'existe pas dans products mais a des stocks)
                        console.log(`📦 Méthode 3: Recherche directe dans stock avec product_id=${productIdNumber}...`);
                        const stocksDirect = await Stock.findAll({
                            where: { product_id: productIdNumber, ...extraWhereStock },
                            limit: 1
                        });

                        console.log(`📊 Résultats méthode 3 (stock direct):`, stocksDirect?.length || 0);

                        if (stocksDirect && stocksDirect.length > 0) {
                            // Le produit existe dans stock mais pas dans products
                            console.log(`✅ Stocks trouvés directement dans stock avec product_id ${productIdNumber}`);
                            stockProductId = productIdNumber;
                            
                            // Récupérer tous les stocks
                            const allStocks = await Stock.findAll({
                                where: { product_id: productIdNumber, ...extraWhereStock },
                                attributes: [
                                    'id',
                                    'quantity',
                                    'entrepot_id',
                                    'station_id',
                                    'user_id',
                                    'created_at',
                                    'updated_at'
                                ],
                                include: [
                                    { model: Entrepot, as: 'entrepot', attributes: ['id', 'code', 'nom'], required: false }
                                ]
                            });

                            const totalQuantity = allStocks.reduce((sum, stock) => {
                                return sum + parseFloat(stock.quantity || 0);
                            }, 0);

                            const stocksByEntrepot = allStocks.map(stock => ({
                                entrepot_id: stock.entrepot_id,
                                entrepot_nom: stock.entrepot ? stock.entrepot.nom : null,
                                station_id: stock.station_id,
                                user_id: stock.user_id,
                                quantity: parseFloat(stock.quantity || 0)
                            }));

                            return res.status(200).json({
                                success: true,
                                message: 'Stocks récupérés avec succès (produit trouvé directement dans stock)',
                                data: {
                                    product_id: productIdNumber,
                                    product: null, // Produit non trouvé dans stock.products
                                    total_quantity: parseFloat(totalQuantity.toFixed(3)),
                                    stocks_by_entrepot: stocksByEntrepot,
                                    nombre_entrepots: allStocks.length,
                                    note: 'Le produit existe dans stock mais pas dans stock.products. Considérez créer le produit dans stock.products.'
                                }
                            });
                        }
                    }
                }
            } catch (dbError) {
                console.error(`❌ Erreur lors de la recherche dans erp_stocks.products:`, dbError.message);
                console.error(`   Stack:`, dbError.stack);
                // Continuer avec les autres méthodes
            }

        // Si le produit n'a toujours pas été trouvé
        if (!product && !stockProductId) {
            console.log(`❌ Produit ${productIdNumber} introuvable dans stock.products et dans stock`);
            
            // Vérifier s'il existe dans erp_product
            try {
                const [dbResults] = await sequelize.query(`
                    SELECT DISTINCT TABLE_SCHEMA 
                    FROM information_schema.TABLES 
                    WHERE TABLE_NAME = 'products'
                `);
                
                for (const dbResult of dbResults || []) {
                    const productsDb = dbResult.TABLE_SCHEMA;
                    const [erpProductResults] = await sequelize.query(`
                        SELECT id, nom, ref_interne 
                        FROM \`${productsDb}\`.products 
                        WHERE id = :productId 
                        LIMIT 1
                    `, {
                        replacements: { productId: productIdNumber },
                        type: sequelize.QueryTypes.SELECT
                    });
                    
                    if (erpProductResults && erpProductResults.length > 0) {
                        const erpProduct = erpProductResults[0];
                        return res.status(404).json({
                            success: false,
                            message: `Produit avec product_id ${product_id} introuvable dans le module stock`,
                            note: 'Le produit existe dans erp_product mais pas dans stock.products',
                            product_info: {
                                exists_in_erp_product: true,
                                erp_product_id: erpProduct.id,
                                nom: erpProduct.nom,
                                ref_interne: erpProduct.ref_interne,
                                suggestion: `Utilisez POST /api/stock/products pour créer le produit dans stock.products avec product_id=${productIdNumber}`
                            }
                        });
                    }
                }
            } catch (sqlError) {
                console.warn(`⚠️ Erreur lors de la vérification dans erp_product:`, sqlError.message);
            }
            
            return res.status(404).json({
                success: false,
                message: `Produit avec product_id ${product_id} introuvable`,
                note: 'Le produit n\'existe ni dans stock.products ni dans stock',
                tables_checked: ['stock.products', 'stock'],
                suggestion: `Utilisez POST /api/stock/products pour créer le produit dans stock.products`
            });
        }

        // Chercher les stocks dans la table stock avec l'ID du produit dans stock.products
        // Utiliser stockProductId qui peut être soit l'ID dans stock.products, soit le product_id original
        const stocks = await Stock.findAll({
            where: { product_id: stockProductId, ...extraWhereStock },
            attributes: [
                'id',
                'quantity',
                'entrepot_id',
                'station_id',
                'user_id',
                'created_at',
                'updated_at'
            ],
            include: [
                { model: Entrepot, as: 'entrepot', attributes: ['id', 'code', 'nom'], required: false }
            ]
        });
        
        console.log(`📊 Stocks trouvés dans la table stock pour product_id ${stockProductId}:`, stocks.length);
        console.log(`📋 Détails: product trouvé=${!!product}, stockProductId=${stockProductId}, stocks count=${stocks.length}`);

        // Calculer la quantité totale
        const totalQuantity = stocks.reduce((sum, stock) => {
            return sum + parseFloat(stock.quantity || 0);
        }, 0);

        // Préparer les détails par entrepôt
        const stocksByEntrepot = stocks.map(stock => ({
            entrepot_id: stock.entrepot_id,
            entrepot_nom: stock.entrepot ? stock.entrepot.nom : null,
            station_id: stock.station_id,
            user_id: stock.user_id,
            quantity: parseFloat(stock.quantity || 0)
        }));

        return res.status(200).json({
            success: true,
            message: 'Stocks récupérés avec succès',
            data: {
                product_id: Number(product_id), // product_id fourni dans l'URL
                stock_product_id: stockProductId, // ID du produit dans stock.products utilisé pour la recherche
                product: product ? {
                    id: product.id,
                    product_id: product.product_id, // ID du produit dans erp_product.products (peut être null)
                    ref_interne: product.ref_interne,
                    nom: product.nom,
                    prix_achat: product.prix_achat,
                    prix_vente: product.prix_vente
                } : null,
                total_quantity: parseFloat(totalQuantity.toFixed(3)),
                stocks_by_entrepot: stocksByEntrepot,
                nombre_entrepots: stocks.length,
                table_source: product 
                    ? 'stock.products puis stock (produit trouvé dans stock.products)' 
                    : 'stock directement (produit trouvé uniquement dans stock)'
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la quantité totale:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// POST /api/stock/set-quantity - Définir directement la quantité du stock (remplace la valeur, ne l'incrémente pas)
exports.setStockQuantity = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { entrepot_id, product_id, quantity } = req.body;

        // Validation des champs obligatoires
        if (!entrepot_id || !product_id || quantity == null) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs entrepot_id, product_id et quantity sont obligatoires'
            });
        }

        // Validation des types
        if (!Number.isInteger(Number(entrepot_id)) || Number(entrepot_id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'entrepot_id invalide (entier positif requis)'
            });
        }

        if (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier positif requis)'
            });
        }

        const quantityValue = parseFloat(quantity);
        if (isNaN(quantityValue) || quantityValue < 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'quantity invalide (nombre positif requis)'
            });
        }

        // Vérifier que l'entrepôt existe
        const entrepot = await Entrepot.findByPk(Number(entrepot_id), { transaction });
        if (!entrepot) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Entrepôt introuvable'
            });
        }

        const suSet = parseRequiredStationUserBody(req.body);
        if (suSet.error) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: suSet.error
            });
        }
        const sidSet = suSet.station_id;
        const uidSet = suSet.user_id;

        // Vérifier que le produit existe dans la table products locale
        const product = await Product.findByPk(Number(product_id), { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Produit avec l'ID ${product_id} introuvable. Veuillez d'abord créer le produit.`
            });
        }

        // Récupérer le stock existant ou le créer
        const [stock, created] = await Stock.findOrCreate({
            where: {
                entrepot_id: Number(entrepot_id),
                product_id: Number(product_id)
            },
            defaults: {
                entrepot_id: Number(entrepot_id),
                product_id: Number(product_id),
                quantity: quantityValue,
                station_id: sidSet,
                user_id: uidSet
            },
            transaction
        });

        // Stocker l'ancienne quantité pour la réponse
        const ancienneQuantite = stock.quantity;

        // Définir directement la quantité (remplace la valeur, ne l'incrémente pas)
        await stock.update({
            quantity: quantityValue,
            station_id: sidSet,
            user_id: uidSet
        }, { transaction });

        await transaction.commit();

        // Mettre à jour quantity dans erp_product.products pour ce produit (après commit car transaction différente)
        await updateProductQuantityFromStock(Number(product_id));

        const updatedStock = await Stock.findByPk(stock.id, {
            include: [
                { model: Product, as: 'product' },
                { model: Entrepot, as: 'entrepot' }
            ]
        });

        return res.status(200).json({
            success: true,
            message: created ? 'Stock créé avec la quantité spécifiée' : 'Quantité du stock définie avec succès',
            data: {
                stock: updatedStock,
                ancienne_quantite: created ? 0 : parseFloat(ancienneQuantite),
                nouvelle_quantite: quantityValue,
                difference: created ? quantityValue : (quantityValue - parseFloat(ancienneQuantite))
            }
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la définition de la quantité du stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

/**
 * Transférer une quantité de stock d'un entrepôt vers un autre
 * POST /api/stock/transfer
 * Body: { entrepot_initial_id, entrepot_dest_id, product_id, quantity,
 *   station_id, user_id (obligatoires),
 *   station_id_sortie?, user_id_sortie?, station_id_entree?, user_id_entree? (optionnels, surchargent les jambes) }
 */
exports.transferStockBetweenEntrepots = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const {
            entrepot_initial_id,
            entrepot_dest_id,
            product_id,
            quantity,
            reference_document,
            document_id,
            date,
            station_id,
            user_id,
            station_id_sortie,
            user_id_sortie,
            station_id_entree,
            user_id_entree
        } = req.body;

        // Validation des champs obligatoires
        if (!entrepot_initial_id || !entrepot_dest_id || !product_id || quantity == null) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs entrepot_initial_id, entrepot_dest_id, product_id et quantity sont obligatoires'
            });
        }

        // Validation des types
        if (!Number.isInteger(Number(entrepot_initial_id)) || Number(entrepot_initial_id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'entrepot_initial_id invalide (entier positif requis)'
            });
        }

        if (!Number.isInteger(Number(entrepot_dest_id)) || Number(entrepot_dest_id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'entrepot_dest_id invalide (entier positif requis)'
            });
        }

        if (entrepot_initial_id === entrepot_dest_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'entrepot_initial_id et entrepot_dest_id doivent être différents'
            });
        }

        if (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier positif requis)'
            });
        }

        const quantityValue = parseFloat(quantity);
        if (isNaN(quantityValue) || quantityValue <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'quantity invalide (nombre positif strict requis)'
            });
        }

        const baseSu = parseRequiredStationUserBody(req.body);
        if (baseSu.error) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: baseSu.error
            });
        }

        // Vérifier que les entrepôts existent
        const entrepotInitial = await Entrepot.findByPk(Number(entrepot_initial_id), { transaction });
        if (!entrepotInitial) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Entrepôt initial avec ID ${entrepot_initial_id} introuvable`
            });
        }

        const entrepotDest = await Entrepot.findByPk(Number(entrepot_dest_id), { transaction });
        if (!entrepotDest) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Entrepôt de destination avec ID ${entrepot_dest_id} introuvable`
            });
        }

        const sidSortie = pickPositiveInt(station_id_sortie, baseSu.station_id);
        const uidSortie = pickPositiveInt(user_id_sortie, baseSu.user_id);
        const sidEntree = pickPositiveInt(station_id_entree, baseSu.station_id);
        const uidEntree = pickPositiveInt(user_id_entree, baseSu.user_id);
        if (!sidSortie || !uidSortie || !sidEntree || !uidEntree) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message:
                    'station_id et user_id obligatoires dans le body ; les champs station_id_sortie, user_id_sortie, station_id_entree, user_id_entree peuvent surcharger chaque jambe (entiers positifs).'
            });
        }

        const candidateProductIds = await resolveProductIdsForStockLookup(product_id, transaction);

        let productFound = null;
        for (const cid of candidateProductIds) {
            productFound = await ProductStocks.findByPk(cid, { transaction });
            if (productFound) break;
        }
        if (!productFound) {
            productFound = await Product.findByPk(Number(product_id), { transaction });
        }
        if (!productFound) {
            for (const cid of candidateProductIds) {
                productFound = await Product.findByPk(cid, { transaction });
                if (productFound) break;
            }
        }
        if (!productFound) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Produit avec l'ID ${product_id} introuvable (stock / document)`
            });
        }

        // Lignes stock source : même logique que getTotalQuantityByProduct (FK product_id selon la table stock)
        const stockRowsInitial = await Stock.findAll({
            where: {
                entrepot_id: Number(entrepot_initial_id),
                product_id: { [Op.in]: candidateProductIds }
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        let stockInitial =
            stockRowsInitial.find((r) => parseFloat(r.quantity) + QTY_EPS >= quantityValue) ||
            [...stockRowsInitial].sort((a, b) => parseFloat(b.quantity) - parseFloat(a.quantity))[0];

        const canonicalProductId =
            stockInitial?.product_id ?? candidateProductIds[0] ?? Number(product_id);

        if (!stockInitial) {
            stockInitial = await Stock.create(
                {
                    entrepot_id: Number(entrepot_initial_id),
                    product_id: canonicalProductId,
                    quantity: 0,
                    station_id: sidSortie,
                    user_id: uidSortie
                },
                { transaction }
            );
        }

        const resolvedProductId = stockInitial.product_id;

        const currentQuantityInitial = parseFloat(stockInitial.quantity) || 0;
        if (currentQuantityInitial + QTY_EPS < quantityValue) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: `Stock insuffisant dans l'entrepôt initial. Quantité disponible: ${currentQuantityInitial}, Quantité demandée: ${quantityValue}`,
                debug: process.env.NODE_ENV === 'development'
                    ? {
                          entrepot_initial_id: Number(entrepot_initial_id),
                          product_id_body: Number(product_id),
                          product_ids_recherches: candidateProductIds,
                          stock_ligne_product_id: stockInitial.product_id
                      }
                    : undefined
            });
        }

        const newQuantityInitial = currentQuantityInitial - quantityValue;

        const stockRowsDest = await Stock.findAll({
            where: {
                entrepot_id: Number(entrepot_dest_id),
                product_id: { [Op.in]: candidateProductIds }
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        let stockDest =
            stockRowsDest.find((r) => r.product_id === resolvedProductId) || stockRowsDest[0];

        let currentQuantityDest = 0;
        let newQuantityDest = 0;
        let createdDest = false;

        if (stockDest) {
            // Si la ligne existe, ajouter la quantity à cette ligne
            currentQuantityDest = parseFloat(stockDest.quantity) || 0;
            newQuantityDest = currentQuantityDest + quantityValue;
        } else {
            // Si aucune ligne n'existe, créer une nouvelle ligne avec la quantity
            stockDest = await Stock.create({
                entrepot_id: Number(entrepot_dest_id),
                product_id: resolvedProductId,
                quantity: quantityValue,
                station_id: sidEntree,
                user_id: uidEntree
            }, { transaction });
            currentQuantityDest = 0;
            newQuantityDest = quantityValue;
            createdDest = true;
        }

        // Mettre à jour le stock initial (soustraire) + traçabilité sortie
        await stockInitial.update({
            quantity: newQuantityInitial,
            station_id: sidSortie,
            user_id: uidSortie
        }, { transaction });

        // Mettre à jour le stock de destination (ajouter) seulement si la ligne existait déjà
        if (!createdDest) {
            await stockDest.update({
                quantity: newQuantityDest,
                station_id: sidEntree,
                user_id: uidEntree
            }, { transaction });
        }

        const statutDocument = document_id
            ? await getStatutTitreFromDocumentId(document_id)
            : null;

        // Traçabilité : créer 2 mouvements explicites BON TRANSFERT
        // 1) Sortie depuis entrepôt initial (décrément)
        await MouvementStock.create({
            product_id: resolvedProductId,
            entrepot_id: Number(entrepot_initial_id),
            station_id: sidSortie,
            user_id: uidSortie,
            entrepot_dest_id: Number(entrepot_dest_id),
            type: 'BON TRANSFERT',
            quantite: quantityValue,
            stock_avant: currentQuantityInitial,
            stock_apres: newQuantityInitial,
            date: date ? new Date(date) : new Date(),
            reference_document: reference_document || null,
            document_id: document_id ? Number(document_id) : null,
            statut: statutDocument
        }, { transaction });

        // 2) Entrée dans entrepôt destination (incrément)
        await MouvementStock.create({
            product_id: resolvedProductId,
            entrepot_id: Number(entrepot_dest_id),
            station_id: sidEntree,
            user_id: uidEntree,
            entrepot_dest_id: Number(entrepot_initial_id),
            type: 'BON TRANSFERT',
            quantite: quantityValue,
            stock_avant: currentQuantityDest,
            stock_apres: newQuantityDest,
            date: date ? new Date(date) : new Date(),
            reference_document: reference_document || null,
            document_id: document_id ? Number(document_id) : null,
            statut: statutDocument
        }, { transaction });

        await transaction.commit();

        // Mettre à jour quantity dans erp_product.products pour ce produit (après commit car transaction différente)
        await updateProductQuantityFromStock(resolvedProductId);

        console.log(`✅ Transfert de stock effectué: ${quantityValue} unités du produit ${product_id} de l'entrepôt ${entrepot_initial_id} vers l'entrepôt ${entrepot_dest_id}`);

        return res.status(200).json({
            success: true,
            message: 'Transfert de stock effectué avec succès',
            data: {
                product_id: Number(product_id),
                stock_product_id: resolvedProductId,
                quantity_transferred: quantityValue,
                entrepot_initial: {
                    id: entrepot_initial_id,
                    stock_id: stockInitial.id,
                    quantity_before: currentQuantityInitial,
                    quantity_after: newQuantityInitial
                },
                entrepot_dest: {
                    id: entrepot_dest_id,
                    stock_id: stockDest.id,
                    quantity_before: currentQuantityDest,
                    quantity_after: newQuantityDest
                }
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur lors du transfert de stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors du transfert de stock',
            error: error.message
        });
    }
};

/**
 * Remise à zéro du stock d'un entrepôt (quantités, historique mouvements pour cet entrepôt, prix d'achat des produits concernés).
 * Vérifie le mot de passe de l'utilisateur (table user_user dans la base users, configurable par .env).
 * POST /api/entrepots/:entrepot_id/reset-stock
 * Body: { user_id, password } — user_id doit être le propriétaire de l'entrepôt (entrepots.user_id)
 */
exports.resetStockByEntrepot = async (req, res) => {
    try {
        const entrepot_id = parseInt(req.params.entrepot_id, 10);
        if (isNaN(entrepot_id) || entrepot_id < 1) {
            return res.status(400).json({
                success: false,
                message: 'entrepot_id invalide'
            });
        }

        const { user_id, password } = req.body || {};
        if (user_id === undefined || user_id === null || String(user_id).trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'user_id est obligatoire dans le body'
            });
        }
        if (password === undefined || password === null || String(password) === '') {
            return res.status(400).json({
                success: false,
                message: 'password est obligatoire dans le body'
            });
        }

        const uid = parseInt(user_id, 10);
        if (!Number.isFinite(uid) || uid < 1) {
            return res.status(400).json({
                success: false,
                message: 'user_id invalide (entier positif requis)'
            });
        }

        const entrepot = await Entrepot.findByPk(entrepot_id);
        if (!entrepot) {
            return res.status(404).json({
                success: false,
                message: 'Entrepôt introuvable'
            });
        }

        if (Number(entrepot.user_id) !== uid) {
            return res.status(403).json({
                success: false,
                message: 'Accès refusé : cet entrepôt n\'est pas associé à cet utilisateur'
            });
        }

        let passwordOk = false;
        try {
            passwordOk = await verifyUserPassword(sequelizeUsers, uid, password);
        } catch (verifyErr) {
            console.error('[resetStockByEntrepot] Erreur lecture utilisateurs:', verifyErr.message);
            return res.status(500).json({
                success: false,
                message: 'Impossible de vérifier le mot de passe (base utilisateurs ou table manquante)',
                error: process.env.NODE_ENV === 'development' ? verifyErr.message : undefined
            });
        }

        if (!passwordOk) {
            return res.status(401).json({
                success: false,
                message: 'Identifiants invalides'
            });
        }

        const transaction = await sequelize.transaction();
        try {
            const stockRows = await Stock.findAll({
                where: { entrepot_id },
                attributes: ['product_id'],
                transaction
            });
            const productIds = [...new Set(stockRows.map((r) => r.product_id).filter((id) => id != null))];

            const mouvementsDeleted = await MouvementStock.destroy({
                where: {
                    [Op.or]: [
                        { entrepot_id },
                        { entrepot_dest_id: entrepot_id }
                    ]
                },
                transaction
            });

            const [stocksUpdatedCount] = await Stock.update(
                { quantity: 0, updated_at: new Date() },
                { where: { entrepot_id }, transaction }
            );

            const dbStocks = (process.env.DB_NAME || 'erp_stocks').replace(/[^a-zA-Z0-9_]/g, '');
            await sequelize.query(
                `UPDATE \`${dbStocks}\`.products p
                 INNER JOIN \`${dbStocks}\`.stock s ON s.product_id = p.id AND s.entrepot_id = :eid
                 SET p.prix_achat = 0, p.updated_at = NOW()`,
                { replacements: { eid: entrepot_id }, transaction }
            );

            await transaction.commit();

            for (const pid of productIds) {
                try {
                    await updateProductQuantityFromStock(Number(pid));
                } catch (syncErr) {
                    console.warn(`[resetStockByEntrepot] Sync erp_product pour product_id ${pid}:`, syncErr.message);
                }
            }

            return res.status(200).json({
                success: true,
                message: 'Stock de l\'entrepôt remis à zéro',
                data: {
                    entrepot_id,
                    lignes_stock_mises_a_jour: stocksUpdatedCount,
                    mouvements_supprimes: mouvementsDeleted,
                    produits_prix_achat_reinitialises: productIds.length,
                    product_ids: productIds
                }
            });
        } catch (innerErr) {
            await transaction.rollback();
            throw innerErr;
        }
    } catch (error) {
        console.error('❌ Erreur resetStockByEntrepot:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la remise à zéro du stock',
            error: error.message
        });
    }
};
