const { Product, ProductStocks, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Uniquement la colonne product_id (= ID module erp_product), jamais la PK id.
 * Ordre : erp_document.products puis erp_stocks.products.
 */
async function findProductByErpProductIdColumnOnly(rawErpProductId, findOptions = {}) {
    const pid = parseInt(String(rawErpProductId), 10);
    if (Number.isNaN(pid) || pid <= 0) return null;

    const { transaction, ...rest } = findOptions;
    const where = { product_id: pid };

    let product = await Product.findOne({
        where,
        ...rest
    });
    if (product) return product;

    return ProductStocks.findOne({
        where,
        ...rest,
        transaction
    });
}

// GET /api/stock/products/by-product-id/:product_id - Récupérer l'ID du produit dans stock par product_id
exports.getStockProductIdByProductId = async (req, res) => {
    try {
        const { product_id } = req.params;

        // Validation
        if (!product_id || isNaN(Number(product_id))) {
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier requis)'
            });
        }

        const product = await findProductByErpProductIdColumnOnly(product_id, {
            attributes: ['id', 'product_id', 'ref_interne', 'nom']
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: `Aucun produit trouvé pour product_id (ERP) = ${parseInt(product_id, 10)}`
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Produit trouvé',
            data: {
                stock_product_id: product.id,
                product_id: product.product_id,
                ref_interne: product.ref_interne,
                nom: product.nom
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du produit:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// Fonction de validation
function validateProduct(payload) {
    const errors = [];
    const { ref_interne, nom, prix_achat, prix_vente, product_id } = payload;

    if (!ref_interne || typeof ref_interne !== 'string' || ref_interne.trim().length === 0 || ref_interne.length > 100) {
        errors.push('ref_interne invalide (requis, 1-100 caractères)');
    }

    if (!nom || typeof nom !== 'string' || nom.trim().length === 0 || nom.length > 255) {
        errors.push('nom invalide (requis, 1-255 caractères)');
    }

    if (prix_achat == null || isNaN(Number(prix_achat)) || Number(prix_achat) < 0) {
        errors.push('prix_achat invalide (nombre positif requis)');
    }

    if (prix_vente == null || isNaN(Number(prix_vente)) || Number(prix_vente) < 0) {
        errors.push('prix_vente invalide (nombre positif requis)');
    }

    // product_id est optionnel mais doit être un entier positif si fourni
    if (product_id != null && (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0)) {
        errors.push('product_id invalide (entier positif requis si fourni)');
    }

    return errors;
}

// POST /api/products - Créer un produit
exports.createProduct = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { ref_interne, nom, prix_achat, prix_vente, product_id } = req.body;

        const errors = validateProduct({ ref_interne, nom, prix_achat, prix_vente, product_id });
        if (errors.length > 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Validation échouée',
                errors
            });
        }

        // Vérifier si ref_interne existe déjà
        const existingProduct = await Product.findOne({
            where: { ref_interne: ref_interne.trim() },
            transaction
        });

        if (existingProduct) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Un produit avec cette référence interne existe déjà',
                existing_product_id: existingProduct.id
            });
        }

        const product = await Product.create({
            product_id: product_id ? Number(product_id) : null,
            ref_interne: ref_interne.trim(),
            nom: nom.trim(),
            prix_achat: parseFloat(prix_achat),
            prix_vente: parseFloat(prix_vente)
        }, { transaction });

        await transaction.commit();

        return res.status(201).json({
            success: true,
            message: 'Produit créé avec succès',
            data: product
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la création du produit:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/products - Récupérer tous les produits
exports.getAllProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const where = {};

        // Filtre par product_id (ID ERP) sur la table products
        if (req.query.product_id != null && req.query.product_id !== '') {
            const pid = parseInt(String(req.query.product_id), 10);
            if (!Number.isNaN(pid) && pid > 0) {
                where.product_id = pid;
            }
        }

        // Filtres optionnels
        if (req.query.ref_interne) {
            where.ref_interne = { [Op.like]: `%${req.query.ref_interne}%` };
        }
        if (req.query.nom) {
            where.nom = { [Op.like]: `%${req.query.nom}%` };
        }

        const { count, rows } = await Product.findAndCountAll({
            where,
            order: [['created_at', 'DESC']],
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: {
                products: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des produits:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/stock/products/product-id/:product_id - Récupérer un produit par colonne product_id uniquement (ID erp_product)
exports.getProductByProductId = async (req, res) => {
    try {
        const { product_id } = req.params;

        const n = Number(product_id);
        if (!Number.isInteger(n) || n <= 0) {
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier positif requis)'
            });
        }

        const product = await findProductByErpProductIdColumnOnly(product_id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message:
                    'Produit introuvable : aucune ligne avec products.product_id = ' +
                    n +
                    ' (erp_document ou erp_stocks)'
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du produit par product_id:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// PUT /api/stock/products/product-id/:product_id — résolution uniquement par colonne product_id (ID ERP)
exports.updateProductByProductId = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { product_id: paramProductId } = req.params;
        const n = Number(paramProductId);
        if (!Number.isInteger(n) || n <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier positif requis)'
            });
        }

        const product = await findProductByErpProductIdColumnOnly(paramProductId, { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Produit introuvable pour ce product_id'
            });
        }

        const { ref_interne, nom, prix_achat, prix_vente, product_id } = req.body;

        const updateData = {};
        if (ref_interne !== undefined) {
            if (ref_interne !== product.ref_interne) {
                const existingProduct = await Product.findOne({
                    where: { ref_interne: ref_interne.trim() },
                    transaction
                });
                if (existingProduct) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: 'Un produit avec cette référence interne existe déjà',
                        existing_product_id: existingProduct.id
                    });
                }
            }
            updateData.ref_interne = ref_interne.trim();
        }
        if (nom !== undefined) updateData.nom = nom.trim();
        if (prix_achat !== undefined) updateData.prix_achat = parseFloat(prix_achat);
        if (prix_vente !== undefined) updateData.prix_vente = parseFloat(prix_vente);
        if (product_id !== undefined) {
            if (product_id !== null && (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0)) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'product_id invalide (entier positif requis ou null)'
                });
            }
            updateData.product_id = product_id ? Number(product_id) : null;
        }

        const errors = validateProduct({
            ref_interne: updateData.ref_interne || product.ref_interne,
            nom: updateData.nom || product.nom,
            prix_achat: updateData.prix_achat !== undefined ? updateData.prix_achat : product.prix_achat,
            prix_vente: updateData.prix_vente !== undefined ? updateData.prix_vente : product.prix_vente,
            product_id: updateData.product_id !== undefined ? updateData.product_id : product.product_id
        });

        if (errors.length > 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Validation échouée',
                errors
            });
        }

        await product.update(updateData, { transaction });
        await transaction.commit();

        await product.reload();

        return res.status(200).json({
            success: true,
            message: 'Produit mis à jour avec succès',
            data: product
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la mise à jour du produit (par product_id):', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// DELETE /api/stock/products/product-id/:product_id — même logique que DELETE /:id
exports.deleteProductByProductId = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { product_id: paramProductId } = req.params;
        const n = Number(paramProductId);
        if (!Number.isInteger(n) || n <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'product_id invalide (entier positif requis)'
            });
        }

        const product = await findProductByErpProductIdColumnOnly(paramProductId, { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Produit introuvable pour ce product_id'
            });
        }

        await product.destroy({ transaction });
        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Produit supprimé avec succès'
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la suppression du produit (par product_id):', error);

        if (error.name === 'SequelizeForeignKeyConstraintError' || error.message.includes('foreign key constraint')) {
            return res.status(400).json({
                success: false,
                message: 'Impossible de supprimer le produit car il est référencé par des stocks ou des mouvements de stock',
                error: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/products/:id - Récupérer un produit par ID
exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        const product = await Product.findByPk(Number(id));

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Produit introuvable'
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du produit:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// PUT /api/products/:id - Mettre à jour un produit
exports.updateProduct = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { ref_interne, nom, prix_achat, prix_vente, product_id } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        const product = await Product.findByPk(Number(id), { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Produit introuvable'
            });
        }

        // Construire les données à mettre à jour
        const updateData = {};
        if (ref_interne !== undefined) {
            // Vérifier l'unicité si ref_interne change
            if (ref_interne !== product.ref_interne) {
                const existingProduct = await Product.findOne({
                    where: { ref_interne: ref_interne.trim() },
                    transaction
                });
                if (existingProduct) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: 'Un produit avec cette référence interne existe déjà',
                        existing_product_id: existingProduct.id
                    });
                }
            }
            updateData.ref_interne = ref_interne.trim();
        }
        if (nom !== undefined) updateData.nom = nom.trim();
        if (prix_achat !== undefined) updateData.prix_achat = parseFloat(prix_achat);
        if (prix_vente !== undefined) updateData.prix_vente = parseFloat(prix_vente);
        if (product_id !== undefined) {
            // Valider product_id si fourni
            if (product_id !== null && (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0)) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'product_id invalide (entier positif requis ou null)'
                });
            }
            updateData.product_id = product_id ? Number(product_id) : null;
        }

        // Validation des données mises à jour
        const errors = validateProduct({
            ref_interne: updateData.ref_interne || product.ref_interne,
            nom: updateData.nom || product.nom,
            prix_achat: updateData.prix_achat !== undefined ? updateData.prix_achat : product.prix_achat,
            prix_vente: updateData.prix_vente !== undefined ? updateData.prix_vente : product.prix_vente,
            product_id: updateData.product_id !== undefined ? updateData.product_id : product.product_id
        });

        if (errors.length > 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Validation échouée',
                errors
            });
        }

        await product.update(updateData, { transaction });
        await transaction.commit();

        const updatedProduct = await Product.findByPk(Number(id));

        return res.status(200).json({
            success: true,
            message: 'Produit mis à jour avec succès',
            data: updatedProduct
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la mise à jour du produit:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// DELETE /api/products/:id - Supprimer un produit
exports.deleteProduct = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        const product = await Product.findByPk(Number(id), { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Produit introuvable'
            });
        }

        await product.destroy({ transaction });
        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Produit supprimé avec succès'
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la suppression du produit:', error);
        
        // Vérifier si l'erreur est due à une foreign key constraint
        if (error.name === 'SequelizeForeignKeyConstraintError' || error.message.includes('foreign key constraint')) {
            return res.status(400).json({
                success: false,
                message: 'Impossible de supprimer le produit car il est référencé par des stocks ou des mouvements de stock',
                error: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};
