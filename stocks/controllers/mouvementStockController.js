const { MouvementStock, Stock, Product, Entrepot, TypeDocument, sequelize } = require('../models');
const { Op } = require('sequelize');
const { getStatutTitreFromDocumentId } = require('../utils/documentStatutHelper');

// Fonction pour calculer la similarité entre deux chaînes (algorithme de Levenshtein simplifié)
function calculerSimilarite(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    if (longer.length === 0) return 1.0;
    
    const distance = levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
}

// Algorithme de distance de Levenshtein
function levenshteinDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    return matrix[str2.length][str1.length];
}

// Fonction de validation
function validateMouvementStock(payload) {
    const errors = [];
    const {
        product_id,
        entrepot_id,
        station_id,
        user_id,
        type,
        quantite,
        stock_avant,
        stock_apres,
        date,
        reference_document,
        document_id
    } = payload;

    if (!product_id || !Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
        errors.push('product_id invalide (entier positif requis)');
    }

    if (!entrepot_id || !Number.isInteger(Number(entrepot_id)) || Number(entrepot_id) <= 0) {
        errors.push('entrepot_id invalide (entier positif requis)');
    }

    if (!station_id || !Number.isInteger(Number(station_id)) || Number(station_id) <= 0) {
        errors.push('station_id invalide (entier positif requis)');
    }

    if (!user_id || !Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
        errors.push('user_id invalide (entier positif requis)');
    }

    // Validation du type : accepte n'importe quelle chaîne non vide (pas de contrainte stricte)
    if (!type || typeof type !== 'string' || type.trim() === '') {
        errors.push('type invalide (chaîne non vide requise)');
    }

    if (quantite == null || !Number.isFinite(Number(quantite))) {
        errors.push('quantite invalide (nombre fini requis, positif ou négatif)');
    }

    if (stock_avant == null || isNaN(Number(stock_avant)) || Number(stock_avant) < 0) {
        errors.push('stock_avant invalide (nombre positif requis)');
    }

    if (stock_apres == null || isNaN(Number(stock_apres)) || Number(stock_apres) < 0) {
        errors.push('stock_apres invalide (nombre positif requis)');
    }

    if (reference_document != null && (typeof reference_document !== 'string' || reference_document.length > 100)) {
        errors.push('reference_document invalide (max 100 caractères)');
    }

    if (document_id != null && (!Number.isInteger(Number(document_id)) || Number(document_id) <= 0)) {
        errors.push('document_id invalide (entier positif requis)');
    }

    return errors;
}

// Fonction utilitaire pour convertir en null
function toNull(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

/**
 * Même logique que la recherche de type_document : "BON DE TRANSFERT" → "BON TRANSFERT"
 * pour que le switch métier (sortie / entrée de stock) ne tombe pas dans le default par erreur.
 */
function normaliserTypeDocumentTitre(titre) {
    return String(titre || '')
        .trim()
        .toUpperCase()
        .replace(/\b(DE|DU|DES|LE|LA|LES)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
}

// POST /api/mouvements-stock - Créer un mouvement de stock
exports.createMouvementStock = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const {
            product_id,
            entrepot_id,
            station_id,
            user_id,
            entrepot_dest_id,
            type,
            quantite,
            date,
            reference_document,
            document_id,
            transfert_leg
        } = req.body;

        const legLower = String(transfert_leg || '').toLowerCase();
        const isTransfertEntreeLeg =
            legLower === 'entree' || legLower === 'destination' || legLower === 'arrivee';
        const hasEntrepotDest =
            entrepot_dest_id != null && entrepot_dest_id !== '' && String(entrepot_dest_id).trim() !== '';

        // 2e POST transfert : le client envoie souvent type "INVENTAIRE" — même type document que la sortie : BON TRANSFERT
        let typeForLookup = String(type || '').trim();
        if (isTransfertEntreeLeg) {
            typeForLookup = 'BON TRANSFERT';
        } else if (hasEntrepotDest && normaliserTypeDocumentTitre(typeForLookup) === 'INVENTAIRE') {
            typeForLookup = 'BON TRANSFERT';
        }

        // Validation des champs obligatoires
        if (!product_id || !entrepot_id || !station_id || !user_id || !type || quantite == null) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs product_id, entrepot_id, station_id, user_id, type et quantite sont obligatoires'
            });
        }

        // Vérifier que le produit existe dans la table products locale
        const product = await Product.findByPk(Number(product_id), { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Produit avec l'ID ${product_id} introuvable. Veuillez d'abord créer le produit.`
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

        // station_id et user_id : valeurs fournies par le client (pas d’imposition d’égalité avec l’entrepôt)
        const stationNum = Number(station_id);
        const userNum = Number(user_id);

        // Vérifier que le type existe dans la table type_documents du module document
        // Recherche flexible : insensible à la casse et aux variations (ex: "BON LIVRAISON" = "BON DE LIVRAISON")
        const typeRecherche = typeForLookup.toUpperCase();
        
        // Fonction pour normaliser le texte (supprimer les mots comme "DE", "DU", espaces multiples)
        const normaliserTexte = (texte) => {
            return texte.toUpperCase()
                .replace(/\b(DE|DU|DES|LE|LA|LES)\b/gi, '')
                .replace(/\s+/g, ' ')
                .trim();
        };
        
        const typeNormalise = normaliserTexte(typeRecherche);
        
        // Récupérer tous les types disponibles
        const tousLesTypes = await TypeDocument.findAll({
            attributes: ['id', 'titre'],
            order: [['titre', 'ASC']]
        });
        
        // Chercher une correspondance exacte d'abord
        let typeDocument = tousLesTypes.find(t => 
            t.titre.toUpperCase() === typeRecherche
        );
        
        // Si pas de correspondance exacte, chercher une correspondance normalisée
        if (!typeDocument) {
            typeDocument = tousLesTypes.find(t => {
                const titreNormalise = normaliserTexte(t.titre);
                return titreNormalise === typeNormalise;
            });
        }
        
        // Si toujours pas trouvé, chercher une correspondance partielle (contient)
        if (!typeDocument) {
            typeDocument = tousLesTypes.find(t => {
                const titreUpper = t.titre.toUpperCase();
                const titreNormalise = normaliserTexte(titreUpper);
                return titreNormalise.includes(typeNormalise) || typeNormalise.includes(titreNormalise);
            });
        }
        
        // Si toujours pas trouvé, retourner une erreur avec suggestions
        if (!typeDocument) {
            await transaction.rollback();
            
            // Trouver les types les plus proches (suggestions)
            const suggestions = tousLesTypes
                .map(t => ({
                    titre: t.titre,
                    score: calculerSimilarite(typeNormalise, normaliserTexte(t.titre))
                }))
                .filter(s => s.score > 0.5)
                .sort((a, b) => b.score - a.score)
                .slice(0, 3)
                .map(s => s.titre);
            
            return res.status(400).json({
                success: false,
                message: `Le type "${type}" n'existe pas dans le module document. Veuillez utiliser un type valide.`,
                types_disponibles: tousLesTypes.map(t => t.titre),
                suggestions: suggestions.length > 0 ? suggestions : null,
                type_envoye: type,
                note: 'Le type doit correspondre exactement au titre dans type_documents. Recherche flexible activée pour les variations.'
            });
        }
        
        // Utiliser le titre exact du type_document pour la sauvegarde
        const typeExact = typeDocument.titre;

        // Récupérer ou créer le stock actuel
        let stock = await Stock.findOne({
            where: {
                entrepot_id: Number(entrepot_id),
                product_id: Number(product_id)
            },
            transaction
        });

        const stock_avant = stock ? parseFloat(stock.quantity) : 0.000;
        let stock_apres = stock_avant;

        const quantiteNum = parseFloat(quantite);
        if (!Number.isFinite(quantiteNum)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'quantite invalide (nombre fini requis, positif ou négatif)'
            });
        }

        // Types « directionnels » (livraison, réception, transfert, avoir) : le sens est imposé par le type ;
        // on utilise |quantite| pour que -2 et +2 représentent la même masse (ex. BL -2 = sortie de 2, pas +2 en stock).
        // INVENTAIRE : quantité signée = ajustement réel (+/-) sur le stock.
        const qAbs = Math.abs(quantiteNum);
        const typeNorm = normaliserTypeDocumentTitre(typeExact);

        if (typeNorm === 'INVENTAIRE') {
            stock_apres = stock_avant + quantiteNum;
        } else if (typeNorm === 'BON RECEPTION' || typeNorm === 'BON RÉCEPTION' || typeNorm === 'AVOIR') {
            stock_apres = stock_avant + qAbs;
        } else if (typeNorm === 'BON LIVRAISON') {
            stock_apres = stock_avant - qAbs;
        } else if (typeNorm === 'BON TRANSFERT') {
            const leg = String(transfert_leg || 'sortie').toLowerCase();
            if (leg === 'entree' || leg === 'destination' || leg === 'arrivee') {
                stock_apres = stock_avant + qAbs;
            } else {
                stock_apres = stock_avant - qAbs;
                if (stock_apres < 0) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: `Stock insuffisant pour le transfert. Stock actuel: ${stock_avant}, sortie demandée: ${qAbs}`
                    });
                }
            }
        } else {
            stock_apres = stock_avant + quantiteNum;
            console.warn(
                `Type de mouvement non reconnu pour le stock: "${typeExact}" (normalisé: "${typeNorm}"). Traité comme ajout de stock par défaut.`
            );
        }

        // Préparer le type pour la sauvegarde
        const typeToSave = String(type).trim();
        
        // Vérification supplémentaire du type
        if (!typeToSave || typeToSave === '') {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le type ne peut pas être vide'
            });
        }

        const statutDocument = document_id
            ? await getStatutTitreFromDocumentId(document_id)
            : null;

        // Créer le mouvement de stock
        // Sauvegarder le type exact du type_document (pas la valeur envoyée)
        let mouvementStock;
        try {
            mouvementStock = await MouvementStock.create({
                product_id: Number(product_id),
                entrepot_id: Number(entrepot_id),
                station_id: stationNum,
                user_id: userNum,
                entrepot_dest_id: entrepot_dest_id != null && entrepot_dest_id !== '' ? Number(entrepot_dest_id) : null,
                type: typeExact, // Utiliser le titre exact du type_document
                quantite: quantiteNum,
                stock_avant,
                stock_apres,
                date: date ? new Date(date) : new Date(),
                reference_document: toNull(reference_document),
                document_id: document_id ? Number(document_id) : null,
                statut: statutDocument
            }, { transaction });
            
            // Vérifier immédiatement après création si le type a été sauvegardé
            if (!mouvementStock.type || mouvementStock.type === '') {
                console.error(`ERREUR: Type vide après création. Type envoyé: "${type}", Type sauvegardé: "${mouvementStock.type}"`);
                await transaction.rollback();
                return res.status(500).json({
                    success: false,
                    message: 'Erreur: Le type n\'a pas été sauvegardé. La base de données doit être migrée. Veuillez exécuter le script SQL: MIGRATION_IMMEDIATE_REMOVE_ENUM.sql',
                    error: 'Type vide après création - Migration ENUM requise',
                    type_envoye: type,
                    type_sauvegarde: mouvementStock.type || '(vide)'
                });
            }
        } catch (createError) {
            await transaction.rollback();
            console.error('Erreur lors de la création du mouvement:', createError);
            
            // Vérifier si c'est une erreur liée à l'ENUM
            if (createError.name === 'SequelizeDatabaseError' && 
                (createError.message.includes('enum') || createError.message.includes('ENUM') || 
                 createError.message.includes('Data truncated') || createError.message.includes('Incorrect enum value'))) {
                return res.status(500).json({
                    success: false,
                    message: `Erreur ENUM: Le type "${type}" n'est pas accepté par la base de données. Veuillez exécuter le script SQL: MIGRATION_IMMEDIATE_REMOVE_ENUM.sql pour supprimer la contrainte ENUM.`,
                    error: 'Erreur ENUM - Migration requise',
                    type_envoye: type
                });
            }
            
            throw createError;
        }

        // Mettre à jour ou créer le stock (traçabilité station / user alignée sur le mouvement)
        if (stock) {
            await stock.update({
                quantity: stock_apres,
                station_id: stationNum,
                user_id: userNum
            }, { transaction });
        } else {
            stock = await Stock.create({
                entrepot_id: Number(entrepot_id),
                product_id: Number(product_id),
                quantity: stock_apres,
                station_id: stationNum,
                user_id: userNum
            }, { transaction });
        }

        await transaction.commit();

        // Recharger le mouvement depuis la base de données pour s'assurer d'avoir les bonnes valeurs
        const mouvement = await MouvementStock.findByPk(mouvementStock.id, {
            include: [
                { model: Product, as: 'product' },
                { model: Entrepot, as: 'entrepot' }
            ]
        });

        // Vérification finale du type après récupération
        if (!mouvement || !mouvement.type || mouvement.type === '') {
            console.error(`ERREUR CRITIQUE: Type vide après récupération. Type envoyé: "${type}", ID mouvement: ${mouvementStock.id}`);
            return res.status(500).json({
                success: false,
                message: 'Erreur: Le type n\'a pas été sauvegardé correctement dans la base de données. Veuillez exécuter le script SQL: EXECUTER_MAINTENANT.sql pour supprimer la contrainte ENUM.',
                error: 'Type vide après récupération - Migration ENUM requise',
                type_envoye: type,
                mouvement_id: mouvementStock.id,
                instruction: 'Exécutez: USE erp_stocks; ALTER TABLE mouvement_stock MODIFY COLUMN type VARCHAR(50) NOT NULL;'
            });
        }

        // Ajouter un avertissement si le stock est négatif (backorder)
        let message = 'Mouvement de stock créé avec succès';
        if (stock_apres < 0) {
            message += `. Attention: Stock négatif (${stock_apres}). Commande en attente (backorder).`;
        }

        return res.status(201).json({
            success: true,
            message: message,
            data: mouvement,
            warning: stock_apres < 0 ? `Stock négatif détecté: ${stock_apres}. Ceci indique une commande en attente (backorder).` : null
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la création du mouvement de stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/mouvements-stock - Récupérer tous les mouvements de stock (pagination : page, limit)
exports.getAllMouvementsStock = async (req, res) => {
    try {
        const pageRaw = parseInt(req.query.page, 10);
        const limitRaw = parseInt(req.query.limit, 10);
        const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? pageRaw : 1;
        const limit = Math.min(
            Math.max(Number.isFinite(limitRaw) && limitRaw >= 1 ? limitRaw : 10, 1),
            500
        );
        const offset = (page - 1) * limit;

        const where = {};
        
        // Filtres optionnels
        if (req.query.product_id) {
            where.product_id = Number(req.query.product_id);
        }
        if (req.query.entrepot_id) {
            where.entrepot_id = Number(req.query.entrepot_id);
        }
        if (req.query.entrepot_dest_id) {
            where.entrepot_dest_id = Number(req.query.entrepot_dest_id);
        }
        if (req.query.type) {
            where.type = req.query.type;
        }
        if (req.query.document_id) {
            where.document_id = Number(req.query.document_id);
        }
        if (req.query.station_id) {
            if (!Number.isInteger(Number(req.query.station_id)) || Number(req.query.station_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'station_id invalide (entier positif requis)'
                });
            }
            where.station_id = Number(req.query.station_id);
        }
        if (req.query.user_id) {
            if (!Number.isInteger(Number(req.query.user_id)) || Number(req.query.user_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'user_id invalide (entier positif requis)'
                });
            }
            where.user_id = Number(req.query.user_id);
        }
        if (req.query.date_from) {
            where.date = { [Op.gte]: new Date(req.query.date_from) };
        }
        if (req.query.date_to) {
            where.date = {
                ...where.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        const { count, rows } = await MouvementStock.findAndCountAll({
            where,
            include: [
                { model: Product, as: 'product', required: false },
                { model: Entrepot, as: 'entrepot', required: false }
            ],
            distinct: true,
            order: [['date', 'DESC'], ['created_at', 'DESC']],
            limit,
            offset
        });

        const totalPages = count === 0 ? 0 : Math.ceil(count / limit);

        return res.status(200).json({
            success: true,
            data: {
                mouvements_stock: rows,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: count > 0 && page < totalPages,
                    has_prev: page > 1,
                    page,
                    limit,
                    pages: totalPages,
                    total: count
                }
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des mouvements de stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/mouvements-stock/:id - Récupérer un mouvement de stock par ID
exports.getMouvementStockById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        const mouvementStock = await MouvementStock.findByPk(Number(id), {
            include: [
                { model: Product, as: 'product' },
                { model: Entrepot, as: 'entrepot' }
            ]
        });

        if (!mouvementStock) {
            return res.status(404).json({
                success: false,
                message: 'Mouvement de stock introuvable'
            });
        }

        return res.status(200).json({
            success: true,
            data: mouvementStock
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du mouvement de stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// DELETE /api/mouvements-stock/:id - Supprimer un mouvement de stock
// Note: La suppression d'un mouvement nécessite de recalculer le stock
exports.deleteMouvementStock = async (req, res) => {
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

        const mouvementStock = await MouvementStock.findByPk(Number(id), { transaction });
        if (!mouvementStock) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Mouvement de stock introuvable'
            });
        }

        // Récupérer le stock actuel
        const stock = await Stock.findOne({
            where: {
                entrepot_id: mouvementStock.entrepot_id,
                product_id: mouvementStock.product_id
            },
            transaction
        });

        if (!stock) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Stock introuvable pour ce mouvement'
            });
        }

        // Annuler l’effet du mouvement (cohérent avec quantités signées et tous les types)
        const avant = parseFloat(mouvementStock.stock_avant);
        const apres = parseFloat(mouvementStock.stock_apres);
        const delta = apres - avant;
        let nouveauStock = parseFloat(stock.quantity) - delta;

        if (nouveauStock < 0) {
            nouveauStock = 0;
        }

        // Mettre à jour le stock
        await stock.update({
            quantity: nouveauStock
        }, { transaction });

        // Supprimer le mouvement
        await mouvementStock.destroy({ transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Mouvement de stock supprimé avec succès. Stock recalculé.',
            nouveau_stock: nouveauStock
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur lors de la suppression du mouvement de stock:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/mouvements-stock/product/:product_id - Récupérer les mouvements d'un produit
// station_id et user_id sont obligatoires (query ou body JSON).
exports.getMouvementsByProduct = async (req, res) => {
    try {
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

        const stationRaw = req.body?.station_id ?? req.query.station_id;
        const userRaw = req.body?.user_id ?? req.query.user_id;
        if (
            stationRaw === undefined ||
            stationRaw === null ||
            String(stationRaw).trim() === '' ||
            userRaw === undefined ||
            userRaw === null ||
            String(userRaw).trim() === ''
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'Les champs station_id et user_id sont obligatoires pour lister les mouvements par produit (fournissez-les en query string ou dans le body).'
            });
        }
        if (!Number.isInteger(Number(stationRaw)) || Number(stationRaw) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'station_id invalide (entier positif requis)'
            });
        }
        if (!Number.isInteger(Number(userRaw)) || Number(userRaw) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'user_id invalide (entier positif requis)'
            });
        }

        const whereProduct = {
            product_id: Number(product_id),
            station_id: Number(stationRaw),
            user_id: Number(userRaw)
        };

        const { count, rows } = await MouvementStock.findAndCountAll({
            where: whereProduct,
            include: [
                { model: Entrepot, as: 'entrepot', required: false },
                { model: Product, as: 'product', required: false }
            ],
            order: [['date', 'DESC']],
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: {
                mouvements_stock: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des mouvements par produit:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/mouvements-stock/entrepot/:entrepot_id - Récupérer les mouvements d'un entrepôt
exports.getMouvementsByEntrepot = async (req, res) => {
    try {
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

        const whereEntrepot = { entrepot_id: Number(entrepot_id) };
        if (req.query.user_id) {
            if (!Number.isInteger(Number(req.query.user_id)) || Number(req.query.user_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'user_id invalide (entier positif requis)'
                });
            }
            whereEntrepot.user_id = Number(req.query.user_id);
        }
        if (req.query.station_id) {
            if (!Number.isInteger(Number(req.query.station_id)) || Number(req.query.station_id) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'station_id invalide (entier positif requis)'
                });
            }
            whereEntrepot.station_id = Number(req.query.station_id);
        }

        const { count, rows } = await MouvementStock.findAndCountAll({
            where: whereEntrepot,
            include: [
                { model: Product, as: 'product', required: false }
            ],
            order: [['date', 'DESC']],
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            data: {
                mouvements_stock: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des mouvements par entrepôt:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// GET /api/mouvements-stock/types - Récupérer tous les types de documents disponibles
exports.getTypesDisponibles = async (req, res) => {
    try {
        const typesDisponibles = await TypeDocument.findAll({
            attributes: ['id', 'titre', 'description'],
            order: [['titre', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Types de documents disponibles récupérés avec succès',
            data: typesDisponibles,
            note: 'Utilisez le champ "titre" comme valeur pour le champ "type" lors de la création d\'un mouvement de stock'
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des types disponibles:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};
