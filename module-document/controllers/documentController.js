const { Op } = require('sequelize');
const { Document, Client, TypeDocument, TypeDocumentRefCounter, StatutDocument, LigneDocument, AjoutLigne, Projet, Entreprise, CoordonneBancaire, Fornisseur, Entrepot, ParametrageDoc, ReferenceModelConfig, Taxe, LigneDocumentTaxe, ChampAjoute, sequelize } = require('../models');
const { syncBonTransfertMouvementsStock } = require('../services/bonTransfertStockSync');
const {
    createChampsAjoutesForDocument,
    replaceChampsAjoutesForDocument,
    buildIncludeChampsAjoutes
} = require('../utils/champsAjoutesHelper');

const INCLUDE_CHAMPS_AJOUTES = buildIncludeChampsAjoutes(ChampAjoute);

/**
 * Génère ref_externe selon le modèle (reference_model_config) et le type de document.
 * Avec type_document_id : préfixe depuis type_documents.prefix, compteur depuis type_document_ref_counters (station_id, user_id, type_document_id).
 * Sans type_document_id, le compteur reste celui de reference_model_config (comportement historique).
 * @param {Object} transaction - Transaction Sequelize
 * @param {number} modelType - Type de modèle (1-5), optionnel
 * @param {number} typeDocumentId - ID type_documents
 * @param {number|null|undefined} stationId - Station du document (absent / null → 0)
 * @param {number|null|undefined} userId - Utilisateur (pour le compteur par triplet)
 * @returns {Promise<Object>} { refExterne, modelType }
 */
const parseStationIdForRefCounter = (stationId) => {
    if (stationId === null || stationId === undefined || stationId === '') return 0;
    const n = parseInt(stationId, 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
};

const parseUserIdForRefCounter = (userId) => {
    if (userId === null || userId === undefined || userId === '') return 0;
    const n = parseInt(userId, 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
};

const generateRefExterne = async (transaction = null, modelType = null, typeDocumentId = null, stationId = null, userId = null) => {
    try {
        let prefixToUse = 'FAC';
        let newCounter;

        const effectiveModelType = (modelType && modelType >= 1 && modelType <= 5) ? modelType : 1;

        let config = await ReferenceModelConfig.findOne({
            where: { model_type: effectiveModelType },
            transaction
        });

        if (!config) {
            config = await ReferenceModelConfig.create({
                model_type: effectiveModelType,
                current_counter: 0,
                prefix: effectiveModelType <= 2 ? 'FAC' : null,
                created_at: new Date(),
                updated_at: new Date()
            }, { transaction });
        }

        if (typeDocumentId) {
            const findOpts = { transaction };
            if (transaction && transaction.LOCK) {
                findOpts.lock = transaction.LOCK.UPDATE;
            }
            const typeDocument = await TypeDocument.findByPk(typeDocumentId, findOpts);

            if (typeDocument) {
                if (typeDocument.prefix) {
                    prefixToUse = String(typeDocument.prefix).trim().toUpperCase() || 'FAC';
                }
                const sid = parseStationIdForRefCounter(stationId);
                const uid = parseUserIdForRefCounter(userId);

                const counterFindOpts = {
                    where: {
                        station_id: sid,
                        user_id: uid,
                        type_document_id: typeDocumentId
                    },
                    transaction
                };
                if (transaction && transaction.LOCK) {
                    counterFindOpts.lock = transaction.LOCK.UPDATE;
                }

                let counterRow = await TypeDocumentRefCounter.findOne(counterFindOpts);

                if (!counterRow) {
                    try {
                        counterRow = await TypeDocumentRefCounter.create({
                            station_id: sid,
                            user_id: uid,
                            type_document_id: typeDocumentId,
                            ref_counter: 0
                        }, { transaction });
                    } catch (createErr) {
                        if (createErr.name === 'SequelizeUniqueConstraintError') {
                            counterRow = await TypeDocumentRefCounter.findOne(counterFindOpts);
                        } else {
                            throw createErr;
                        }
                    }
                }

                if (counterRow) {
                    const current = counterRow.ref_counter != null ? Number(counterRow.ref_counter) : 0;
                    newCounter = current + 1;
                    await counterRow.update({
                        ref_counter: newCounter,
                        updated_at: new Date()
                    }, { transaction });
                } else {
                    prefixToUse = config.prefix || 'FAC';
                    newCounter = (config.current_counter || 0) + 1;
                    await config.update({
                        current_counter: newCounter,
                        updated_at: new Date()
                    }, { transaction });
                }
            } else {
                prefixToUse = config.prefix || 'FAC';
                newCounter = (config.current_counter || 0) + 1;
                await config.update({
                    current_counter: newCounter,
                    updated_at: new Date()
                }, { transaction });
            }
        } else {
            prefixToUse = config.prefix || 'FAC';
            newCounter = (config.current_counter || 0) + 1;
            await config.update({
                current_counter: newCounter,
                updated_at: new Date()
            }, { transaction });
        }

        const year = new Date().getFullYear();
        const counter = String(newCounter).padStart(6, '0');

        let refExterne;
        switch (config.model_type) {
            case 1:
                refExterne = `${prefixToUse}-${counter}`;
                break;
            case 2:
                refExterne = `${prefixToUse}-${year}-${counter}`;
                break;
            case 3:
                refExterne = `${year}-${counter}`;
                break;
            case 4:
                refExterne = `${year}${counter}`;
                break;
            case 5:
                refExterne = counter;
                break;
            default:
                refExterne = `${prefixToUse}-${counter}`;
        }

        return {
            refExterne,
            modelType: config.model_type
        };
    } catch (error) {
        console.error('❌ Erreur lors de la génération de ref_externe:', error);
        const year = new Date().getFullYear().toString().slice(-2);
        const randomId = Math.floor(Math.random() * 10000);
        return {
            refExterne: `DOC-${year}-${randomId}`,
            modelType: 1
        };
    }
};

/**
 * Fonction helper pour exécuter findAndCountAll avec gestion d'erreur DEFINER
 * @param {Object} options - Options pour findAndCountAll
 * @returns {Object} Résultat avec count et rows
 */
const findAndCountAllWithDefinerFallback = async (options) => {
    try {
        return await Document.findAndCountAll(options);
    } catch (definerError) {
        // Si erreur DEFINER, essayer sans la relation entrepot
        if (definerError.code === 'ER_NO_SUCH_USER' && definerError.errno === 1449) {
            console.warn('⚠️ Erreur DEFINER détectée, récupération sans relation entrepot');
            
            // Créer une copie des options sans entrepot
            const optionsWithoutEntrepot = {
                ...options,
                include: options.include ? options.include.filter(inc => inc.as !== 'entrepot') : []
            };
            
            try {
                return await Document.findAndCountAll(optionsWithoutEntrepot);
            } catch (secondError) {
                // Si toujours en erreur, essayer avec seulement les relations de base
                if (secondError.code === 'ER_NO_SUCH_USER' && secondError.errno === 1449) {
                    console.warn('⚠️ Erreur DEFINER persistante, récupération minimale');
                    const minimalOptions = {
                        ...options,
                        include: options.include ? options.include.filter(inc => 
                            ['typeDocument', 'statut'].includes(inc.as)
                        ) : []
                    };
                    try {
                        return await Document.findAndCountAll(minimalOptions);
                    } catch (thirdError) {
                        // Dernier recours : récupération sans aucune relation
                        console.warn('⚠️ Récupération sans relations');
                        return await Document.findAndCountAll({
                            where: options.where,
                            limit: options.limit,
                            offset: options.offset,
                            order: options.order,
                            distinct: options.distinct
                        });
                    }
                } else {
                    throw secondError;
                }
            }
        } else {
            throw definerError;
        }
    }
};

/**
 * Fonction helper pour charger les entrepots séparément (évite les erreurs DEFINER)
 * @param {Array} documents - Tableau de documents
 * @returns {Array} Documents avec entrepots chargés
 */
const loadEntrepotsForDocuments = async (documents) => {
    return Promise.all(documents.map(async (doc) => {
        const docJson = doc.toJSON ? doc.toJSON() : doc;
        if (docJson.entrepot_id) {
            try {
                const entrepot = await Entrepot.findByPk(docJson.entrepot_id);
                if (entrepot) {
                    docJson.entrepot = entrepot.toJSON ? entrepot.toJSON() : entrepot;
                }
            } catch (err) {
                // Ignorer silencieusement les erreurs de chargement entrepot
                // La table entrepots est dans erp_stocks, pas erp_document
                // Ne pas logger pour éviter le spam dans les logs
                if (err.message && !err.message.includes("doesn't exist")) {
                    // Logger seulement les erreurs autres que "table doesn't exist"
                    console.warn(`⚠️ Impossible de charger l'entrepot ${docJson.entrepot_id}:`, err.message);
                }
            }
        }
        return docJson;
    }));
};

/**
 * Fonction utilitaire pour récupérer la référence interne (ref_interne) d'un produit
 * @param {Number} productId - ID du produit
 * @returns {String|null} Référence interne du produit ou null
 */
const getProductRefInterne = async(productId) => {
    if (!productId) {
        console.log(`⚠️ getProductRefInterne: productId est null ou undefined`);
        return null;
    }

    console.log(`🔍 Récupération de ref_interne pour le produit ${productId}...`);

    try {
        // Méthode 1: Essayer de récupérer le produit via Sequelize
        try {
            const { Product } = require('../../products/models');
            console.log(`📦 Tentative 1: Récupération via Sequelize Product model...`);
            
            let product;
            try {
                product = await Product.findByPk(productId, {
                    attributes: ['id', 'ref_interne']
                });
                
                if (product) {
                    const productData = product.toJSON ? product.toJSON() : product;
                    const refInterne = productData.ref_interne || null;
                    console.log(`✅ Produit ${productId} trouvé via Sequelize, ref_interne: ${refInterne}`);
                    return refInterne;
                } else {
                    console.warn(`⚠️ Produit ${productId} non trouvé via Sequelize Product model`);
                }
            } catch (refError) {
                console.warn(`⚠️ Erreur lors de la récupération Sequelize:`, refError.message);
                // Continuer avec la méthode SQL
            }
        } catch (sequelizeError) {
            console.warn(`⚠️ Erreur Sequelize (modèle non disponible):`, sequelizeError.message);
        }

        // Méthode 2: Rechercher dans toutes les bases de données avec requête SQL directe
        console.log(`📦 Tentative 2: Recherche SQL directe dans toutes les bases de données...`);
        
        try {
            // Rechercher toutes les bases de données contenant la table products
            const [dbResults] = await sequelize.query(`
                SELECT DISTINCT TABLE_SCHEMA 
                FROM information_schema.TABLES 
                WHERE TABLE_NAME = 'products'
            `);
            
            console.log(`🔍 Bases de données trouvées avec table products:`, dbResults?.map(r => r.TABLE_SCHEMA) || []);
            
            if (dbResults && dbResults.length > 0) {
                // Essayer chaque base de données trouvée
                for (const dbResult of dbResults) {
                    const productsDb = dbResult.TABLE_SCHEMA;
                    console.log(`🔍 Recherche dans la base: ${productsDb}`);
                    
                    try {
                        // Vérifier si la colonne ref_interne existe
                        const [columnCheck] = await sequelize.query(`
                            SELECT COLUMN_NAME 
                            FROM information_schema.COLUMNS 
                            WHERE TABLE_SCHEMA = :dbName 
                            AND TABLE_NAME = 'products' 
                            AND COLUMN_NAME = 'ref_interne'
                            LIMIT 1
                        `, {
                            replacements: { dbName: productsDb },
                            type: sequelize.QueryTypes.SELECT
                        });
                        
                        const hasRefInterneColumn = columnCheck && Array.isArray(columnCheck) && columnCheck.length > 0;
                        
                        if (hasRefInterneColumn) {
                            console.log(`✅ Colonne ref_interne trouvée dans ${productsDb}.products`);
                            
                            // Récupérer le produit
                            const query = `SELECT id, ref_interne FROM \`${productsDb}\`.products WHERE id = :productId LIMIT 1`;
                            const productResults = await sequelize.query(query, {
                                replacements: { productId: parseInt(productId) },
                                type: sequelize.QueryTypes.SELECT
                            });
                            
                            console.log(`📊 Résultats de la requête pour produit ${productId}:`, productResults);
                            
                            if (productResults && Array.isArray(productResults) && productResults.length > 0) {
                                const refInterne = productResults[0].ref_interne || null;
                                console.log(`✅ Produit ${productId} trouvé dans ${productsDb}, ref_interne: ${refInterne}`);
                                return refInterne;
                            } else {
                                console.warn(`⚠️ Produit ${productId} non trouvé dans ${productsDb}.products`);
                            }
                        } else {
                            console.warn(`⚠️ Colonne ref_interne n'existe pas dans ${productsDb}.products`);
                        }
                    } catch (dbError) {
                        console.warn(`⚠️ Erreur lors de la recherche dans ${productsDb}:`, dbError.message);
                        continue; // Essayer la base suivante
                    }
                }
            } else {
                console.warn(`⚠️ Aucune base de données avec table products trouvée`);
            }
        } catch (sqlError) {
            console.error(`❌ Erreur lors de la récupération SQL de ref_interne du produit ${productId}:`, sqlError.message);
            console.error(`   Stack:`, sqlError.stack);
        }
    } catch (error) {
        console.error(`❌ Erreur générale lors de la récupération de ref_interne du produit ${productId}:`, error.message);
        console.error(`   Stack:`, error.stack);
    }
    
    console.warn(`⚠️ Impossible de récupérer ref_interne pour le produit ${productId}, retour null`);
    return null;
};

/**
 * Fonction utilitaire pour récupérer la description d'un produit
 * @param {Number} productId - ID du produit
 * @returns {String|null} Description du produit ou null
 */
const getProductDescription = async(productId) => {
    if (!productId) {
        return null;
    }

    try {
        // Essayer de récupérer le produit via Sequelize
        try {
            const { Product } = require('../../products/models');
            let product;
            try {
                product = await Product.findByPk(productId, {
                    attributes: ['id', 'description']
                });
            } catch (descError) {
                // Si erreur liée à la colonne description, réessayer sans
                if (descError.message && descError.message.includes('description')) {
                    return null;
                } else {
                    throw descError;
                }
            }
            
            if (product) {
                const productData = product.toJSON ? product.toJSON() : product;
                return productData.description || null;
            }
        } catch (sequelizeError) {
            // Si erreur Sequelize, essayer avec requête SQL directe
            try {
                // Rechercher la base de données des produits
                const [dbResults] = await sequelize.query(`
                    SELECT TABLE_SCHEMA 
                    FROM information_schema.TABLES 
                    WHERE TABLE_NAME = 'products' 
                    LIMIT 1
                `);
                
                if (dbResults && dbResults.length > 0) {
                    const productsDb = dbResults[0].TABLE_SCHEMA;
                    
                    // Vérifier d'abord si la colonne description existe
                    const [columnCheck] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM information_schema.COLUMNS 
                        WHERE TABLE_SCHEMA = :dbName 
                        AND TABLE_NAME = 'products' 
                        AND COLUMN_NAME = 'description'
                        LIMIT 1
                    `, {
                        replacements: { dbName: productsDb },
                        type: sequelize.QueryTypes.SELECT
                    });
                    
                    const hasDescriptionColumn = columnCheck && Array.isArray(columnCheck) && columnCheck.length > 0;
                    
                    if (hasDescriptionColumn) {
                        const query = `SELECT description FROM \`${productsDb}\`.products WHERE id = :productId LIMIT 1`;
                        const productResults = await sequelize.query(query, {
                            replacements: { productId },
                            type: sequelize.QueryTypes.SELECT
                        });
                        
                        if (productResults && Array.isArray(productResults) && productResults.length > 0) {
                            return productResults[0].description || null;
                        }
                    }
                }
            } catch (sqlError) {
                console.warn(`⚠️ Erreur lors de la récupération SQL de la description du produit ${productId}:`, sqlError.message);
            }
        }
    } catch (error) {
        console.warn(`⚠️ Erreur lors de la récupération de la description du produit ${productId}:`, error.message);
    }
    
    return null;
};

/** Champs produit sur lignes_document : code_bar, couleur, taille, ref_interne (+ reference). Accepte code_barre en alias. */
function buildLigneDocumentProduitFields(ligne, productReference) {
    const trimOrNull = (v) => {
        if (v === undefined || v === null) return null;
        const s = String(v).trim();
        return s === '' ? null : s;
    };
    const refFromProduct = productReference != null && String(productReference).trim() !== ''
        ? String(productReference).trim()
        : null;
    const refInterneExplicit = trimOrNull(ligne.ref_interne);
    const ref_interne = refInterneExplicit ?? refFromProduct;
    const referenceExplicit = trimOrNull(ligne.reference);
    const reference = referenceExplicit ?? ref_interne ?? refFromProduct;
    return {
        code_bar: trimOrNull(ligne.code_bar) ?? trimOrNull(ligne.code_barre),
        couleur: trimOrNull(ligne.couleur),
        taille: trimOrNull(ligne.taille),
        ref_interne,
        reference
    };
}

/**
 * Fonction utilitaire pour enrichir une ligne de document avec les informations du produit (description)
 * @param {Object} ligne - Ligne de document Sequelize ou JSON
 * @returns {Object} Ligne enrichie avec les informations du produit
 */
const enrichLigneWithProduct = async(ligne) => {
    // Convertir en JSON si c'est une instance Sequelize, en préservant les sous-objets
    let ligneData;
    if (ligne && typeof ligne.toJSON === 'function') {
        ligneData = ligne.toJSON();
    } else {
        ligneData = ligne;
    }
    
    // Si pas de product_id, retourner la ligne telle quelle
    if (!ligneData || !ligneData.product_id) {
        return ligneData;
    }

    console.log(`🔍 Enrichissement de la ligne ${ligneData.id} avec le produit ${ligneData.product_id}`);

    try {
        // Essayer de récupérer le produit via Sequelize
        try {
            const { Product } = require('../../products/models');
            // Essayer d'abord avec description, si erreur, réessayer sans
            let product;
            try {
                product = await Product.findByPk(ligneData.product_id, {
                    attributes: ['id', 'description', 'libelle', 'prix_ht', 'tva_id'] // Inclure description et autres infos utiles
                });
            } catch (descError) {
                // Si erreur liée à la colonne description, réessayer sans
                if (descError.message && descError.message.includes('description')) {
                    console.warn(`⚠️ Colonne description non trouvée, récupération sans cette colonne`);
                    product = await Product.findByPk(ligneData.product_id, {
                        attributes: ['id', 'libelle', 'prix_ht', 'tva_id']
                    });
                } else {
                    throw descError;
                }
            }
            
            if (product) {
                const productData = product.toJSON ? product.toJSON() : product;
                console.log(`✅ Produit ${ligneData.product_id} récupéré via Sequelize, description: ${productData.description !== undefined ? (productData.description ? 'présente' : 'absente') : 'colonne non existante'}`);
                // Préserver tous les attributs de la ligne, y compris les sous-objets comme ajout_ligne
                return {
                    ...ligneData,
                    product: {
                        id: productData.id,
                        description: productData.description !== undefined ? (productData.description || null) : null,
                        libelle: productData.libelle || null,
                        prix_ht: productData.prix_ht || null,
                        tva_id: productData.tva_id || null
                    }
                };
            } else {
                console.warn(`⚠️ Produit ${ligneData.product_id} non trouvé via Sequelize`);
            }
        } catch (sequelizeError) {
            // Si erreur Sequelize, essayer avec requête SQL directe
            console.warn(`⚠️ Erreur Sequelize pour produit ${ligneData.product_id}, tentative avec requête SQL directe:`, sequelizeError.message);
            
            try {
                // Rechercher la base de données des produits
                const [dbResults] = await sequelize.query(`
                    SELECT TABLE_SCHEMA 
                    FROM information_schema.TABLES 
                    WHERE TABLE_NAME = 'products' 
                    LIMIT 1
                `);
                
                if (dbResults && dbResults.length > 0) {
                    const productsDb = dbResults[0].TABLE_SCHEMA;
                    console.log(`📦 Base de données des produits trouvée: ${productsDb}`);
                    
                    // Vérifier d'abord si la colonne description existe
                    const [columnCheck] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM information_schema.COLUMNS 
                        WHERE TABLE_SCHEMA = :dbName 
                        AND TABLE_NAME = 'products' 
                        AND COLUMN_NAME = 'description'
                        LIMIT 1
                    `, {
                        replacements: { dbName: productsDb },
                        type: sequelize.QueryTypes.SELECT
                    });
                    
                    const hasDescriptionColumn = columnCheck && Array.isArray(columnCheck) && columnCheck.length > 0;
                    
                    // Récupérer le produit avec sa description (si la colonne existe)
                    const descriptionField = hasDescriptionColumn ? 'description,' : '';
                    const query = hasDescriptionColumn 
                        ? `SELECT id, description, libelle, prix_ht, tva_id FROM \`${productsDb}\`.products WHERE id = :productId LIMIT 1`
                        : `SELECT id, libelle, prix_ht, tva_id FROM \`${productsDb}\`.products WHERE id = :productId LIMIT 1`;
                    
                    const productResults = await sequelize.query(query, {
                        replacements: { productId: ligneData.product_id },
                        type: sequelize.QueryTypes.SELECT
                    });
                    
                    if (productResults && Array.isArray(productResults) && productResults.length > 0) {
                        const product = productResults[0];
                        const description = hasDescriptionColumn ? (product.description || null) : null;
                        console.log(`✅ Produit ${ligneData.product_id} récupéré via SQL, description: ${description ? 'présente' : (hasDescriptionColumn ? 'absente' : 'colonne non existante')}`);
                        // Préserver tous les attributs de la ligne, y compris les sous-objets comme ajout_ligne
                        return {
                            ...ligneData,
                            product: {
                                id: product.id,
                                description: description,
                                libelle: product.libelle || null,
                                prix_ht: product.prix_ht || null,
                                tva_id: product.tva_id || null
                            }
                        };
                    } else {
                        console.warn(`⚠️ Produit ${ligneData.product_id} non trouvé via SQL`);
                    }
                } else {
                    console.warn(`⚠️ Aucune base de données avec table products trouvée`);
                }
            } catch (sqlError) {
                console.warn(`⚠️ Erreur lors de la récupération SQL du produit ${ligneData.product_id}:`, sqlError.message);
            }
        }
    } catch (error) {
        console.warn(`⚠️ Erreur lors de l'enrichissement de la ligne avec le produit ${ligneData.product_id}:`, error.message);
    }
    
    // En cas d'erreur, retourner la ligne sans enrichissement
    console.log(`⚠️ Retour de la ligne ${ligneData.id} sans enrichissement produit`);
    return ligneData;
};

/**
 * Fonction utilitaire pour enrichir les lignes d'un document avec les informations des produits
 * @param {Array} lignes - Tableau de lignes de document
 * @returns {Array} Tableau de lignes enrichies
 */
const enrichLignesWithProducts = async(lignes) => {
    if (!lignes || !Array.isArray(lignes)) {
        return [];
    }
    return Promise.all(lignes.map(ligne => enrichLigneWithProduct(ligne)));
};

const TAXE_ATTRS = ['id', 'taxes_id', 'nom', 'label', 'valeur', 'valeur_fixe', 'valeur_pourcentage', 'type', 'statut'];

/**
 * Récupère les données d'une taxe par son id (taxe_id stocké en lignes_document = taxes_id ou id dans la base produits)
 * @param {number} taxeId - ID de la taxe (taxes_id ou id dans products.taxes)
 * @returns {Promise<Object|null>} Données de la taxe ou null
 */
const getTaxeDetailsById = async(taxeId) => {
    if (taxeId == null || taxeId === '') return null;
    const id = parseInt(taxeId, 10);
    if (isNaN(id)) return null;
    try {
        try {
            const { Taxes } = require('../../products/models');
            let tax = await Taxes.findByPk(id, { attributes: TAXE_ATTRS });
            if (!tax) tax = await Taxes.findOne({ where: { taxes_id: id }, attributes: TAXE_ATTRS });
            if (tax) return tax.toJSON ? tax.toJSON() : tax;
            return null;
        } catch (sequelizeError) {
            const [dbResults] = await sequelize.query(`
                SELECT TABLE_SCHEMA FROM information_schema.TABLES WHERE TABLE_NAME = 'taxes' LIMIT 1
            `);
            if (!dbResults || dbResults.length === 0) return null;
            const productsDb = dbResults[0].TABLE_SCHEMA;
            const rows = await sequelize.query(`
                SELECT id, taxes_id, nom, label, valeur, valeur_fixe, valeur_pourcentage, type, statut
                FROM \`${productsDb}\`.taxes WHERE taxes_id = :tid OR id = :tid LIMIT 1
            `, { replacements: { tid: id }, type: sequelize.QueryTypes.SELECT });
            return (rows && rows[0]) ? rows[0] : null;
        }
    } catch (err) {
        console.warn(`⚠️ getTaxeDetailsById(${taxeId}):`, err.message);
        return null;
    }
};

/**
 * Récupère toutes les taxes associées à un produit (table products.taxes)
 * @param {number} productId - ID du produit
 * @returns {Promise<Array>} Tableau d'objets taxe (toujours un tableau, éventuellement vide)
 */
const getTaxesByProductId = async(productId) => {
    if (productId == null || productId === '') return [];
    const id = parseInt(productId, 10);
    if (isNaN(id)) return [];
    try {
        try {
            const { Taxes } = require('../../products/models');
            const taxes = await Taxes.findAll({
                where: { product_id: id },
                attributes: TAXE_ATTRS
            });
            return (taxes || []).map(t => t.toJSON ? t.toJSON() : t);
        } catch (sequelizeError) {
            const [dbResults] = await sequelize.query(`
                SELECT TABLE_SCHEMA FROM information_schema.TABLES WHERE TABLE_NAME = 'taxes' LIMIT 1
            `);
            if (!dbResults || dbResults.length === 0) return [];
            const productsDb = dbResults[0].TABLE_SCHEMA;
            const rows = await sequelize.query(`
                SELECT id, taxes_id, nom, label, valeur, valeur_fixe, valeur_pourcentage, type, statut
                FROM \`${productsDb}\`.taxes WHERE product_id = :pid
            `, { replacements: { pid: id }, type: sequelize.QueryTypes.SELECT });
            return Array.isArray(rows) ? rows : [];
        }
    } catch (err) {
        console.warn(`⚠️ getTaxesByProductId(${productId}):`, err.message);
        return [];
    }
};

/**
 * Enrichit les lignes d'un document avec les données des taxes en tableau (un produit peut avoir plusieurs taxes)
 * @param {Array} lignes - Tableau de lignes (lignesDocument)
 * @returns {Promise<Array>} Lignes avec taxe (array) ajouté
 */
/** Formate un objet taxe pour la réponse (taxe_id, nom, label + autres champs) */
/** Formate une taxe pour la réponse API (champs comme parametre : id, client_id, station_id, nom, label, valeur, ...) */
const formatTaxeForResponse = (t) => {
    if (!t) return null;
    const id = t.taxes_id ?? t.id ?? t.taxe_id;
    return {
        id,
        taxe_id: id,
        client_id: t.client_id ?? null,
        station_id: t.station_id ?? null,
        nom: t.nom ?? null,
        label: t.label ?? null,
        valeur: t.valeur != null ? parseFloat(t.valeur) : null,
        valeur_fixe: t.valeur_fixe,
        valeur_pourcentage: t.valeur_pourcentage,
        applique_avant_tva: t.applique_avant_tva,
        applique_apres_tva: t.applique_apres_tva,
        taxe_applique_sur_produits: t.taxe_applique_sur_produits,
        type: t.type ?? null,
        applique_sur_product: t.applique_sur_product,
        applique_sur_tous_document: t.applique_sur_tous_document !== undefined ? !!t.applique_sur_tous_document : true,
        statut: t.statut,
    };
};

/** Normalise le tableau taxe de la requête pour enregistrement (champs comme parametre : client_id, station_id, nom, label, valeur, ...) */
const normalizeTaxeForStorage = (taxeInput) => {
    if (!taxeInput) return [];
    if (!Array.isArray(taxeInput)) return [];
    return taxeInput.map(t => {
        if (typeof t === 'number') return { taxe_id: t, nom: null, label: null };
        const id = t.taxes_id ?? t.taxe_id ?? t.id;
        return {
            taxe_id: id,
            client_id: t.client_id ?? null,
            station_id: t.station_id ?? null,
            nom: t.nom ?? null,
            label: t.label ?? null,
            valeur: t.valeur != null ? parseFloat(t.valeur) : null,
            valeur_fixe: t.valeur_fixe !== undefined ? !!t.valeur_fixe : true,
            valeur_pourcentage: t.valeur_pourcentage !== undefined ? !!t.valeur_pourcentage : false,
            applique_avant_tva: t.applique_avant_tva !== undefined ? !!t.applique_avant_tva : true,
            applique_apres_tva: t.applique_apres_tva !== undefined ? !!t.applique_apres_tva : false,
            taxe_applique_sur_produits: t.taxe_applique_sur_produits !== undefined ? !!t.taxe_applique_sur_produits : true,
            type: t.type ?? null,
            applique_sur_product: t.applique_sur_product !== undefined ? !!t.applique_sur_product : false,
            statut: t.statut !== undefined ? !!t.statut : true,
        };
    }).filter(t => t.taxe_id != null);
};

/**
 * Trouve ou crée une entrée dans la table taxe (module document), comme dans parametre : client_id, station_id, nom, label, valeur, etc.
 * @param {Object} taxObj - { taxe_id, client_id?, station_id?, nom?, label?, valeur?, valeur_fixe?, valeur_pourcentage?, type?, statut?, ... }
 * @param {Object} transaction
 * @returns {Promise<InstanceType<Taxe>>}
 */
const findOrCreateTaxe = async(taxObj, transaction) => {
    const id = taxObj.taxe_id != null ? parseInt(taxObj.taxe_id, 10) : null;
    if (id == null || isNaN(id)) return null;
    const defaults = {
        id,
        client_id: taxObj.client_id != null ? parseInt(taxObj.client_id, 10) : null,
        station_id: taxObj.station_id != null ? parseInt(taxObj.station_id, 10) : null,
        nom: taxObj.nom ?? null,
        label: taxObj.label ?? null,
        valeur: taxObj.valeur != null ? parseFloat(taxObj.valeur) : null,
        valeur_fixe: taxObj.valeur_fixe !== undefined ? !!taxObj.valeur_fixe : true,
        valeur_pourcentage: taxObj.valeur_pourcentage !== undefined ? !!taxObj.valeur_pourcentage : false,
        applique_avant_tva: taxObj.applique_avant_tva !== undefined ? !!taxObj.applique_avant_tva : true,
        applique_apres_tva: taxObj.applique_apres_tva !== undefined ? !!taxObj.applique_apres_tva : false,
        taxe_applique_sur_produits: taxObj.taxe_applique_sur_produits !== undefined ? !!taxObj.taxe_applique_sur_produits : true,
        type: taxObj.type ?? null,
        applique_sur_product: taxObj.applique_sur_product !== undefined ? !!taxObj.applique_sur_product : false,
        statut: taxObj.statut !== undefined ? !!taxObj.statut : true,
    };
    const [taxe, created] = await Taxe.findOrCreate({
        where: { id },
        defaults,
        transaction,
    });
    if (!created && taxe) {
        await taxe.update(defaults, { transaction });
    }
    return taxe;
};

/**
 * Associe les taxes à une ligne de document (table lignes_document_taxe).
 * @param {number} ligneDocumentId
 * @param {Array<{ taxe_id, nom?, label? }>} taxeArray
 * @param {Object} transaction
 */
const attachTaxesToLigne = async(ligneDocumentId, taxeArray, transaction) => {
    if (!taxeArray || taxeArray.length === 0) return;
    for (const t of taxeArray) {
        const taxe = await findOrCreateTaxe(t, transaction);
        if (taxe) {
            await LigneDocumentTaxe.findOrCreate({
                where: { ligne_document_id: ligneDocumentId, taxe_id: taxe.id },
                defaults: { ligne_document_id: ligneDocumentId, taxe_id: taxe.id },
                transaction,
            });
        }
    }
};

const enrichLignesWithTaxes = async(lignes) => {
    if (!lignes || !Array.isArray(lignes)) return lignes;
    const out = [];
    for (const ligne of lignes) {
        const ligneData = ligne.toJSON ? ligne.toJSON() : { ...ligne };
        if (ligneData.taxe != null && Array.isArray(ligneData.taxe) && ligneData.taxe.length > 0) {
            ligneData.taxe = ligneData.taxe.map(t => formatTaxeForResponse(typeof t === 'object' ? t : { id: t, taxes_id: t })).filter(Boolean);
        } else if (ligneData.product_id != null) {
            const taxes = await getTaxesByProductId(ligneData.product_id);
            ligneData.taxe = taxes.map(formatTaxeForResponse).filter(Boolean);
        } else {
            ligneData.taxe = [];
        }
        out.push(ligneData);
    }
    return out;
};

/**
 * Fonction utilitaire pour enrichir un document avec ses clients et fournisseurs
 * @param {Object} document - Document Sequelize ou JSON
 * @returns {Object} Document enrichi avec clients et fournisseurs
 */
const enrichDocumentWithClientAndFornisseur = async(document) => {
    // Convertir en JSON si c'est une instance Sequelize
    const documentData = document.toJSON ? document.toJSON() : document;
    
    // Extraire l'ID du document
    const documentId = documentData.id || (document.id !== undefined ? document.id : null);

    if (!documentId) {
        const partial = { ...documentData, clients: [], fornisseurs: [] };
        if (partial.lignesDocument && Array.isArray(partial.lignesDocument) && partial.lignesDocument.length > 0) {
            partial.lignesDocument = await enrichLignesWithTaxes(partial.lignesDocument);
        }
        return partial;
    }

    // Récupérer les clients associés au document
    const clients = await Client.findAll({
        where: { document_id: documentId }
    });

    // Récupérer les fournisseurs associés au document
    const fornisseurs = await Fornisseur.findAll({
        where: { document_id: documentId }
    });

    let result = {
        ...documentData,
        clients: clients.map(client => client.toJSON ? client.toJSON() : client),
        fornisseurs: fornisseurs.map(fornisseur => fornisseur.toJSON ? fornisseur.toJSON() : fornisseur)
    };

    // Enrichir les lignes avec taxe (toutes les API document exposent taxe dans lignesDocument)
    if (result.lignesDocument && Array.isArray(result.lignesDocument) && result.lignesDocument.length > 0) {
        result = {
            ...result,
            lignesDocument: await enrichLignesWithTaxes(result.lignesDocument)
        };
    }

    return result;
};

/**
 * Fonction utilitaire pour enrichir plusieurs documents avec leurs clients et fournisseurs
 * @param {Array} documents - Tableau de documents Sequelize ou JSON
 * @returns {Array} Tableau de documents enrichis
 */
const enrichDocumentsWithClientAndFornisseur = async(documents) => {
    return Promise.all(documents.map(doc => enrichDocumentWithClientAndFornisseur(doc)));
};

/**
 * Créer un nouveau document
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const createDocument = async(req, res) => {
    const transaction = await sequelize.transaction();
    console.log(req.body,'*********************************');
    try {
        const {
            // Données du document principal
            date,
            date_livraison,
            note,
            timbre_fiscal = 0,
            user_id,
            station_id,
            entrepot_id,
            entrepot_dest_id,
            type_document_id,
            statut_id,
            type_initial,
            document_original_id,
            hidden_client_fields,
            hidden_fournisseur_fields,
            reference_model_type,
            
            // Totaux du document (utiliser les valeurs fournies)
            total_ht,
            total_tva,
            total_ttc,
            net_payer,

            // Parametrage document (optionnel)
            parametrage_doc,

            // Client : peut être un ID existant ou des données pour créer
            client_id,
            client_data,

            // Fournisseur : peut être un ID existant ou des données pour créer
            fornisseur_id,
            fornisseur_data,

            // Lignes du document
            lignes_document = [],

            // Projets associés
            projets = [],

            // Entreprises associées
            entreprises = [],

            // Coordonnées bancaires
            coordonnees_bancaires = [],

            // Champs personnalisés (nom / valeur)
            champs_ajoutes = []
        } = req.body;

        // Validation des champs obligatoires
        if (!user_id || !type_document_id || !statut_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs user_id, type_document_id et statut_id sont obligatoires'
            });
        }

        // Validation du champ date_echeance dans parametrage_doc (optionnel mais doit être valide si fourni)
        if (parametrage_doc && parametrage_doc.date_echeance !== null && parametrage_doc.date_echeance !== undefined && !['jours', 'mois', 'annee'].includes(parametrage_doc.date_echeance)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le champ date_echeance doit être "jours", "mois" ou "annee"'
            });
        }

        // Vérifier que le statut existe pour déterminer si les validations sont nécessaires
        const statutDocument = await StatutDocument.findByPk(statut_id, { transaction });
        if (!statutDocument) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Statut de document non trouvé'
            });
        }

        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(type_document_id, { transaction });
        if (!typeDocument) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Déterminer si le statut est "Brouillon" (les validations sont optionnelles pour les brouillons)
        const isBrouillon = statutDocument.titre && statutDocument.titre.toLowerCase() === 'brouillon';

        // Types de documents qui nécessitent un client ou un fournisseur
        // Types de vente : DEVIS, COMMANDE CLIENT, BON DE SORTIE, BON DE LIVRAISON, FACTURE
        // Types d'achat : COMMANDE FOURNISSEUR, BON RECEPTION, FACTURE FOURNISSEUR
        // Types qui NE nécessitent PAS de client/fournisseur : BON TRANSFERT, INVENTAIRE, AVOIR, PROFORMA, etc.
        const typeTitre = typeDocument.titre ? typeDocument.titre.toUpperCase().trim() : '';
        const typesRequireClientFournisseur = [
            'DEVIS',
            'COMMANDE CLIENT',
            'BON DE SORTIE',
            'BON DE LIVRAISON',
            'FACTURE',
            'COMMANDE FOURNISSEUR',
            'BON RECEPTION',
            'BON RÉCEPTION',
            'FACTURE FOURNISSEUR'
        ];
        
        // Types qui ne nécessitent jamais de client/fournisseur (explicite pour clarté)
        const typesNoClientFournisseur = [
            'BON TRANSFERT',
            'INVENTAIRE',
            'AVOIR',
            'PROFORMA'
        ];
        
        // Vérifier si le type nécessite un client/fournisseur
        // Si le type est explicitement dans la liste des types sans client/fournisseur, ne pas exiger
        // Sinon, vérifier s'il est dans la liste des types qui nécessitent un client/fournisseur
        const requireClientFournisseur = !typesNoClientFournisseur.includes(typeTitre) && typesRequireClientFournisseur.includes(typeTitre);

        // Validation : client OU fournisseur est obligatoire uniquement pour certains types (sauf pour les brouillons)
        if (!isBrouillon && requireClientFournisseur && !client_id && !client_data && !fornisseur_id && !fornisseur_data) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Un client ou un fournisseur doit être sélectionné (fournir soit client_id, soit client_data, soit fornisseur_id, soit fornisseur_data)',
                type_document: typeTitre,
                note: 'Cette validation s\'applique uniquement aux types de vente et d\'achat'
            });
        }

        // Validation : entrepot_dest_id est obligatoire pour les documents de type BON TRANSFERT
        if (typeTitre === 'BON TRANSFERT' && !entrepot_dest_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le champ entrepot_dest_id est obligatoire pour les documents de type BON TRANSFERT',
                type_document: typeTitre
            });
        }

        // Validation : vérifier que l'entrepôt de destination existe si fourni
        if (entrepot_dest_id) {
            try {
                const entrepotDest = await Entrepot.findByPk(Number(entrepot_dest_id), { transaction });
                if (!entrepotDest) {
                    await transaction.rollback();
                    return res.status(404).json({
                        success: false,
                        message: `Entrepôt de destination avec l'ID ${entrepot_dest_id} introuvable`
                    });
                }
            } catch (error) {
                // Si l'entrepôt n'est pas accessible (table dans erp_stocks), on accepte quand même
                // car cela peut être une erreur de connexion cross-database
                console.warn(`⚠️ Impossible de vérifier l'entrepôt de destination ${entrepot_dest_id}:`, error.message);
            }
        }

        // Validation : au moins un produit doit être ajouté dans les lignes du document (sauf pour les brouillons)
        if (!isBrouillon && (!lignes_document || !Array.isArray(lignes_document) || lignes_document.length === 0)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Au moins un produit doit être ajouté dans les lignes du document (lignes_document ne peut pas être vide)'
            });
        }

        let clientId = null;

        // Si client_id est fourni, utiliser ce client existant
        if (client_id) {
            const existingClient = await Client.findByPk(client_id, { transaction });
            if (!existingClient) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Client non trouvé'
                });
            }
            clientId = client_id;
        }
        // Si un nouveau client est fourni, le créer
        else if (client_data) {
            // Validation : client_id est obligatoire dans client_data
            if (!client_data.client_id) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Le champ client_id est obligatoire dans client_data'
                });
            }

            try {
                // Tronquer identifiant_unique si trop long (max 255 caractères)
                let identifiantUnique = client_data.identifiant_unique || null;
                if (identifiantUnique && identifiantUnique.length > 255) {
                    identifiantUnique = identifiantUnique.substring(0, 255);
                }

                const newClient = await Client.create({
                    nom_client: client_data.nom_client,
                    identifiant_unique: identifiantUnique,
                    adresse: client_data.adresse,
                    email: client_data.email,
                    telephone: client_data.telephone,
                    client_id: client_data.client_id
                }, { transaction });

                clientId = newClient.id;
            } catch (error) {
                // Gérer les erreurs de validation
                if (error.name === 'SequelizeValidationError') {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: 'Erreur de validation lors de la création du client',
                        errors: error.errors.map(err => ({
                            field: err.path,
                            message: err.message,
                            value: err.value
                        }))
                    });
                }

                if (error.name === 'SequelizeUniqueConstraintError' && error.fields.identifiant_unique) {
                    // Si l'identifiant unique existe déjà, générer un nouveau
                    const timestamp = Date.now().toString().slice(-6);
                    let newIdentifiant = (client_data.identifiant_unique || 'CLI').substring(0, 240);
                    newIdentifiant = `${newIdentifiant}-${timestamp}`;

                    try {
                        const newClient = await Client.create({
                            nom_client: client_data.nom_client,
                            identifiant_unique: newIdentifiant,
                            adresse: client_data.adresse,
                            email: client_data.email,
                            telephone: client_data.telephone,
                            client_id: client_data.client_id
                        }, { transaction });

                        clientId = newClient.id;
                    } catch (retryError) {
                        await transaction.rollback();
                        return res.status(400).json({
                            success: false,
                            message: 'Erreur lors de la création du client',
                            error: process.env.NODE_ENV === 'development' ? retryError.message : 'Erreur interne du serveur'
                        });
                    }
                } else {
                    throw error;
                }
            }
        }

        // Si un nouveau fournisseur est fourni, le créer
        let fornisseurId = null;

        // Si fornisseur_id est fourni, utiliser ce fournisseur existant
        if (fornisseur_id) {
            const existingFornisseur = await Fornisseur.findByPk(fornisseur_id, { transaction });
            if (!existingFornisseur) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Fournisseur non trouvé'
                });
            }
            fornisseurId = fornisseur_id;
        }
        // Si un nouveau fournisseur est fourni, le créer
        else if (fornisseur_data) {
            try {
                const newFornisseur = await Fornisseur.create({
                    nom_entreprise: fornisseur_data.nom_entreprise,
                    numero_identification_fiscale: fornisseur_data.numero_identification_fiscale,
                    responsable: fornisseur_data.responsable,
                    phone: fornisseur_data.phone,
                    adresse: fornisseur_data.adresse,
                    email: fornisseur_data.email,
                    fournisseur_id: fornisseur_data.fournisseur_id || null
                }, { transaction });

                fornisseurId = newFornisseur.id;
            } catch (error) {
                if (error.name === 'SequelizeUniqueConstraintError') {
                    // Si il y a un conflit d'unicité, générer un nouveau nom d'entreprise
                    const timestamp = Date.now().toString().slice(-6);
                    const newNomEntreprise = `${fornisseur_data.nom_entreprise} (${timestamp})`;

                    const newFornisseur = await Fornisseur.create({
                        nom_entreprise: newNomEntreprise,
                        numero_identification_fiscale: fornisseur_data.numero_identification_fiscale,
                        responsable: fornisseur_data.responsable,
                        phone: fornisseur_data.phone,
                        adresse: fornisseur_data.adresse,
                        email: fornisseur_data.email,
                        fournisseur_id: fornisseur_data.fournisseur_id || null
                    }, { transaction });

                    fornisseurId = newFornisseur.id;
                } else {
                    throw error;
                }
            }
        }

        // Validation finale : s'assurer qu'au moins un client OU un fournisseur a été sélectionné/créé
        // Uniquement pour les types qui le nécessitent (sauf pour les brouillons)
        if (!isBrouillon && requireClientFournisseur && !clientId && !fornisseurId) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Un client ou un fournisseur doit être sélectionné. Aucun client ni fournisseur valide n\'a pu être associé au document.',
                type_document: typeTitre,
                note: 'Cette validation s\'applique uniquement aux types de vente et d\'achat'
            });
        }

        // Le typeDocument a déjà été récupéré plus haut (ligne 441), pas besoin de le récupérer à nouveau

        // Générer la référence externe selon le modèle configuré
        // Si ref_externe est fourni dans la requête, l'utiliser, sinon générer selon le modèle
        let refExterne = req.body.ref_externe;
        let modelTypeUsed = reference_model_type || null;
        
        if (!refExterne || refExterne.trim() === '') {
            // Valider le reference_model_type si fourni
            if (reference_model_type && (reference_model_type < 1 || reference_model_type > 5)) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Le reference_model_type doit être un entier entre 1 et 5'
                });
            }
            
            const refResult = await generateRefExterne(transaction, reference_model_type, type_document_id, station_id, user_id);
            refExterne = refResult.refExterne;
            modelTypeUsed = refResult.modelType;
        }

        // Vérifier que document_original_id existe si fourni
        if (document_original_id) {
            const documentOriginal = await Document.findByPk(document_original_id, { transaction });
            if (!documentOriginal) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: `Document original avec l'ID ${document_original_id} introuvable`
                });
            }
        }

        // Créer le document avec les totaux fournis dans la requête
        const document = await Document.create({
            ref_externe: refExterne,
            reference_model_type: modelTypeUsed,
            date: date || new Date(),
            date_livraison,
            note,
            timbre_fiscal,
            user_id,
            station_id,
            entrepot_id,
            entrepot_dest_id: entrepot_dest_id ? Number(entrepot_dest_id) : null,
            type_document_id,
            statut_id,
            type_initial,
            document_original_id: document_original_id ? parseInt(document_original_id) : null,
            hidden_client_fields,
            hidden_fournisseur_fields,
            // Utiliser les totaux fournis dans la requête, sinon valeurs par défaut
            total_ht: total_ht !== undefined ? parseFloat(total_ht) : 0,
            total_tva: total_tva !== undefined ? parseFloat(total_tva) : 0,
            total_ttc: total_ttc !== undefined ? parseFloat(total_ttc) : 0,
            net_payer: net_payer !== undefined ? parseFloat(net_payer) : (timbre_fiscal || 0)
        }, { transaction });

        // Créer le parametrage_doc si fourni
        let parametrageDocCree = null;
        if (parametrage_doc) {
            // Fonction helper pour normaliser les clés avec accents vers les clés sans accents
            const normalizeParametrageKey = (key) => {
                const keyMap = {
                    'aff_date_échéance': 'aff_date_echeance',
                    'aff_date_écheance': 'aff_date_echeance',
                    'aff_coordonnées': 'aff_coordonnees',
                    'aff_coordonnees': 'aff_coordonnees',
                    'référence': 'reference',
                    'reference': 'reference',
                    'quantité': 'quantite',
                    'quantite': 'quantite',
                    'unité': 'unite',
                    'unite': 'unite'
                };
                return keyMap[key] || key;
            };

            // Normaliser les clés de parametrage_doc pour gérer les accents
            const normalizedParametrageDoc = {};
            for (const [key, value] of Object.entries(parametrage_doc)) {
                const normalizedKey = normalizeParametrageKey(key);
                normalizedParametrageDoc[normalizedKey] = value;
            }

            parametrageDocCree = await ParametrageDoc.create({
                document_id: document.id,
                date_echeance: normalizedParametrageDoc.date_echeance || null,
                nbr_date: normalizedParametrageDoc.nbr_date || 0,
                color: normalizedParametrageDoc.color || null,
                label: normalizedParametrageDoc.label || null,
                aff_montant_ttc: normalizedParametrageDoc.aff_montant_ttc !== undefined ? normalizedParametrageDoc.aff_montant_ttc : false,
                aff_code_bar: normalizedParametrageDoc.aff_code_bar !== undefined ? normalizedParametrageDoc.aff_code_bar : false,
                aff_date_echeance: normalizedParametrageDoc.aff_date_echeance !== undefined ? normalizedParametrageDoc.aff_date_echeance : false,
                aff_date_liv: normalizedParametrageDoc.aff_date_liv !== undefined ? normalizedParametrageDoc.aff_date_liv : false,
                aff_montant_total: normalizedParametrageDoc.aff_montant_total !== undefined ? normalizedParametrageDoc.aff_montant_total : false,
                aff_coordonnees: normalizedParametrageDoc.aff_coordonnees !== undefined ? normalizedParametrageDoc.aff_coordonnees : false,
                reference: normalizedParametrageDoc.reference !== undefined ? normalizedParametrageDoc.reference : false,
                quantite: normalizedParametrageDoc.quantite !== undefined ? normalizedParametrageDoc.quantite : false,
                unite: normalizedParametrageDoc.unite !== undefined ? normalizedParametrageDoc.unite : false,
                prix_unitaire: normalizedParametrageDoc.prix_unitaire !== undefined ? normalizedParametrageDoc.prix_unitaire : false,
                tva: normalizedParametrageDoc.tva !== undefined ? normalizedParametrageDoc.tva : false,
                remise: normalizedParametrageDoc.remise !== undefined ? normalizedParametrageDoc.remise : false
            }, { transaction });
        }

        // Créer les lignes du document
        const lignesCreees = [];
        for (const ligne of lignes_document) {
            // taxe : tableau [{ taxe_id, nom, label }] depuis la requête ou depuis le produit
            let taxeArray = normalizeTaxeForStorage(ligne.taxe);
            if (taxeArray.length === 0 && (ligne.taxe_id != null || (ligne.taxe_ids && Array.isArray(ligne.taxe_ids)))) {
                const ids = Array.isArray(ligne.taxe_id) ? ligne.taxe_id : (ligne.taxe_ids || (ligne.taxe_id != null ? [ligne.taxe_id] : []));
                for (const id of ids) {
                    const detail = await getTaxeDetailsById(id);
                    if (detail) taxeArray.push({ taxe_id: detail.taxes_id ?? detail.id, nom: detail.nom ?? null, label: detail.label ?? null });
                }
            }
            if (taxeArray.length === 0 && ligne.product_id) {
                const fromProduct = await getTaxesByProductId(ligne.product_id);
                taxeArray = fromProduct.map(t => ({ taxe_id: t.taxes_id ?? t.id, nom: t.nom ?? null, label: t.label ?? null }));
            }
            console.log(`🔍 taxe pour ligne product_id: ${ligne.product_id}, ${taxeArray.length} taxe(s)`);

            // Récupérer la description du produit si product_id est fourni
            let productDescription = ligne.description || null;
            if (ligne.product_id && !productDescription) {
                productDescription = await getProductDescription(ligne.product_id);
            }

            // Récupérer TOUJOURS la référence interne (ref_interne) du produit si product_id est fourni
            // Utiliser la même logique que pour taxe_id qui fonctionne déjà
            let productReference = null;
            if (ligne.product_id) {
                console.log(`🔍 Récupération de ref_interne pour produit ${ligne.product_id}...`);
                
                try {
                    // Méthode 1: Essayer avec le modèle Sequelize (si les produits sont dans la même base)
                    let productFoundViaSequelize = false;
                    try {
                        console.log(`📦 Tentative 1: Récupération via Sequelize pour produit ${ligne.product_id}`);
                        const { Product } = require('../../products/models');
                        const product = await Product.findByPk(ligne.product_id, {
                            attributes: ['id', 'ref_interne']
                        });
                        
                        if (product) {
                            const productData = product.toJSON ? product.toJSON() : product;
                            productReference = productData.ref_interne || null;
                            productFoundViaSequelize = true;
                            if (productReference) {
                                console.log(`✅ ref_interne récupéré via Sequelize: ${productReference} pour produit ${ligne.product_id}`);
                            } else {
                                console.warn(`⚠️ Produit ${ligne.product_id} trouvé via Sequelize mais ref_interne est null/vide, tentative SQL...`);
                            }
                        } else {
                            console.warn(`⚠️ Produit ${ligne.product_id} non trouvé via Sequelize, tentative SQL...`);
                        }
                    } catch (sequelizeError) {
                        // Si erreur Sequelize (table n'existe pas), utiliser une requête SQL directe
                        console.warn(`⚠️ Erreur Sequelize pour produit ${ligne.product_id}, tentative avec requête SQL directe:`, sequelizeError.message);
                    }
                    
                    // Méthode 2: Toujours essayer SQL si Sequelize n'a pas trouvé ou si ref_interne est null
                    if (!productFoundViaSequelize || !productReference) {
                        console.log(`📦 Tentative 2: Recherche SQL directe dans toutes les bases de données...`);
                        
                        // Rechercher TOUTES les bases de données contenant la table products
                        const [dbResults] = await sequelize.query(`
                            SELECT DISTINCT TABLE_SCHEMA 
                            FROM information_schema.TABLES 
                            WHERE TABLE_NAME = 'products'
                        `);
                        
                        console.log(`🔍 Bases de données trouvées avec table products:`, dbResults?.map(r => r.TABLE_SCHEMA) || []);
                        
                        if (dbResults && dbResults.length > 0) {
                            // Essayer chaque base de données trouvée
                            for (const dbResult of dbResults) {
                                const productsDb = dbResult.TABLE_SCHEMA;
                                console.log(`🔍 Recherche dans la base: ${productsDb}`);
                                
                                try {
                                    // Récupérer le produit avec ref_interne depuis cette base
                                    const productResults = await sequelize.query(`
                                        SELECT 
                                            p.id,
                                            p.ref_interne
                                        FROM \`${productsDb}\`.products p
                                        WHERE p.id = :productId 
                                        LIMIT 1
                                    `, {
                                        replacements: { productId: parseInt(ligne.product_id) },
                                        type: sequelize.QueryTypes.SELECT
                                    });
                                    
                                    console.log(`📊 Résultats SQL pour produit ${ligne.product_id} dans ${productsDb}:`, productResults);
                                    
                                    if (productResults && Array.isArray(productResults) && productResults.length > 0) {
                                        const product = productResults[0];
                                        const refInterne = product.ref_interne || null;
                                        
                                        if (refInterne) {
                                            productReference = refInterne;
                                            console.log(`✅ ref_interne récupéré via SQL depuis ${productsDb}: ${productReference} pour produit ${ligne.product_id}`);
                                            break; // Sortir de la boucle dès qu'on trouve une valeur
                                        } else {
                                            console.warn(`⚠️ Produit ${ligne.product_id} trouvé dans ${productsDb} mais ref_interne est null/vide`);
                                        }
                                    } else {
                                        console.warn(`⚠️ Produit ${ligne.product_id} non trouvé dans ${productsDb}.products`);
                                    }
                                } catch (dbError) {
                                    console.warn(`⚠️ Erreur lors de la recherche dans ${productsDb}:`, dbError.message);
                                    continue; // Essayer la base suivante
                                }
                            }
                        } else {
                            console.warn(`⚠️ Aucune base de données avec table 'products' trouvée`);
                        }
                    }
                    
                    console.log(`📝 ref_interne final pour produit ${ligne.product_id}: ${productReference || 'NULL'}`);
                    if (!productReference) {
                        console.warn(`⚠️ ATTENTION: Aucun ref_interne trouvé pour le produit ${ligne.product_id} - reference sera NULL`);
                        console.warn(`   Vérifiez que le produit existe et a une valeur ref_interne dans la base de données`);
                    }
                } catch (err) {
                    console.error(`❌ Erreur lors de la récupération de ref_interne du produit ${ligne.product_id}:`, err);
                    console.error(`   Message:`, err.message);
                    console.error(`   Stack:`, err.stack);
                }
            } else {
                console.log(`ℹ️ Pas de product_id fourni pour cette ligne, référence sera null`);
            }

            // Construire l'objet de création avec les totaux seulement s'ils sont fournis
            const pf = buildLigneDocumentProduitFields(ligne, productReference);
            const ligneData = {
                libelle: ligne.libelle,
                description: productDescription,
                qnt: ligne.qnt || 0,
                prix_ht: ligne.prix_ht || 0,
                remise: ligne.remise || 0,
                tva: ligne.tva || 0,
                product_id: ligne.product_id || null,
                reference: pf.reference,
                ref_interne: pf.ref_interne,
                code_bar: pf.code_bar,
                couleur: pf.couleur,
                taille: pf.taille,
                document_id: document.id
            };
            
            // Ajouter prix_vente et prix_achat s'ils sont fournis dans la requête
            if (ligne.prix_vente !== undefined && ligne.prix_vente !== null) {
                ligneData.prix_vente = parseFloat(ligne.prix_vente);
            }
            if (ligne.prix_achat !== undefined && ligne.prix_achat !== null) {
                ligneData.prix_achat = parseFloat(ligne.prix_achat);
            }
            
            // Ajouter total_ht seulement s'il est fourni dans la requête
            if (ligne.total_ht !== undefined && ligne.total_ht !== null) {
                ligneData.total_ht = parseFloat(ligne.total_ht);
            }
            
            // Ajouter total_ttc seulement s'il est fourni dans la requête (priorité: total_ttc > ttc_ligne)
            if (ligne.total_ttc !== undefined && ligne.total_ttc !== null) {
                ligneData.total_ttc = parseFloat(ligne.total_ttc);
            } else if (ligne.ttc_ligne !== undefined && ligne.ttc_ligne !== null) {
                ligneData.total_ttc = parseFloat(ligne.ttc_ligne);
            }
            
            console.log(`📝 Création ligne avec données:`, JSON.stringify(ligneData, null, 2));
            
            const ligneDocument = await LigneDocument.create(ligneData, { transaction });

            // Associer les taxes à la ligne (table taxe + lignes_document_taxe)
            await attachTaxesToLigne(ligneDocument.id, taxeArray, transaction);

            // Créer les ajout_ligne associés à cette ligne
            if (ligne.ajout_ligne && Array.isArray(ligne.ajout_ligne) && ligne.ajout_ligne.length > 0) {
                const ajoutLignesCrees = [];
                for (const ajoutLigne of ligne.ajout_ligne) {
                    const nouveauAjoutLigne = await AjoutLigne.create({
                        contenu_text: ajoutLigne.contenu_text || null,
                        rubrique: ajoutLigne.rubrique || null,
                        separateur: ajoutLigne.separateur !== undefined ? ajoutLigne.separateur : false,
                        sous_total: ajoutLigne.sous_total !== undefined ? ajoutLigne.sous_total : 0,
                        order: ajoutLigne.order !== undefined ? ajoutLigne.order : 0,
                        ligne_document_id: ligneDocument.id
                    }, { transaction });
                    ajoutLignesCrees.push(nouveauAjoutLigne);
                }
                // Ajouter les ajout_ligne à l'objet ligneDocument pour la réponse
                ligneDocument.dataValues.ajout_ligne = ajoutLignesCrees;
            }

            lignesCreees.push(ligneDocument);
        }

        // Créer les projets associés
        const projetsCrees = [];
        for (const projet of projets) {
            const nouveauProjet = await Projet.create({
                id_projet: projet.id_projet,
                titre: projet.titre,
                description: projet.description,
                document_id: document.id
            }, { transaction });

            projetsCrees.push(nouveauProjet);
        }

        // Créer les entreprises associées
        const entreprisesCrees = [];
        for (const entreprise of entreprises) {
            const nouvelleEntreprise = await Entreprise.create({
                nom_entreprise: entreprise.nom_entreprise,
                adresse: entreprise.adresse,
                matricule_fiscale: entreprise.matricule_fiscale,
                telephone: entreprise.telephone,
                email: entreprise.email,
                document_id: document.id
            }, { transaction });

            entreprisesCrees.push(nouvelleEntreprise);
        }

        // Créer les coordonnées bancaires
        const coordonneesCrees = [];
        for (const coordonnee of coordonnees_bancaires) {
            const nouvelleCoordonnee = await CoordonneBancaire.create({
                nom: coordonnee.nom,
                rib: coordonnee.rib,
                banque: coordonnee.banque,
                agence: coordonnee.agence,
                document_id: document.id
            }, { transaction });

            coordonneesCrees.push(nouvelleCoordonnee);
        }

        const champsAjoutesCrees = await createChampsAjoutesForDocument(
            ChampAjoute,
            document.id,
            champs_ajoutes,
            transaction
        );

        // Mettre à jour le client avec le document_id
        if (clientId) {
            await Client.update({ document_id: document.id }, { where: { id: clientId }, transaction });
        }

        // Mettre à jour le fournisseur avec le document_id
        if (fornisseurId) {
            await Fornisseur.update({ document_id: document.id }, { where: { id: fornisseurId }, transaction });
        }

        // Mettre à jour les totaux du document avec les valeurs fournies dans la requête
        // (au cas où un trigger MySQL les aurait recalculées)
        if (total_ht !== undefined || total_tva !== undefined || total_ttc !== undefined || net_payer !== undefined) {
            const updateData = {};
            if (total_ht !== undefined) updateData.total_ht = parseFloat(total_ht);
            if (total_tva !== undefined) updateData.total_tva = parseFloat(total_tva);
            if (total_ttc !== undefined) updateData.total_ttc = parseFloat(total_ttc);
            if (net_payer !== undefined) updateData.net_payer = parseFloat(net_payer);
            
            await Document.update(updateData, {
                where: { id: document.id },
                transaction
            });
            
            // Recharger le document avec les nouvelles valeurs
            await document.reload({ transaction });
        }

        // Valider la transaction
        await transaction.commit();

        // Bon de transfert : enregistrer les mouvements de stock (traçabilité + entrepot_dest_id) via le service stocks
        try {
            await syncBonTransfertMouvementsStock({
                typeTitre,
                isBrouillon,
                lignes_document,
                documentId: document.id,
                refExterne,
                date: date || document.date,
                entrepot_id,
                entrepot_dest_id,
                station_id,
                user_id
            });
        } catch (syncStockErr) {
            console.warn('⚠️ [createDocument] Synchronisation mouvements stock (bon transfert):', syncStockErr.message);
        }

        // Récupérer le document complet avec ses relations (sans transaction car déjà commitée)
        let documentComplet = null;
        try {
            documentComplet = await Document.findByPk(document.id, {
                include: [
                    { model: TypeDocument, as: 'typeDocument', required: false },
                    { model: StatutDocument, as: 'statut', required: false },
                    { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                    { 
                        model: LigneDocument, 
                        as: 'lignesDocument',
                        required: false,
                        include: [
                            { model: AjoutLigne, as: 'ajout_ligne', required: false },
                            { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                        ]
                    },
                    { model: Projet, as: 'projets', required: false },
                    INCLUDE_CHAMPS_AJOUTES,
                    { model: Entreprise, as: 'entreprises', required: false },
                    { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
                ]
            });
        } catch (fetchError) {
            console.error('❌ Erreur lors de la récupération du document:', fetchError);
            // Essayer une récupération simple sans relations
            try {
                documentComplet = await Document.findByPk(document.id);
            } catch (simpleFetchError) {
                console.error('❌ Erreur même avec récupération simple:', simpleFetchError);
            }
        }

        // Si on a réussi à récupérer le document, l'enrichir
        let documentEnrichi = null;
        if (documentComplet) {
            try {
                documentEnrichi = await enrichDocumentWithClientAndFornisseur(documentComplet);
            } catch (enrichError) {
                console.error('❌ Erreur lors de l\'enrichissement:', enrichError);
                // Utiliser le document sans enrichissement
                documentEnrichi = documentComplet.toJSON ? documentComplet.toJSON() : documentComplet;
            }
        } else {
            // Si on n'a pas pu récupérer le document, construire une réponse basique
            documentEnrichi = {
                id: document.id,
                ref_externe: refExterne,
                date: date || new Date(),
                date_livraison,
                note,
                timbre_fiscal,
                user_id,
                station_id,
                entrepot_id,
                entrepot_dest_id,
                type_document_id,
                statut_id,
                total_ht: 0,
                total_tva: 0,
                total_ttc: 0,
                net_payer: timbre_fiscal,
                lignesDocument: lignesCreees.map(l => l.toJSON ? l.toJSON() : l),
                parametrage_doc: parametrageDocCree ? (parametrageDocCree.toJSON ? parametrageDocCree.toJSON() : parametrageDocCree) : null
            };
        }

        // Lignes envoyées dans le body (supporter lignes_document et lignesDocument)
        const bodyLignes = req.body.lignes_document || req.body.lignesDocument || lignes_document || [];
        // Réponse création : toujours baser les lignes sur lignesCreees pour correspondre 1:1 au body et inclure taxe
        if (lignesCreees.length > 0) {
            const lignesWithTaxes = [];
            for (let i = 0; i < lignesCreees.length; i++) {
                const ligneData = lignesCreees[i].toJSON ? lignesCreees[i].toJSON() : { ...lignesCreees[i] };
                const reqLigne = Array.isArray(bodyLignes) ? bodyLignes[i] : null;
                if (reqLigne && Array.isArray(reqLigne.taxe) && reqLigne.taxe.length > 0) {
                    ligneData.taxe = reqLigne.taxe.map(t => formatTaxeForResponse(t)).filter(Boolean);
                } else {
                    ligneData.taxe = [];
                }
                lignesWithTaxes.push(ligneData);
            }
            documentEnrichi = { ...documentEnrichi, lignesDocument: lignesWithTaxes };
        }

        res.status(201).json({
            success: true,
            message: 'Document créé avec succès',
            data: {
                document: documentEnrichi,
                lignes_created: lignesCreees.length,
                projets_created: projetsCrees.length,
                entreprises_created: entreprisesCrees.length,
                coordonnees_created: coordonneesCrees.length,
                champs_ajoutes_created: champsAjoutesCrees.length,
                client_created: clientId ? true : false,
                fornisseur_created: fornisseurId ? true : false
            }
        });

    } catch (error) {
        // Vérifier si la transaction est toujours active avant de rollback
        if (transaction && !transaction.finished) {
            await transaction.rollback();
        }

        console.error('❌ Erreur création document:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création du document',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Mettre à jour un document existant
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const updateDocument = async(req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const documentId = req.params.id;
        const {
            // Données du document principal
            date,
            date_livraison,
            note,
            timbre_fiscal,
            user_id,
            station_id,
            entrepot_id,
            entrepot_dest_id,
            type_document_id,
            statut_id,
            type_initial,
            hidden_client_fields,
            hidden_fournisseur_fields,
            
            // Totaux du document (utiliser les valeurs fournies)
            total_ht,
            total_tva,
            total_ttc,
            net_payer,

            // Parametrage document (optionnel)
            parametrage_doc,

            // Client : peut être un ID existant, des données pour créer/mettre à jour, ou null pour dissocier
            client_id,
            client_data,

            // Fournisseur : peut être un ID existant, des données pour créer/mettre à jour, ou null pour dissocier
            fornisseur_id,
            fornisseur_data,

            // Lignes du document
            lignes_document = [],

            // Projets associés
            projets = [],

            // Entreprises associées
            entreprises = [],

            // Coordonnées bancaires
            coordonnees_bancaires = [],

            // Champs personnalisés (nom / valeur) — si absent du body, les champs existants sont conservés
            champs_ajoutes
        } = req.body;
        console.log(client_data);
        // Vérifier que le document existe
        const existingDocument = await Document.findByPk(documentId, { transaction });
        if (!existingDocument) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Document non trouvé'
            });
        }

        // Validation des champs obligatoires
        if (!user_id || !type_document_id || !statut_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs user_id, type_document_id et statut_id sont obligatoires'
            });
        }

        // Gestion du client
        let clientId = null;

        // 1. Supprimer tous les clients associés au document
        await Client.update({ document_id: null }, { where: { document_id: documentId }, transaction });

        // 2. Si client_id est fourni, associer ce client existant au document
        if (client_id !== undefined && client_id !== null) {
            const existingClient = await Client.findByPk(client_id, { transaction });
            if (!existingClient) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Client non trouvé'
                });
            }
            clientId = client_id;
        }
        // 3. Si client_data est fourni, créer un nouveau client (toujours créer, jamais mettre à jour)
        else if (client_data) {
            // Validation : client_id est obligatoire dans client_data
            if (!client_data.client_id) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Le champ client_id est obligatoire dans client_data'
                });
            }

            try {
                // Tronquer identifiant_unique si trop long (max 255 caractères)
                let identifiantUnique = client_data.identifiant_unique || null;
                if (identifiantUnique && identifiantUnique.length > 255) {
                    identifiantUnique = identifiantUnique.substring(0, 255);
                }

                // Créer un nouveau client (même si client_data.id est fourni, on crée toujours un nouveau)
                let newClient;

                if (client_data.id) {
                    // Essayer de créer avec l'id fourni en utilisant une requête SQL directe
                    try {
                        await sequelize.query(
                            `INSERT INTO clients_document (id, nom_client, identifiant_unique, adresse, email, telephone, client_id, created_at, updated_at) 
                             VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, {
                                replacements: [
                                    client_data.id,
                                    client_data.nom_client,
                                    identifiantUnique,
                                    client_data.adresse || null,
                                    client_data.email || null,
                                    client_data.telephone || null,
                                    client_data.client_id
                                ],
                                transaction
                            }
                        );
                        clientId = client_data.id;
                    } catch (sqlError) {
                        console.error('Erreur création client avec ID:', sqlError);
                        // Si l'insertion échoue (par exemple ID déjà utilisé), créer sans ID
                        newClient = await Client.create({
                            nom_client: client_data.nom_client,
                            identifiant_unique: identifiantUnique,
                            adresse: client_data.adresse,
                            email: client_data.email,
                            telephone: client_data.telephone,
                            client_id: client_data.client_id
                        }, { transaction });
                        clientId = newClient.id;
                    }
                } else {
                    // Créer un nouveau client sans ID spécifié
                    newClient = await Client.create({
                        nom_client: client_data.nom_client,
                        identifiant_unique: identifiantUnique,
                        adresse: client_data.adresse,
                        email: client_data.email,
                        telephone: client_data.telephone,
                        client_id: client_data.client_id
                    }, { transaction });
                    clientId = newClient.id;
                }
            } catch (error) {
                // Gérer les erreurs de validation
                if (error.name === 'SequelizeValidationError') {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: 'Erreur de validation lors de la création du client',
                        errors: error.errors.map(err => ({
                            field: err.path,
                            message: err.message,
                            value: err.value
                        }))
                    });
                }
                
                if (error.name === 'SequelizeUniqueConstraintError' && error.fields && error.fields.identifiant_unique) {
                    // Si l'identifiant unique existe déjà, générer un nouveau
                    const timestamp = Date.now().toString().slice(-6);
                    let newIdentifiant = (client_data.identifiant_unique || 'CLI').substring(0, 240);
                    newIdentifiant = `${newIdentifiant}-${timestamp}`;

                    try {
                        const newClient = await Client.create({
                            nom_client: client_data.nom_client,
                            identifiant_unique: newIdentifiant,
                            adresse: client_data.adresse,
                            email: client_data.email,
                            telephone: client_data.telephone,
                            client_id: client_data.client_id
                        }, { transaction });
                        clientId = newClient.id;
                    } catch (retryError) {
                        await transaction.rollback();
                        return res.status(400).json({
                            success: false,
                            message: 'Erreur lors de la création du client',
                            error: process.env.NODE_ENV === 'development' ? retryError.message : 'Erreur interne du serveur'
                        });
                    }
                } else {
                    throw error;
                }
            }
        }

        // Gestion du fournisseur
        let fornisseurId = null;

        // 1. Supprimer tous les fournisseurs associés au document
        await Fornisseur.update({ document_id: null }, { where: { document_id: documentId }, transaction });

        // 2. Si fornisseur_id est fourni, associer ce fournisseur existant au document
        if (fornisseur_id !== undefined && fornisseur_id !== null) {
            const existingFornisseur = await Fornisseur.findByPk(fornisseur_id, { transaction });
            if (!existingFornisseur) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Fournisseur non trouvé'
                });
            }
            fornisseurId = fornisseur_id;
        }
        // 3. Si fornisseur_data est fourni, créer un nouveau fournisseur (toujours créer, jamais mettre à jour)
        else if (fornisseur_data) {
            try {
                // Créer un nouveau fournisseur (même si fornisseur_data.id est fourni, on crée toujours un nouveau)
                let newFornisseur;

                if (fornisseur_data.id) {
                    // Essayer de créer avec l'id fourni en utilisant une requête SQL directe
                    try {
                        await sequelize.query(
                            `INSERT INTO fornisseurs (id, nom_entreprise, numero_identification_fiscale, responsable, phone, adresse, email, fournisseur_id, created_at, updated_at) 
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, {
                                replacements: [
                                    fornisseur_data.id,
                                    fornisseur_data.nom_entreprise,
                                    fornisseur_data.numero_identification_fiscale || null,
                                    fornisseur_data.responsable || null,
                                    fornisseur_data.phone || null,
                                    fornisseur_data.adresse || null,
                                    fornisseur_data.email || null,
                                    fornisseur_data.fournisseur_id || null
                                ],
                                transaction
                            }
                        );
                        fornisseurId = fornisseur_data.id;
                    } catch (sqlError) {
                        console.error('Erreur création fournisseur avec ID:', sqlError);
                        // Si l'insertion échoue (par exemple ID déjà utilisé), créer sans ID
                        newFornisseur = await Fornisseur.create({
                            nom_entreprise: fornisseur_data.nom_entreprise,
                            numero_identification_fiscale: fornisseur_data.numero_identification_fiscale,
                            responsable: fornisseur_data.responsable,
                            phone: fornisseur_data.phone,
                            adresse: fornisseur_data.adresse,
                            email: fornisseur_data.email,
                            fournisseur_id: fornisseur_data.fournisseur_id || null
                        }, { transaction });
                        fornisseurId = newFornisseur.id;
                    }
                } else {
                    // Créer un nouveau fournisseur sans ID spécifié
                    newFornisseur = await Fornisseur.create({
                        nom_entreprise: fornisseur_data.nom_entreprise,
                        numero_identification_fiscale: fornisseur_data.numero_identification_fiscale,
                        responsable: fornisseur_data.responsable,
                        phone: fornisseur_data.phone,
                        adresse: fornisseur_data.adresse,
                        email: fornisseur_data.email,
                        fournisseur_id: fornisseur_data.fournisseur_id || null
                    }, { transaction });
                    fornisseurId = newFornisseur.id;
                }
            } catch (error) {
                if (error.name === 'SequelizeUniqueConstraintError') {
                    // Si il y a un conflit d'unicité, générer un nouveau nom d'entreprise
                    const timestamp = Date.now().toString().slice(-6);
                    const newNomEntreprise = `${fornisseur_data.nom_entreprise} (${timestamp})`;

                    const newFornisseur = await Fornisseur.create({
                        nom_entreprise: newNomEntreprise,
                        numero_identification_fiscale: fornisseur_data.numero_identification_fiscale,
                        responsable: fornisseur_data.responsable,
                        phone: fornisseur_data.phone,
                        adresse: fornisseur_data.adresse,
                        email: fornisseur_data.email,
                        fournisseur_id: fornisseur_data.fournisseur_id || null
                    }, { transaction });
                    fornisseurId = newFornisseur.id;
                } else {
                    throw error;
                }
            }
        }

        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(type_document_id, { transaction });
        if (!typeDocument) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Vérifier que le statut existe
        const statutDocument = await StatutDocument.findByPk(statut_id, { transaction });
        if (!statutDocument) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Statut de document non trouvé'
            });
        }

        // Déterminer si le statut est "Brouillon" (les validations sont optionnelles pour les brouillons)
        const isBrouillon = statutDocument.titre && statutDocument.titre.toLowerCase() === 'brouillon';

        // Types de documents qui nécessitent un client ou un fournisseur
        // Types de vente : DEVIS, COMMANDE CLIENT, BON DE SORTIE, BON DE LIVRAISON, FACTURE
        // Types d'achat : COMMANDE FOURNISSEUR, BON RECEPTION, FACTURE FOURNISSEUR
        // Types qui NE nécessitent PAS de client/fournisseur : BON TRANSFERT, INVENTAIRE, AVOIR, PROFORMA, etc.
        const typeTitre = typeDocument.titre ? typeDocument.titre.toUpperCase().trim() : '';
        const typesRequireClientFournisseur = [
            'DEVIS',
            'COMMANDE CLIENT',
            'BON DE SORTIE',
            'BON DE LIVRAISON',
            'FACTURE',
            'COMMANDE FOURNISSEUR',
            'BON RECEPTION',
            'BON RÉCEPTION',
            'FACTURE FOURNISSEUR'
        ];
        
        // Types qui ne nécessitent jamais de client/fournisseur (explicite pour clarté)
        const typesNoClientFournisseur = [
            'BON TRANSFERT',
            'INVENTAIRE',
            'AVOIR',
            'PROFORMA'
        ];
        
        // Vérifier si le type nécessite un client/fournisseur
        // Si le type est explicitement dans la liste des types sans client/fournisseur, ne pas exiger
        // Sinon, vérifier s'il est dans la liste des types qui nécessitent un client/fournisseur
        const requireClientFournisseur = !typesNoClientFournisseur.includes(typeTitre) && typesRequireClientFournisseur.includes(typeTitre);

        // Validation : client OU fournisseur est obligatoire uniquement pour certains types (sauf pour les brouillons)
        if (!isBrouillon && requireClientFournisseur && !clientId && !fornisseurId) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Un client ou un fournisseur doit être sélectionné. Aucun client ni fournisseur valide n\'a pu être associé au document.',
                type_document: typeTitre,
                note: 'Cette validation s\'applique uniquement aux types de vente et d\'achat'
            });
        }

        // Validation : entrepot_dest_id est obligatoire pour les documents de type BON TRANSFERT
        if (typeTitre === 'BON TRANSFERT' && !entrepot_dest_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le champ entrepot_dest_id est obligatoire pour les documents de type BON TRANSFERT',
                type_document: typeTitre
            });
        }

        // Validation : vérifier que l'entrepôt de destination existe si fourni
        if (entrepot_dest_id) {
            try {
                const entrepotDest = await Entrepot.findByPk(Number(entrepot_dest_id), { transaction });
                if (!entrepotDest) {
                    await transaction.rollback();
                    return res.status(404).json({
                        success: false,
                        message: `Entrepôt de destination avec l'ID ${entrepot_dest_id} introuvable`
                    });
                }
            } catch (error) {
                // Si l'entrepôt n'est pas accessible (table dans erp_stocks), on accepte quand même
                // car cela peut être une erreur de connexion cross-database
                console.warn(`⚠️ Impossible de vérifier l'entrepôt de destination ${entrepot_dest_id}:`, error.message);
            }
        }

        // Mettre à jour le document
        const updateData = {
            date: date || existingDocument.date,
            date_livraison,
            note,
            timbre_fiscal: timbre_fiscal !== undefined ? timbre_fiscal : existingDocument.timbre_fiscal,
            user_id,
            station_id,
            entrepot_id: entrepot_id !== undefined ? entrepot_id : existingDocument.entrepot_id,
            entrepot_dest_id: entrepot_dest_id !== undefined ? (entrepot_dest_id ? Number(entrepot_dest_id) : null) : existingDocument.entrepot_dest_id,
            type_document_id,
            statut_id,
            type_initial: type_initial !== undefined ? type_initial : existingDocument.type_initial,
            hidden_client_fields: hidden_client_fields !== undefined ? hidden_client_fields : existingDocument.hidden_client_fields,
            hidden_fournisseur_fields: hidden_fournisseur_fields !== undefined ? hidden_fournisseur_fields : existingDocument.hidden_fournisseur_fields,
            // Utiliser les totaux fournis dans la requête si disponibles
            total_ht: total_ht !== undefined ? parseFloat(total_ht) : existingDocument.total_ht,
            total_tva: total_tva !== undefined ? parseFloat(total_tva) : existingDocument.total_tva,
            total_ttc: total_ttc !== undefined ? parseFloat(total_ttc) : existingDocument.total_ttc,
            net_payer: net_payer !== undefined ? parseFloat(net_payer) : existingDocument.net_payer
        };

        await existingDocument.update(updateData, { transaction });

        // Mettre à jour ou créer le parametrage_doc
        if (parametrage_doc !== undefined) {
            // Fonction helper pour normaliser les clés avec accents vers les clés sans accents
            const normalizeParametrageKey = (key) => {
                const keyMap = {
                    'aff_date_échéance': 'aff_date_echeance',
                    'aff_date_écheance': 'aff_date_echeance',
                    'aff_coordonnées': 'aff_coordonnees',
                    'aff_coordonnees': 'aff_coordonnees',
                    'référence': 'reference',
                    'reference': 'reference',
                    'quantité': 'quantite',
                    'quantite': 'quantite',
                    'unité': 'unite',
                    'unite': 'unite'
                };
                return keyMap[key] || key;
            };

            // Normaliser les clés de parametrage_doc pour gérer les accents
            const normalizedParametrageDoc = {};
            for (const [key, value] of Object.entries(parametrage_doc)) {
                const normalizedKey = normalizeParametrageKey(key);
                normalizedParametrageDoc[normalizedKey] = value;
            }

            // Vérifier si un parametrage_doc existe déjà pour ce document
            let existingParametrageDoc = await ParametrageDoc.findOne({
                where: { document_id: documentId },
                transaction
            });

            // Si parametrage_doc est null, supprimer le parametrage_doc existant
            if (parametrage_doc === null) {
                if (existingParametrageDoc) {
                    await existingParametrageDoc.destroy({ transaction });
                }
            } else if (normalizedParametrageDoc && typeof normalizedParametrageDoc === 'object' && Object.keys(normalizedParametrageDoc).length > 0) {
                // Construire l'objet de mise à jour avec les valeurs fournies ou les valeurs existantes
                const updateParametrageData = {};
                
                // Pour chaque champ, utiliser la valeur fournie si elle existe, sinon garder la valeur existante
                if (existingParametrageDoc) {
                    // Mettre à jour le parametrage_doc existant
                    updateParametrageData.date_echeance = normalizedParametrageDoc.date_echeance !== undefined ? normalizedParametrageDoc.date_echeance : existingParametrageDoc.date_echeance;
                    updateParametrageData.nbr_date = normalizedParametrageDoc.nbr_date !== undefined ? normalizedParametrageDoc.nbr_date : existingParametrageDoc.nbr_date;
                    updateParametrageData.color = normalizedParametrageDoc.color !== undefined ? normalizedParametrageDoc.color : existingParametrageDoc.color;
                    updateParametrageData.label = normalizedParametrageDoc.label !== undefined ? normalizedParametrageDoc.label : existingParametrageDoc.label;
                    updateParametrageData.aff_montant_ttc = normalizedParametrageDoc.aff_montant_ttc !== undefined ? normalizedParametrageDoc.aff_montant_ttc : existingParametrageDoc.aff_montant_ttc;
                    updateParametrageData.aff_code_bar = normalizedParametrageDoc.aff_code_bar !== undefined ? normalizedParametrageDoc.aff_code_bar : existingParametrageDoc.aff_code_bar;
                    updateParametrageData.aff_date_echeance = normalizedParametrageDoc.aff_date_echeance !== undefined ? normalizedParametrageDoc.aff_date_echeance : existingParametrageDoc.aff_date_echeance;
                    updateParametrageData.aff_date_liv = normalizedParametrageDoc.aff_date_liv !== undefined ? normalizedParametrageDoc.aff_date_liv : existingParametrageDoc.aff_date_liv;
                    updateParametrageData.aff_montant_total = normalizedParametrageDoc.aff_montant_total !== undefined ? normalizedParametrageDoc.aff_montant_total : existingParametrageDoc.aff_montant_total;
                    updateParametrageData.aff_coordonnees = normalizedParametrageDoc.aff_coordonnees !== undefined ? normalizedParametrageDoc.aff_coordonnees : existingParametrageDoc.aff_coordonnees;
                    updateParametrageData.reference = normalizedParametrageDoc.reference !== undefined ? normalizedParametrageDoc.reference : existingParametrageDoc.reference;
                    updateParametrageData.quantite = normalizedParametrageDoc.quantite !== undefined ? normalizedParametrageDoc.quantite : existingParametrageDoc.quantite;
                    updateParametrageData.unite = normalizedParametrageDoc.unite !== undefined ? normalizedParametrageDoc.unite : existingParametrageDoc.unite;
                    updateParametrageData.prix_unitaire = normalizedParametrageDoc.prix_unitaire !== undefined ? normalizedParametrageDoc.prix_unitaire : existingParametrageDoc.prix_unitaire;
                    updateParametrageData.tva = normalizedParametrageDoc.tva !== undefined ? normalizedParametrageDoc.tva : existingParametrageDoc.tva;
                    updateParametrageData.remise = normalizedParametrageDoc.remise !== undefined ? normalizedParametrageDoc.remise : existingParametrageDoc.remise;
                    
                    await existingParametrageDoc.update(updateParametrageData, { transaction });
                } else {
                    // Créer un nouveau parametrage_doc
                    await ParametrageDoc.create({
                        document_id: documentId,
                        date_echeance: normalizedParametrageDoc.date_echeance || null,
                        nbr_date: normalizedParametrageDoc.nbr_date !== undefined ? normalizedParametrageDoc.nbr_date : 0,
                        color: normalizedParametrageDoc.color || null,
                        label: normalizedParametrageDoc.label || null,
                        aff_montant_ttc: normalizedParametrageDoc.aff_montant_ttc !== undefined ? normalizedParametrageDoc.aff_montant_ttc : false,
                        aff_code_bar: normalizedParametrageDoc.aff_code_bar !== undefined ? normalizedParametrageDoc.aff_code_bar : false,
                        aff_date_echeance: normalizedParametrageDoc.aff_date_echeance !== undefined ? normalizedParametrageDoc.aff_date_echeance : false,
                        aff_date_liv: normalizedParametrageDoc.aff_date_liv !== undefined ? normalizedParametrageDoc.aff_date_liv : false,
                        aff_montant_total: normalizedParametrageDoc.aff_montant_total !== undefined ? normalizedParametrageDoc.aff_montant_total : false,
                        aff_coordonnees: normalizedParametrageDoc.aff_coordonnees !== undefined ? normalizedParametrageDoc.aff_coordonnees : false,
                        reference: normalizedParametrageDoc.reference !== undefined ? normalizedParametrageDoc.reference : false,
                        quantite: normalizedParametrageDoc.quantite !== undefined ? normalizedParametrageDoc.quantite : false,
                        unite: normalizedParametrageDoc.unite !== undefined ? normalizedParametrageDoc.unite : false,
                        prix_unitaire: normalizedParametrageDoc.prix_unitaire !== undefined ? normalizedParametrageDoc.prix_unitaire : false,
                        tva: normalizedParametrageDoc.tva !== undefined ? normalizedParametrageDoc.tva : false,
                        remise: normalizedParametrageDoc.remise !== undefined ? normalizedParametrageDoc.remise : false
                    }, { transaction });
                }
            }
        }

        // Gérer les lignes_document : ne supprimer que si lignes_document est fourni dans la requête
        const lignesCreees = [];
        
        // Vérifier si lignes_document a été fourni dans la requête (même si c'est un tableau vide)
        const lignesDocumentProvided = req.body.hasOwnProperty('lignes_document');
        
        if (lignesDocumentProvided) {
            // Si lignes_document est fourni, supprimer les anciennes lignes et créer les nouvelles
            await LigneDocument.destroy({
                where: { document_id: documentId },
                transaction
            });

            // Créer les nouvelles lignes du document
            for (const ligne of lignes_document) {
            // taxe : tableau [{ taxe_id, nom, label }] depuis la requête ou depuis le produit
            let taxeArrayUpdate = normalizeTaxeForStorage(ligne.taxe);
            if (taxeArrayUpdate.length === 0 && (ligne.taxe_id != null || (ligne.taxe_ids && Array.isArray(ligne.taxe_ids)))) {
                const ids = Array.isArray(ligne.taxe_id) ? ligne.taxe_id : (ligne.taxe_ids || (ligne.taxe_id != null ? [ligne.taxe_id] : []));
                for (const id of ids) {
                    const detail = await getTaxeDetailsById(id);
                    if (detail) taxeArrayUpdate.push({ taxe_id: detail.taxes_id ?? detail.id, nom: detail.nom ?? null, label: detail.label ?? null });
                }
            }
            if (taxeArrayUpdate.length === 0 && ligne.product_id) {
                const fromProduct = await getTaxesByProductId(ligne.product_id);
                taxeArrayUpdate = fromProduct.map(t => ({ taxe_id: t.taxes_id ?? t.id, nom: t.nom ?? null, label: t.label ?? null }));
            }
            console.log(`🔍 [update] taxe pour ligne product_id: ${ligne.product_id}, ${taxeArrayUpdate.length} taxe(s)`);

            // Récupérer la description du produit si product_id est fourni
            let productDescription = ligne.description || null;
            if (ligne.product_id && !productDescription) {
                productDescription = await getProductDescription(ligne.product_id);
            }

            // Récupérer TOUJOURS la référence interne (ref_interne) du produit si product_id est fourni
            let productReference = null;
            if (ligne.product_id) {
                console.log(`🔍 Récupération de ref_interne pour produit ${ligne.product_id} (update)...`);
                
                try {
                    let productFoundViaSequelize = false;
                    try {
                        const { Product } = require('../../products/models');
                        const product = await Product.findByPk(ligne.product_id, {
                            attributes: ['id', 'ref_interne']
                        });
                        
                        if (product) {
                            const productData = product.toJSON ? product.toJSON() : product;
                            productReference = productData.ref_interne || null;
                            productFoundViaSequelize = true;
                            if (productReference) {
                                console.log(`✅ ref_interne récupéré via Sequelize (update): ${productReference}`);
                            }
                        }
                    } catch (sequelizeError) {
                        console.warn(`⚠️ Erreur Sequelize (update), tentative SQL:`, sequelizeError.message);
                    }
                    
                    // Essayer SQL si Sequelize n'a pas trouvé ou si ref_interne est null
                    if (!productFoundViaSequelize || !productReference) {
                        const [dbResults] = await sequelize.query(`
                            SELECT DISTINCT TABLE_SCHEMA 
                            FROM information_schema.TABLES 
                            WHERE TABLE_NAME = 'products'
                        `);
                        
                        if (dbResults && dbResults.length > 0) {
                            for (const dbResult of dbResults) {
                                const productsDb = dbResult.TABLE_SCHEMA;
                                try {
                                    const productResults = await sequelize.query(`
                                        SELECT ref_interne FROM \`${productsDb}\`.products WHERE id = :productId LIMIT 1
                                    `, {
                                        replacements: { productId: parseInt(ligne.product_id) },
                                        type: sequelize.QueryTypes.SELECT
                                    });
                                    
                                    if (productResults && Array.isArray(productResults) && productResults.length > 0) {
                                        const refInterne = productResults[0].ref_interne || null;
                                        if (refInterne) {
                                            productReference = refInterne;
                                            console.log(`✅ ref_interne récupéré via SQL depuis ${productsDb} (update): ${productReference}`);
                                            break;
                                        }
                                    }
                                } catch (dbError) {
                                    continue;
                                }
                            }
                        }
                    }
                } catch (err) {
                    console.error(`❌ Erreur lors de la récupération de ref_interne (update):`, err.message);
                }
            }

            // Construire l'objet de création avec les totaux seulement s'ils sont fournis
            const pf = buildLigneDocumentProduitFields(ligne, productReference);
            const ligneData = {
                libelle: ligne.libelle,
                description: productDescription,
                qnt: ligne.qnt || 0,
                prix_ht: ligne.prix_ht || 0,
                remise: ligne.remise || 0,
                tva: ligne.tva || 0,
                product_id: ligne.product_id || null,
                reference: pf.reference,
                ref_interne: pf.ref_interne,
                code_bar: pf.code_bar,
                couleur: pf.couleur,
                taille: pf.taille,
                document_id: documentId
            };
            
            // Ajouter prix_vente et prix_achat s'ils sont fournis dans la requête
            if (ligne.prix_vente !== undefined && ligne.prix_vente !== null) {
                ligneData.prix_vente = parseFloat(ligne.prix_vente);
                console.log(`✅ prix_vente fourni pour ligne: ${ligneData.prix_vente}`);
            }
            if (ligne.prix_achat !== undefined && ligne.prix_achat !== null) {
                ligneData.prix_achat = parseFloat(ligne.prix_achat);
                console.log(`✅ prix_achat fourni pour ligne: ${ligneData.prix_achat}`);
            }
            
            // Ajouter total_ht seulement s'il est fourni dans la requête
            if (ligne.total_ht !== undefined && ligne.total_ht !== null) {
                ligneData.total_ht = parseFloat(ligne.total_ht);
                console.log(`✅ total_ht fourni pour ligne: ${ligneData.total_ht}`);
            }
            
            // Ajouter total_ttc seulement s'il est fourni dans la requête (priorité: total_ttc > ttc_ligne)
            if (ligne.total_ttc !== undefined && ligne.total_ttc !== null) {
                ligneData.total_ttc = parseFloat(ligne.total_ttc);
                console.log(`✅ total_ttc fourni pour ligne: ${ligneData.total_ttc}`);
            } else if (ligne.ttc_ligne !== undefined && ligne.ttc_ligne !== null) {
                ligneData.total_ttc = parseFloat(ligne.ttc_ligne);
                console.log(`✅ ttc_ligne fourni pour ligne (converti en total_ttc): ${ligneData.total_ttc}`);
            }
            
            console.log(`📝 Création ligne (update) avec données:`, JSON.stringify(ligneData, null, 2));
            
            const ligneDocument = await LigneDocument.create(ligneData, { transaction });

            // Associer les taxes à la ligne (table taxe + lignes_document_taxe)
            await attachTaxesToLigne(ligneDocument.id, taxeArrayUpdate, transaction);
            
            // Vérifier que les valeurs ont été préservées après création
            console.log(`📊 Ligne créée - total_ht: ${ligneDocument.total_ht}, total_ttc: ${ligneDocument.total_ttc}`);
            
            // Si les valeurs ont été recalculées, les forcer manuellement
            if (ligne.total_ht !== undefined && ligne.total_ht !== null) {
                const expectedTotalHt = parseFloat(ligne.total_ht);
                if (Math.abs(parseFloat(ligneDocument.total_ht) - expectedTotalHt) > 0.01) {
                    console.warn(`⚠️ total_ht recalculé (${ligneDocument.total_ht} au lieu de ${expectedTotalHt}), correction...`);
                    await ligneDocument.update({ total_ht: expectedTotalHt }, { transaction });
                }
            }
            
            if ((ligne.total_ttc !== undefined && ligne.total_ttc !== null) || 
                (ligne.ttc_ligne !== undefined && ligne.ttc_ligne !== null)) {
                const expectedTotalTtc = parseFloat(ligne.total_ttc || ligne.ttc_ligne);
                if (Math.abs(parseFloat(ligneDocument.total_ttc) - expectedTotalTtc) > 0.01) {
                    console.warn(`⚠️ total_ttc recalculé (${ligneDocument.total_ttc} au lieu de ${expectedTotalTtc}), correction...`);
                    await ligneDocument.update({ total_ttc: expectedTotalTtc }, { transaction });
                }
            }

            // Créer les ajout_ligne associés à cette ligne
            if (ligne.ajout_ligne && Array.isArray(ligne.ajout_ligne) && ligne.ajout_ligne.length > 0) {
                const ajoutLignesCrees = [];
                for (const ajoutLigne of ligne.ajout_ligne) {
                    const nouveauAjoutLigne = await AjoutLigne.create({
                        contenu_text: ajoutLigne.contenu_text || null,
                        rubrique: ajoutLigne.rubrique || null,
                        separateur: ajoutLigne.separateur !== undefined ? ajoutLigne.separateur : false,
                        sous_total: ajoutLigne.sous_total !== undefined ? ajoutLigne.sous_total : 0,
                        order: ajoutLigne.order !== undefined ? ajoutLigne.order : 0,
                        ligne_document_id: ligneDocument.id
                    }, { transaction });
                    ajoutLignesCrees.push(nouveauAjoutLigne);
                }
                // Ajouter les ajout_ligne à l'objet ligneDocument pour la réponse
                ligneDocument.dataValues.ajout_ligne = ajoutLignesCrees;
            }

                lignesCreees.push(ligneDocument);
            }
        } else {
            // Si lignes_document n'est pas fourni, garder les lignes existantes
            console.log(`ℹ️ lignes_document non fourni dans la requête, conservation des lignes existantes`);
            const existingLignes = await LigneDocument.findAll({
                where: { document_id: documentId },
                transaction
            });
            lignesCreees.push(...existingLignes);
        }

        // Supprimer les anciens projets
        await Projet.destroy({
            where: { document_id: documentId },
            transaction
        });

        // Créer les nouveaux projets
        const projetsCrees = [];
        for (const projet of projets) {
            const nouveauProjet = await Projet.create({
                id_projet: projet.id_projet,
                titre: projet.titre,
                description: projet.description,
                document_id: documentId
            }, { transaction });

            projetsCrees.push(nouveauProjet);
        }

        // Supprimer les anciennes entreprises
        await Entreprise.destroy({
            where: { document_id: documentId },
            transaction
        });

        // Créer les nouvelles entreprises
        const entreprisesCrees = [];
        for (const entreprise of entreprises) {
            const nouvelleEntreprise = await Entreprise.create({
                nom_entreprise: entreprise.nom_entreprise,
                adresse: entreprise.adresse,
                matricule_fiscale: entreprise.matricule_fiscale,
                telephone: entreprise.telephone,
                email: entreprise.email,
                document_id: documentId
            }, { transaction });

            entreprisesCrees.push(nouvelleEntreprise);
        }

        // Supprimer les anciennes coordonnées bancaires
        await CoordonneBancaire.destroy({
            where: { document_id: documentId },
            transaction
        });

        // Créer les nouvelles coordonnées bancaires
        const coordonneesCrees = [];
        for (const coordonnee of coordonnees_bancaires) {
            const nouvelleCoordonnee = await CoordonneBancaire.create({
                nom: coordonnee.nom,
                rib: coordonnee.rib,
                banque: coordonnee.banque,
                agence: coordonnee.agence,
                document_id: documentId
            }, { transaction });

            coordonneesCrees.push(nouvelleCoordonnee);
        }

        let champsAjoutesCrees = [];
        if (Object.prototype.hasOwnProperty.call(req.body, 'champs_ajoutes')) {
            champsAjoutesCrees = await replaceChampsAjoutesForDocument(
                ChampAjoute,
                documentId,
                champs_ajoutes,
                transaction
            );
        }

        // Mettre à jour le client avec le document_id
        if (clientId) {
            await Client.update({ document_id: documentId }, { where: { id: clientId }, transaction });
        }
        // Note: Si clientId est null, le client a déjà été dissocié plus haut

        // Mettre à jour le fournisseur avec le document_id
        if (fornisseurId) {
            await Fornisseur.update({ document_id: documentId }, { where: { id: fornisseurId }, transaction });
        }
        // Note: Si fornisseurId est null, le fournisseur a déjà été dissocié plus haut

        // Mettre à jour les totaux du document avec les valeurs fournies dans la requête
        // (au cas où un trigger MySQL les aurait recalculées après la création des lignes)
        if (total_ht !== undefined || total_tva !== undefined || total_ttc !== undefined || net_payer !== undefined) {
            const updateTotalsData = {};
            if (total_ht !== undefined) {
                updateTotalsData.total_ht = parseFloat(total_ht);
                console.log(`✅ Mise à jour total_ht: ${updateTotalsData.total_ht}`);
            }
            if (total_tva !== undefined) {
                updateTotalsData.total_tva = parseFloat(total_tva);
                console.log(`✅ Mise à jour total_tva: ${updateTotalsData.total_tva}`);
            }
            if (total_ttc !== undefined) {
                updateTotalsData.total_ttc = parseFloat(total_ttc);
                console.log(`✅ Mise à jour total_ttc: ${updateTotalsData.total_ttc}`);
            }
            if (net_payer !== undefined) {
                updateTotalsData.net_payer = parseFloat(net_payer);
                console.log(`✅ Mise à jour net_payer: ${updateTotalsData.net_payer}`);
            }
            
            console.log(`📝 Mise à jour finale des totaux du document:`, updateTotalsData);
            
            await Document.update(updateTotalsData, {
                where: { id: documentId },
                transaction
            });
            
            // Recharger le document avec les nouvelles valeurs
            await existingDocument.reload({ transaction });
            
            console.log(`📊 Totaux après rechargement - total_ht: ${existingDocument.total_ht}, total_tva: ${existingDocument.total_tva}, total_ttc: ${existingDocument.total_ttc}, net_payer: ${existingDocument.net_payer}`);
        }

        // Valider la transaction
        await transaction.commit();

        // Récupérer le document complet avec ses relations
        let documentComplet = null;
        try {
            documentComplet = await Document.findByPk(documentId, {
                include: [
                    { model: TypeDocument, as: 'typeDocument', required: false },
                    { model: StatutDocument, as: 'statut', required: false },
                    { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                    { 
                        model: LigneDocument, 
                        as: 'lignesDocument',
                        required: false,
                        include: [
                            { model: AjoutLigne, as: 'ajout_ligne', required: false },
                            { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                        ]
                    },
                    { model: Projet, as: 'projets', required: false },
                    INCLUDE_CHAMPS_AJOUTES,
                    { model: Entreprise, as: 'entreprises', required: false },
                    { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
                ]
            });
        } catch (fetchError) {
            // Vérifier si c'est une erreur de colonne manquante (description ou taxe_id)
            const errorCode = fetchError.parent?.code || fetchError.original?.code || fetchError.code;
            const sqlMessage = fetchError.parent?.sqlMessage || fetchError.original?.sqlMessage || fetchError.sqlMessage || '';
            
            if (errorCode === 'ER_BAD_FIELD_ERROR' && (sqlMessage.includes('taxe_id') || sqlMessage.includes('description'))) {
                const missingColumn = sqlMessage.includes('description') ? 'description' : 'taxe_id';
                console.warn(`⚠️ Colonne ${missingColumn} non trouvée lors de la récupération après mise à jour, récupération sans cette colonne`);
                
                try {
                    // Récupérer le document sans la colonne problématique
                    documentComplet = await Document.findByPk(documentId, {
                        include: [
                            { model: TypeDocument, as: 'typeDocument', required: false },
                            { model: StatutDocument, as: 'statut', required: false },
                            { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                            { 
                                model: LigneDocument, 
                                as: 'lignesDocument',
                                required: false,
                                attributes: {
                                    exclude: [missingColumn]
                                },
                                include: [
                                    { model: AjoutLigne, as: 'ajout_ligne', required: false }
                                ]
                            },
                            { model: Projet, as: 'projets', required: false },
                            INCLUDE_CHAMPS_AJOUTES,
                            { model: Entreprise, as: 'entreprises', required: false },
                            { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                        ]
                    });
                } catch (secondError) {
                    // Si toujours en erreur, récupérer les lignes séparément
                    console.warn(`⚠️ Erreur persistante, récupération des lignes séparément`);
                    try {
                        documentComplet = await Document.findByPk(documentId, {
                            include: [
                                { model: TypeDocument, as: 'typeDocument', required: false },
                                { model: StatutDocument, as: 'statut', required: false },
                                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                                { model: Projet, as: 'projets', required: false },
                                INCLUDE_CHAMPS_AJOUTES,
                                { model: Entreprise, as: 'entreprises', required: false },
                                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                            ]
                        });
                        
                        // Récupérer les lignes séparément avec une requête SQL qui exclut la colonne problématique
                        if (documentComplet) {
                            // Construire la liste des colonnes à sélectionner en excluant la colonne problématique
                            let columns = 'id, libelle, qnt, prix_ht, remise, tva, total_ht, total_ttc, document_id, product_id, created_at, updated_at';
                            
                            // Ajouter taxe_id si ce n'est pas la colonne manquante
                            if (missingColumn !== 'taxe_id') {
                                columns += ', taxe_id';
                            }
                            
                            // Ajouter description si ce n'est pas la colonne manquante
                            if (missingColumn !== 'description') {
                                columns += ', description';
                            }
                            
                            columns += ', reference, prix_vente, prix_achat, code_bar, couleur, taille, ref_interne';
                            
                            const lignesQuery = `SELECT ${columns} FROM lignes_document WHERE document_id = :documentId`;
                            
                            const lignes = await sequelize.query(lignesQuery, {
                                replacements: { documentId },
                                type: sequelize.QueryTypes.SELECT
                            });
                            
                            if (lignes && Array.isArray(lignes)) {
                                const documentData = documentComplet.toJSON ? documentComplet.toJSON() : documentComplet;
                                documentData.lignesDocument = lignes;
                                documentComplet = documentData;
                            }
                        }
                    } catch (thirdError) {
                        console.error('❌ Erreur lors de la récupération de secours:', thirdError);
                        // Continuer avec documentComplet = null, on récupérera au moins le document de base
                        documentComplet = await Document.findByPk(documentId);
                    }
                }
            } else {
                console.error('❌ Erreur lors de la récupération du document après mise à jour:', fetchError);
                // Essayer une récupération simple sans relations
                try {
                    documentComplet = await Document.findByPk(documentId);
                } catch (simpleFetchError) {
                    console.error('❌ Erreur même avec récupération simple:', simpleFetchError);
                }
            }
        }

        // Charger l'entrepot séparément si nécessaire (évite les erreurs DEFINER)
        let documentWithEntrepot = documentComplet;
        if (documentComplet) {
            const docJson = documentComplet.toJSON ? documentComplet.toJSON() : documentComplet;
            if (docJson.entrepot_id) {
                try {
                    const entrepot = await Entrepot.findByPk(docJson.entrepot_id);
                    if (entrepot) {
                        docJson.entrepot = entrepot.toJSON ? entrepot.toJSON() : entrepot;
                    }
                } catch (err) {
                    // Ignorer silencieusement les erreurs "table doesn't exist" (table dans erp_stocks)
                    if (err.message && !err.message.includes("doesn't exist")) {
                        console.warn(`⚠️ Impossible de charger l'entrepot ${docJson.entrepot_id}:`, err.message);
                    }
                }
            }
            documentWithEntrepot = docJson;
        }

        // Enrichir le document avec clients et fournisseurs
        const documentEnrichi = await enrichDocumentWithClientAndFornisseur(documentWithEntrepot);

        res.status(200).json({
            success: true,
            message: 'Document mis à jour avec succès',
            data: {
                document: documentEnrichi,
                lignes_updated: lignesCreees.length,
                projets_updated: projetsCrees.length,
                entreprises_updated: entreprisesCrees.length,
                coordonnees_updated: coordonneesCrees.length,
                champs_ajoutes_updated: Object.prototype.hasOwnProperty.call(req.body, 'champs_ajoutes')
                    ? champsAjoutesCrees.length
                    : undefined,
                fornisseur_created: fornisseurId ? true : false,
                client_created: clientId ? true : false
            }
        });

    } catch (error) {
        // Annuler la transaction en cas d'erreur
        await transaction.rollback();

        console.error('❌ Erreur mise à jour document:', error);

        // Gérer les erreurs de validation
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Erreur de validation lors de la mise à jour du document',
                errors: error.errors.map(err => ({
                    field: err.path,
                    message: err.message,
                    value: err.value
                }))
            });
        }

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du document',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer un document par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentById = async(req, res) => {
    try {
        const documentId = req.params.id;

        let document = null;
        try {
            document = await Document.findByPk(documentId, {
                include: [
                    { model: TypeDocument, as: 'typeDocument', required: false },
                    { model: StatutDocument, as: 'statut', required: false },
                    { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                    { 
                        model: LigneDocument, 
                        as: 'lignesDocument',
                        required: false,
                        include: [
                            { model: AjoutLigne, as: 'ajout_ligne', required: false },
                            { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                        ]
                    },
                    { model: Projet, as: 'projets', required: false },
                    INCLUDE_CHAMPS_AJOUTES,
                    { model: Entreprise, as: 'entreprises', required: false },
                    { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
                ]
            });
        } catch (definerError) {
            // Vérifier l'erreur dans parent ou original (structure Sequelize)
            const errorCode = definerError.parent?.code || definerError.original?.code || definerError.code;
            const sqlMessage = definerError.parent?.sqlMessage || definerError.original?.sqlMessage || definerError.sqlMessage || '';
            
            // Si erreur de colonne manquante (taxe_id ou description), réessayer sans cette colonne
            if (errorCode === 'ER_BAD_FIELD_ERROR' && (sqlMessage.includes('taxe_id') || sqlMessage.includes('description'))) {
                const missingColumn = sqlMessage.includes('description') ? 'description' : 'taxe_id';
                console.warn(`⚠️ Colonne ${missingColumn} non trouvée, récupération sans cette colonne`);
                try {
                    // Récupérer les lignes avec une requête SQL directe en excluant la colonne manquante
                    document = await Document.findByPk(documentId, {
                        include: [
                            { model: TypeDocument, as: 'typeDocument', required: false },
                            { model: StatutDocument, as: 'statut', required: false },
                            { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                            { 
                                model: LigneDocument, 
                                as: 'lignesDocument',
                                required: false,
                                attributes: {
                                    exclude: missingColumn === 'description' ? ['description'] : ['taxe_id']
                                },
                                include: [
                                    { model: AjoutLigne, as: 'ajout_ligne', required: false }
                                ]
                            },
                            { model: Projet, as: 'projets', required: false },
                            INCLUDE_CHAMPS_AJOUTES,
                            { model: Entreprise, as: 'entreprises', required: false },
                            { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                        ]
                    });
                } catch (secondError) {
                    // Si toujours en erreur, essayer de récupérer les lignes séparément
                    console.warn(`⚠️ Erreur persistante, récupération des lignes séparément`);
                    try {
                        document = await Document.findByPk(documentId, {
                            include: [
                                { model: TypeDocument, as: 'typeDocument', required: false },
                                { model: StatutDocument, as: 'statut', required: false },
                                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                                { model: Projet, as: 'projets', required: false },
                                INCLUDE_CHAMPS_AJOUTES,
                                { model: Entreprise, as: 'entreprises', required: false },
                                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                            ]
                        });
                        
                        // Récupérer les lignes séparément avec une requête SQL qui exclut la colonne problématique
                        if (document) {
                            // Construire la liste des colonnes à sélectionner en excluant la colonne problématique
                            let columns = 'id, libelle, qnt, prix_ht, remise, tva, total_ht, total_ttc, document_id, product_id, created_at, updated_at';
                            
                            // Ajouter taxe_id si ce n'est pas la colonne manquante
                            if (missingColumn !== 'taxe_id') {
                                columns += ', taxe_id';
                            }
                            
                            // Ajouter description si ce n'est pas la colonne manquante
                            if (missingColumn !== 'description') {
                                columns += ', description';
                            }
                            
                            columns += ', reference, prix_vente, prix_achat, code_bar, couleur, taille, ref_interne';
                            
                            const lignesQuery = `SELECT ${columns} FROM lignes_document WHERE document_id = :documentId`;
                            
                            const lignes = await sequelize.query(lignesQuery, {
                                replacements: { documentId },
                                type: sequelize.QueryTypes.SELECT
                            });
                            
                            if (lignes && Array.isArray(lignes)) {
                                const documentData = document.toJSON ? document.toJSON() : document;
                                documentData.lignesDocument = lignes;
                                document = documentData;
                            }
                        }
                    } catch (thirdError) {
                        throw definerError; // Relancer l'erreur originale si tout échoue
                    }
                }
            } else if (errorCode === 'ER_NO_SUCH_USER' && (definerError.parent?.errno === 1449 || definerError.original?.errno === 1449 || definerError.errno === 1449)) {
                // Si erreur DEFINER, essayer sans relations complexes
                console.warn('⚠️ Erreur DEFINER détectée, récupération sans relation entrepot');
                try {
                    document = await Document.findByPk(documentId, {
                        include: [
                            { model: TypeDocument, as: 'typeDocument', required: false },
                            { model: StatutDocument, as: 'statut', required: false },
                            { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                            { 
                                model: LigneDocument, 
                                as: 'lignesDocument',
                                required: false,
                                include: [
                                    { model: AjoutLigne, as: 'ajout_ligne', required: false }
                                ]
                            },
                            { model: Projet, as: 'projets', required: false },
                            INCLUDE_CHAMPS_AJOUTES,
                            { model: Entreprise, as: 'entreprises', required: false },
                            { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                        ]
                    });
                } catch (secondError) {
                    // Si toujours en erreur, récupérer sans relations
                    document = await Document.findByPk(documentId);
                }
            } else {
                throw definerError;
            }
        }

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document non trouvé'
            });
        }

        // Enrichir le document (clients, fournisseurs, taxe dans lignesDocument)
        const documentEnrichi = await enrichDocumentWithClientAndFornisseur(document);

        res.status(200).json({
            success: true,
            message: 'Document récupéré avec succès',
            data: {
                document: documentEnrichi
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération document:', error);
        
        // Vérifier si c'est une erreur de colonne manquante (taxe_id ou description) qui n'a pas été gérée
        const errorCode = error.parent?.code || error.original?.code || error.code;
        const sqlMessage = error.parent?.sqlMessage || error.original?.sqlMessage || error.sqlMessage || '';
        
        if (errorCode === 'ER_BAD_FIELD_ERROR' && (sqlMessage.includes('taxe_id') || sqlMessage.includes('description'))) {
            const missingColumn = sqlMessage.includes('description') ? 'description' : 'taxe_id';
            console.warn(`⚠️ Colonne ${missingColumn} non trouvée, tentative de récupération sans cette colonne`);
            try {
                const documentId = req.params.id;
                // Récupérer le document sans la colonne problématique
                const document = await Document.findByPk(documentId, {
                    include: [
                        { model: TypeDocument, as: 'typeDocument', required: false },
                        { model: StatutDocument, as: 'statut', required: false },
                        { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                        { 
                            model: LigneDocument, 
                            as: 'lignesDocument',
                            required: false,
                            attributes: {
                                exclude: [missingColumn]
                            },
                            include: [
                                { model: AjoutLigne, as: 'ajout_ligne', required: false }
                            ]
                        },
                        { model: Projet, as: 'projets', required: false },
                        INCLUDE_CHAMPS_AJOUTES,
                        { model: Entreprise, as: 'entreprises', required: false },
                        { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    ]
                });
                
                if (!document) {
                    return res.status(404).json({
                        success: false,
                        message: 'Document non trouvé'
                    });
                }
                
                const documentEnrichiRetry = await enrichDocumentWithClientAndFornisseur(document);
                return res.status(200).json({
                    success: true,
                    message: `Document récupéré avec succès (sans ${missingColumn} - colonne non disponible)`,
                    data: {
                        document: documentEnrichiRetry
                    }
                });
            } catch (retryError) {
                console.error('❌ Erreur lors de la récupération de secours:', retryError);
            }
        }

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du document',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer tous les documents avec pagination
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocuments = async(req, res) => {
    // Déclarer les variables au début pour qu'elles soient accessibles dans le catch
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Options de recherche
    const whereClause = {};
    
    try {

        // Filtre par type de document
        if (req.query.type_document_id) {
            whereClause.type_document_id = req.query.type_document_id;
        }

        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents sans la relation entrepot (qui cause des erreurs DEFINER)
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        res.status(200).json({
            success: true,
            message: 'Documents récupérés avec succès',
            data: {
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents:', error);
        
        // Vérifier si c'est une erreur de colonne manquante (taxe_id)
        const errorCode = error.parent?.code || error.original?.code || error.code;
        const sqlMessage = error.parent?.sqlMessage || error.original?.sqlMessage || error.sqlMessage || '';
        
        if (errorCode === 'ER_BAD_FIELD_ERROR' && sqlMessage.includes('taxe_id')) {
            console.warn('⚠️ Colonne taxe_id non trouvée, récupération sans cette colonne');
            try {
                // Réessayer sans taxe_id
                const { count, rows: documents } = await Document.findAndCountAll({
                    distinct: true,
                    where: whereClause,
                    include: [
                        { model: TypeDocument, as: 'typeDocument', required: false },
                        { model: StatutDocument, as: 'statut', required: false },
                        { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                        { 
                            model: LigneDocument, 
                            as: 'lignesDocument',
                            required: false,
                            include: [
                                { model: AjoutLigne, as: 'ajout_ligne', required: false }
                            ]
                        },
                        { model: Projet, as: 'projets', required: false },
                        INCLUDE_CHAMPS_AJOUTES,
                        { model: Entreprise, as: 'entreprises', required: false },
                        { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    ],
                    limit,
                    offset,
                    order: [
                        ['created_at', 'DESC']
                    ]
                });
                
                const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
                const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);
                const totalPages = Math.ceil(count / limit);
                
                return res.status(200).json({
                    success: true,
                    message: 'Documents récupérés avec succès (sans taxe_id - colonne non disponible)',
                    data: {
                        documents: documentsEnrichis,
                        pagination: {
                            current_page: page,
                            total_pages: totalPages,
                            total_items: count,
                            items_per_page: limit,
                            has_next: page < totalPages,
                            has_prev: page > 1
                        }
                    }
                });
            } catch (retryError) {
                console.error('❌ Erreur lors de la récupération de secours:', retryError);
            }
        }

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par statut avec pagination
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByStatut = async(req, res) => {
    // Déclarer les variables au début pour qu'elles soient accessibles dans le catch
    const statutId = req.params.statut_id;
    const typeDocumentId = req.params.type_document_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Options de recherche supplémentaires
    const whereClause = {
        statut_id: statutId,
        type_document_id: typeDocumentId
    };
    
    try {
        // Vérifier que le statut existe
        const statut = await StatutDocument.findByPk(statutId);
        if (!statut) {
            return res.status(404).json({
                success: false,
                message: 'Statut de document non trouvé'
            });
        }

        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par station_id
        if (req.query.station_id) {
            whereClause.station_id = req.query.station_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents sans la relation entrepot (qui cause des erreurs DEFINER)
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        res.status(200).json({
            success: true,
            message: `Documents avec le statut "${statut.titre}" et le type "${typeDocument.titre}" récupérés avec succès`,
            data: {
                statut: {
                    id: statut.id,
                    titre: statut.titre,
                    description: statut.description,
                    couleur: statut.couleur
                },
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par statut:', error);
        
        // Vérifier si c'est une erreur de colonne manquante (taxe_id)
        const errorCode = error.parent?.code || error.original?.code || error.code;
        const sqlMessage = error.parent?.sqlMessage || error.original?.sqlMessage || error.sqlMessage || '';
        
        if (errorCode === 'ER_BAD_FIELD_ERROR' && sqlMessage.includes('taxe_id')) {
            console.warn('⚠️ Colonne taxe_id non trouvée, récupération sans cette colonne');
            try {
                // Récupérer statut et typeDocument si nécessaire
                const statut = await StatutDocument.findByPk(statutId);
                const typeDocument = await TypeDocument.findByPk(typeDocumentId);
                
                // Réessayer sans taxe_id
                const { count, rows: documents } = await Document.findAndCountAll({
                    distinct: true,
                    where: whereClause,
                    include: [
                        { model: TypeDocument, as: 'typeDocument', required: false },
                        { model: StatutDocument, as: 'statut', required: false },
                        { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                        { 
                            model: LigneDocument, 
                            as: 'lignesDocument',
                            required: false,
                            include: [
                                { model: AjoutLigne, as: 'ajout_ligne', required: false }
                            ]
                        },
                        { model: Projet, as: 'projets', required: false },
                        INCLUDE_CHAMPS_AJOUTES,
                        { model: Entreprise, as: 'entreprises', required: false },
                        { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    ],
                    limit,
                    offset,
                    order: [
                        ['created_at', 'DESC']
                    ]
                });
                
                const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
                const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);
                const totalPages = Math.ceil(count / limit);
                
                return res.status(200).json({
                    success: true,
                    message: `Documents avec le statut "${statut?.titre || statutId}" et le type "${typeDocument?.titre || typeDocumentId}" récupérés avec succès (sans taxe_id)`,
                    data: {
                        statut: statut ? {
                            id: statut.id,
                            titre: statut.titre,
                            description: statut.description
                        } : { id: statutId },
                        type_document: typeDocument ? {
                            id: typeDocument.id,
                            titre: typeDocument.titre,
                            description: typeDocument.description
                        } : { id: typeDocumentId },
                        documents: documentsEnrichis,
                        pagination: {
                            current_page: page,
                            total_pages: totalPages,
                            total_items: count,
                            items_per_page: limit,
                            has_next: page < totalPages,
                            has_prev: page > 1
                        }
                    }
                });
            } catch (retryError) {
                console.error('❌ Erreur lors de la récupération de secours:', retryError);
            }
        }

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par statut',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer le nombre de documents par statut pour une station et un type de document donnés
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsCountByStatutForStationAndType = async(req, res) => {
    try {
        const stationId = req.params.station_id;
        const typeDocumentId = req.params.type_document_id;

        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Récupérer tous les statuts de documents
        const statutsDocuments = await StatutDocument.findAll({
            order: [
                ['titre', 'ASC']
            ]
        });

        // Compter les documents pour chaque statut avec les filtres station_id et type_document_id
        const countsByStatut = await Promise.all(
            statutsDocuments.map(async(statut) => {
                const count = await Document.count({
                    where: {
                        station_id: stationId,
                        type_document_id: typeDocumentId,
                        statut_id: statut.id
                    }
                });

                return {
                    statut_id: statut.id,
                    titre: statut.titre,
                    description: statut.description,
                    couleur: statut.couleur,
                    count: count
                };
            })
        );

        // Calculer le total
        const totalDocuments = countsByStatut.reduce((sum, item) => sum + item.count, 0);

        res.status(200).json({
            success: true,
            message: `Nombre de documents par statut pour la station ${stationId} et le type "${typeDocument.titre}" récupéré avec succès`,
            data: {
                station_id: stationId,
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                counts_by_statut: countsByStatut,
                total_documents: totalDocuments,
                total_statuts: statutsDocuments.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération nombre documents par statut pour station et type:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du nombre de documents par statut pour station et type',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer le nombre de documents par statut pour une station et un type de document donnés avec filtres supplémentaires
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsCountByStatutForStationAndTypeWithFilters = async(req, res) => {
    try {
        const stationId = req.params.station_id;
        const typeDocumentId = req.params.type_document_id;
        const {
            user_id,
            date_from,
            date_to
        } = req.query;

        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Construire les filtres de base
        const baseFilters = {
            station_id: stationId,
            type_document_id: typeDocumentId
        };

        if (user_id) {
            baseFilters.user_id = user_id;
        }

        if (date_from) {
            baseFilters.date = {
                [Op.gte]: new Date(date_from)
            };
        }

        if (date_to) {
            baseFilters.date = {
                ...baseFilters.date,
                [Op.lte]: new Date(date_to)
            };
        }

        // Récupérer tous les statuts de documents
        const statutsDocuments = await StatutDocument.findAll({
            order: [
                ['titre', 'ASC']
            ]
        });

        // Compter les documents pour chaque statut avec les filtres
        const countsByStatut = await Promise.all(
            statutsDocuments.map(async(statut) => {
                const count = await Document.count({
                    where: {
                        ...baseFilters,
                        statut_id: statut.id
                    }
                });

                return {
                    statut_id: statut.id,
                    titre: statut.titre,
                    description: statut.description,
                    couleur: statut.couleur,
                    count: count
                };
            })
        );

        // Calculer le total
        const totalDocuments = countsByStatut.reduce((sum, item) => sum + item.count, 0);

        res.status(200).json({
            success: true,
            message: `Nombre de documents par statut pour la station ${stationId} et le type "${typeDocument.titre}" avec filtres récupéré avec succès`,
            data: {
                station_id: stationId,
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                filters_applied: {
                    user_id: user_id || null,
                    date_from: date_from || null,
                    date_to: date_to || null
                },
                counts_by_statut: countsByStatut,
                total_documents: totalDocuments,
                total_statuts: statutsDocuments.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération nombre documents par statut pour station et type avec filtres:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du nombre de documents par statut pour station et type avec filtres',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer le nombre de documents par type de document
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsCountByType = async(req, res) => {
    try {
        // Récupérer tous les types de documents
        const typesDocuments = await TypeDocument.findAll({
            order: [
                ['titre', 'ASC']
            ]
        });

        // Compter les documents pour chaque type
        const countsByType = await Promise.all(
            typesDocuments.map(async(type) => {
                const count = await Document.count({
                    where: {
                        type_document_id: type.id
                    }
                });

                return {
                    type_document_id: type.id,
                    titre: type.titre,
                    description: type.description,
                    count: count
                };
            })
        );

        // Calculer le total
        const totalDocuments = countsByType.reduce((sum, item) => sum + item.count, 0);

        res.status(200).json({
            success: true,
            message: 'Nombre de documents par type récupéré avec succès',
            data: {
                counts_by_type: countsByType,
                total_documents: totalDocuments,
                total_types: typesDocuments.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération nombre documents par type:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du nombre de documents par type',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer le nombre de documents par type de document avec filtres
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsCountByTypeWithFilters = async(req, res) => {
    try {
        const {
            station_id,
            statut_id,
            user_id,
            date_from,
            date_to
        } = req.query;

        // Construire les filtres de base
        const baseFilters = {};

        if (station_id) {
            baseFilters.station_id = station_id;
        }

        if (statut_id) {
            baseFilters.statut_id = statut_id;
        }

        if (user_id) {
            baseFilters.user_id = user_id;
        }

        if (date_from) {
            baseFilters.date = {
                [Op.gte]: new Date(date_from)
            };
        }

        if (date_to) {
            baseFilters.date = {
                ...baseFilters.date,
                [Op.lte]: new Date(date_to)
            };
        }

        // Récupérer tous les types de documents
        const typesDocuments = await TypeDocument.findAll({
            order: [
                ['titre', 'ASC']
            ]
        });

        // Compter les documents pour chaque type avec les filtres
        const countsByType = await Promise.all(
            typesDocuments.map(async(type) => {
                const count = await Document.count({
                    where: {
                        ...baseFilters,
                        type_document_id: type.id
                    }
                });

                return {
                    type_document_id: type.id,
                    titre: type.titre,
                    description: type.description,
                    count: count
                };
            })
        );

        // Calculer le total
        const totalDocuments = countsByType.reduce((sum, item) => sum + item.count, 0);

        res.status(200).json({
            success: true,
            message: 'Nombre de documents par type avec filtres récupéré avec succès',
            data: {
                filters_applied: {
                    station_id: station_id || null,
                    statut_id: statut_id || null,
                    user_id: user_id || null,
                    date_from: date_from || null,
                    date_to: date_to || null
                },
                counts_by_type: countsByType,
                total_documents: totalDocuments,
                total_types: typesDocuments.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération nombre documents par type avec filtres:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du nombre de documents par type avec filtres',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par station avec pagination
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByStation = async(req, res) => {
    // Déclarer les variables au début pour qu'elles soient accessibles dans le catch
    const stationId = req.params.station_id;
    const typeDocumentId = req.params.type_document_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Options de recherche
    const whereClause = {
        station_id: stationId,
        type_document_id: typeDocumentId
    };
    
    try {
        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Filtre par statut
        if (req.query.statut_id) {
            whereClause.statut_id = req.query.statut_id;
        }

        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents sans la relation entrepot (qui cause des erreurs DEFINER)
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        res.status(200).json({
            success: true,
            message: `Documents de la station ${stationId} et du type "${typeDocument.titre}" récupérés avec succès`,
            data: {
                station_id: stationId,
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par station:', error);
        
        // Vérifier si c'est une erreur de colonne manquante (taxe_id)
        const errorCode = error.parent?.code || error.original?.code || error.code;
        const sqlMessage = error.parent?.sqlMessage || error.original?.sqlMessage || error.sqlMessage || '';
        
        if (errorCode === 'ER_BAD_FIELD_ERROR' && sqlMessage.includes('taxe_id')) {
            console.warn('⚠️ Colonne taxe_id non trouvée, récupération sans cette colonne');
            try {
                // Récupérer typeDocument si nécessaire
                const typeDocument = await TypeDocument.findByPk(typeDocumentId);
                
                // Réessayer sans taxe_id
                const { count, rows: documents } = await Document.findAndCountAll({
                    distinct: true,
                    where: whereClause,
                    include: [
                        { model: TypeDocument, as: 'typeDocument', required: false },
                        { model: StatutDocument, as: 'statut', required: false },
                        { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                        { 
                            model: LigneDocument, 
                            as: 'lignesDocument',
                            required: false,
                            include: [
                                { model: AjoutLigne, as: 'ajout_ligne', required: false }
                            ]
                        },
                        { model: Projet, as: 'projets', required: false },
                        INCLUDE_CHAMPS_AJOUTES,
                        { model: Entreprise, as: 'entreprises', required: false },
                        { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    ],
                    limit,
                    offset,
                    order: [
                        ['created_at', 'DESC']
                    ]
                });
                
                const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
                const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);
                const totalPages = Math.ceil(count / limit);
                
                return res.status(200).json({
                    success: true,
                    message: `Documents de la station ${stationId} et du type "${typeDocument?.titre || typeDocumentId}" récupérés avec succès (sans taxe_id)`,
                    data: {
                        station_id: stationId,
                        type_document: typeDocument ? {
                            id: typeDocument.id,
                            titre: typeDocument.titre,
                            description: typeDocument.description
                        } : { id: typeDocumentId },
                        documents: documentsEnrichis,
                        pagination: {
                            current_page: page,
                            total_pages: totalPages,
                            total_items: count,
                            items_per_page: limit,
                            has_next: page < totalPages,
                            has_prev: page > 1
                        }
                    }
                });
            } catch (retryError) {
                console.error('❌ Erreur lors de la récupération de secours:', retryError);
            }
        }

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par station',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par client_id, station_id et type_document_id
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByClient = async(req, res) => {
    const clientId = req.params.client_id;
    const stationId = req.params.station_id;
    const typeDocumentId = req.params.type_document_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Options de recherche
    const whereClause = {
        station_id: stationId,
        type_document_id: typeDocumentId
    };
    
    try {
        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Filtre par statut
        if (req.query.statut_id) {
            whereClause.statut_id = req.query.statut_id;
        }

        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents avec filtre par client_id via la table clients_document
        // Utiliser les associations Sequelize pour filtrer par client_id
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false },
                {
                    model: Client,
                    as: 'clients',
                    required: true,
                    where: {
                        client_id: parseInt(clientId)
                    }
                }
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        res.status(200).json({
            success: true,
            message: `Documents du client ${clientId}, station ${stationId} et type "${typeDocument.titre}" récupérés avec succès`,
            data: {
                client_id: clientId,
                station_id: stationId,
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par client:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par client',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par client_id avec filtre par statut_id
 * Les paramètres client_id et statut_id sont fournis dans le body de la requête
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByClientIdAndStatut = async(req, res) => {
    console.log('🔍 [getDocumentsByClientIdAndStatut] === DÉBUT ===');
    console.log('🔍 [getDocumentsByClientIdAndStatut] Requête reçue:', {
        body: req.body,
        query: req.query,
        method: req.method,
        url: req.url,
        path: req.path
    });
    
    // Vérifier que le body est bien parsé
    if (!req.body || Object.keys(req.body).length === 0) {
        console.log('❌ [getDocumentsByClientIdAndStatut] Body vide ou non parsé');
        return res.status(400).json({
            success: false,
            message: 'Le body de la requête est vide ou n\'a pas pu être parsé. Assurez-vous d\'envoyer un JSON valide avec Content-Type: application/json',
            received_body: req.body,
            headers: req.headers['content-type']
        });
    }
    
    const { client_id, statut_id } = req.body;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Vérifier que client_id est fourni
    if (!client_id) {
        console.log('❌ [getDocumentsByClientIdAndStatut] client_id manquant dans le body');
        return res.status(400).json({
            success: false,
            message: 'client_id est requis dans le body de la requête',
            received_body: req.body
        });
    }

    // Vérifier que statut_id est fourni
    if (!statut_id) {
        console.log('❌ [getDocumentsByClientIdAndStatut] statut_id manquant dans le body');
        return res.status(400).json({
            success: false,
            message: 'statut_id est requis dans le body de la requête',
            received_body: req.body
        });
    }
    
    console.log(`🔍 [getDocumentsByClientIdAndStatut] Recherche documents - client_id: ${client_id}, statut_id: ${statut_id}`);
    
    // Options de recherche
    const whereClause = {
        statut_id: parseInt(statut_id)
    };
    
    try {
        // Vérifier que le statut existe
        const statut = await StatutDocument.findByPk(statut_id);
        if (!statut) {
            return res.status(404).json({
                success: false,
                message: 'Statut non trouvé'
            });
        }

        // Filtre par user_id (optionnel)
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par station_id (optionnel)
        if (req.query.station_id) {
            whereClause.station_id = req.query.station_id;
        }

        // Filtre par type_document_id (optionnel)
        if (req.query.type_document_id) {
            whereClause.type_document_id = req.query.type_document_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents avec filtre par client_id via la table clients_document
        console.log(`🔍 [getDocumentsByClientIdAndStatut] WhereClause:`, JSON.stringify(whereClause, null, 2));
        
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false },
                {
                    model: Client,
                    as: 'clients',
                    required: true,
                    // Filtrer par client_id (champ dans clients_document qui référence erp_client.clients.id)
                    // et non par id (qui est l'ID primaire de clients_document)
                    where: {
                        client_id: parseInt(client_id)
                    }
                }
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });
        
        console.log(`✅ [getDocumentsByClientIdAndStatut] Documents trouvés: ${count}`);
        console.log(`🔍 [getDocumentsByClientIdAndStatut] Exemple de document (premier):`, documents.length > 0 ? JSON.stringify(documents[0].toJSON(), null, 2) : 'Aucun document');

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        const message = count === 0 
            ? `Aucun document trouvé pour le client ${client_id} avec le statut ${statut_id}`
            : `Documents du client ${client_id} avec statut ${statut_id} récupérés avec succès`;

        res.status(200).json({
            success: true,
            message: message,
            data: {
                client_id: parseInt(client_id),
                statut_id: parseInt(statut_id),
                statut: {
                    id: statut.id,
                    titre: statut.titre,
                    description: statut.description,
                    couleur: statut.couleur
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par client_id et statut_id:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par client_id et statut_id',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par client_id uniquement
 * Le client_id est fourni dans les paramètres de l'URL
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByClientId = async(req, res) => {
    const clientId = req.params.client_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Options de recherche
    const whereClause = {};
    
    try {
        // Filtre par statut_id (optionnel)
        if (req.query.statut_id) {
            whereClause.statut_id = parseInt(req.query.statut_id);
        }

        // Filtre par user_id (optionnel)
        if (req.query.user_id) {
            whereClause.user_id = parseInt(req.query.user_id);
        }

        // Filtre par station_id (optionnel)
        if (req.query.station_id) {
            whereClause.station_id = parseInt(req.query.station_id);
        }

        // Filtre par type_document_id (optionnel)
        if (req.query.type_document_id) {
            whereClause.type_document_id = parseInt(req.query.type_document_id);
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents avec filtre par client_id via la table clients_document
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false },
                {
                    model: Client,
                    as: 'clients',
                    required: true,
                    // Filtrer par client_id (champ dans clients_document qui référence erp_client.clients.id)
                    where: {
                        client_id: parseInt(clientId)
                    }
                }
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        const message = count === 0 
            ? `Aucun document trouvé pour le client ${clientId}`
            : `Documents du client ${clientId} récupérés avec succès`;

        res.status(200).json({
            success: true,
            message: message,
            data: {
                client_id: parseInt(clientId),
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par client_id:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par client_id',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par fournisseur_id (table fornisseurs.fournisseur_id)
 * GET /api/documents/fournisseur/:fournisseur_id — même logique que GET .../client/:client_id
 */
const getDocumentsByFournisseurId = async (req, res) => {
    const rawId = req.params.fournisseur_id;
    const fournisseurId = parseInt(rawId, 10);
    if (!rawId || Number.isNaN(fournisseurId) || fournisseurId < 1) {
        return res.status(400).json({
            success: false,
            message: 'fournisseur_id invalide'
        });
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const whereClause = {};

    try {
        if (req.query.statut_id) {
            whereClause.statut_id = parseInt(req.query.statut_id, 10);
        }
        if (req.query.user_id) {
            whereClause.user_id = parseInt(req.query.user_id, 10);
        }
        if (req.query.station_id) {
            whereClause.station_id = parseInt(req.query.station_id, 10);
        }
        if (req.query.type_document_id) {
            whereClause.type_document_id = parseInt(req.query.type_document_id, 10);
        }

        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                {
                    model: LigneDocument,
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false },
                {
                    model: Fornisseur,
                    as: 'fornisseurs',
                    required: true,
                    where: {
                        fournisseur_id: fournisseurId
                    }
                }
            ],
            limit,
            offset,
            order: [['created_at', 'DESC']]
        });

        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
        const totalPages = Math.ceil(count / limit);
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        const message =
            count === 0
                ? `Aucun document trouvé pour le fournisseur ${fournisseurId}`
                : `Documents du fournisseur ${fournisseurId} récupérés avec succès`;

        return res.status(200).json({
            success: true,
            message,
            data: {
                fournisseur_id: fournisseurId,
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });
    } catch (error) {
        console.error('❌ Erreur récupération documents par fournisseur_id:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par fournisseur_id',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par fournisseur_id avec filtre par statut_id
 * Les paramètres fournisseur_id et statut_id sont fournis dans le body de la requête
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByFournisseurIdAndStatut = async(req, res) => {
    console.log('🔍 [getDocumentsByFournisseurIdAndStatut] === DÉBUT ===');
    console.log('🔍 [getDocumentsByFournisseurIdAndStatut] Requête reçue:', {
        body: req.body,
        query: req.query,
        method: req.method,
        url: req.url,
        path: req.path
    });
    
    // Vérifier que le body est bien parsé
    if (!req.body || Object.keys(req.body).length === 0) {
        console.log('❌ [getDocumentsByFournisseurIdAndStatut] Body vide ou non parsé');
        return res.status(400).json({
            success: false,
            message: 'Le body de la requête est vide ou n\'a pas pu être parsé. Assurez-vous d\'envoyer un JSON valide avec Content-Type: application/json',
            received_body: req.body,
            headers: req.headers['content-type']
        });
    }
    
    const { fournisseur_id, statut_id } = req.body;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Vérifier que fournisseur_id est fourni
    if (!fournisseur_id) {
        console.log('❌ [getDocumentsByFournisseurIdAndStatut] fournisseur_id manquant dans le body');
        return res.status(400).json({
            success: false,
            message: 'fournisseur_id est requis dans le body de la requête',
            received_body: req.body
        });
    }

    // Vérifier que statut_id est fourni
    if (!statut_id) {
        console.log('❌ [getDocumentsByFournisseurIdAndStatut] statut_id manquant dans le body');
        return res.status(400).json({
            success: false,
            message: 'statut_id est requis dans le body de la requête',
            received_body: req.body
        });
    }
    
    console.log(`🔍 [getDocumentsByFournisseurIdAndStatut] Recherche documents - fournisseur_id: ${fournisseur_id}, statut_id: ${statut_id}`);
    
    // Options de recherche
    const whereClause = {
        statut_id: parseInt(statut_id)
    };
    
    try {
        // Vérifier que le statut existe
        const statut = await StatutDocument.findByPk(statut_id);
        if (!statut) {
            return res.status(404).json({
                success: false,
                message: 'Statut non trouvé'
            });
        }

        // Filtre par user_id (optionnel)
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par station_id (optionnel)
        if (req.query.station_id) {
            whereClause.station_id = req.query.station_id;
        }

        // Filtre par type_document_id (optionnel)
        if (req.query.type_document_id) {
            whereClause.type_document_id = req.query.type_document_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents avec filtre par fournisseur_id via la table fornisseurs
        console.log(`🔍 [getDocumentsByFournisseurIdAndStatut] WhereClause:`, JSON.stringify(whereClause, null, 2));
        
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false },
                {
                    model: Fornisseur,
                    as: 'fornisseurs',
                    required: true,
                    // Filtrer par fournisseur_id (champ dans fornisseurs qui référence erp_fornisseur.fornisseurs.id)
                    // et non par id (qui est l'ID primaire de la table de liaison)
                    where: {
                        fournisseur_id: parseInt(fournisseur_id)
                    }
                }
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });
        
        console.log(`✅ [getDocumentsByFournisseurIdAndStatut] Documents trouvés: ${count}`);
        console.log(`🔍 [getDocumentsByFournisseurIdAndStatut] Exemple de document (premier):`, documents.length > 0 ? JSON.stringify(documents[0].toJSON(), null, 2) : 'Aucun document');

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        const message = count === 0 
            ? `Aucun document trouvé pour le fournisseur ${fournisseur_id} avec le statut ${statut_id}`
            : `Documents du fournisseur ${fournisseur_id} avec statut ${statut_id} récupérés avec succès`;

        res.status(200).json({
            success: true,
            message: message,
            data: {
                fournisseur_id: parseInt(fournisseur_id),
                statut_id: parseInt(statut_id),
                statut: {
                    id: statut.id,
                    titre: statut.titre,
                    description: statut.description,
                    couleur: statut.couleur
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par fournisseur_id et statut_id:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par fournisseur_id et statut_id',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Calculer les statistiques des factures (payées, non payées, partiellement payées) par client_id
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getFacturesStatsByClientId = async(req, res) => {
    try {
        const { client_id } = req.params;
        
        if (!client_id) {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre client_id est obligatoire'
            });
        }

        console.log(`🔍 [getFacturesStatsByClientId] Calcul statistiques pour client_id: ${client_id}`);

        // Récupérer tous les documents du client avec leurs paiements depuis tresorerie
        let documents;
        try {
            documents = await sequelize.query(`
                SELECT 
                    d.id,
                    d.ref_externe,
                    d.net_payer,
                    d.statut_id,
                    COALESCE(SUM(CASE 
                        WHEN t.document_id = d.id 
                        AND t.statut != 'annule' 
                        AND t.type_paiement = 'credit'
                        AND (t.depuis_avoir IS NULL OR CAST(t.depuis_avoir AS UNSIGNED) = 0)
                        AND t.document_id IS NOT NULL
                        AND (t.type_operation IS NULL OR t.type_operation != 'avance_espece')
                        THEN t.montant 
                        ELSE 0 
                    END), 0) as montant_paye
                FROM \`erp_document\`.documents d
                LEFT JOIN \`erp_document\`.clients_document cd ON cd.document_id = d.id
                LEFT JOIN \`erp_tresorerie\`.tresorerie t ON t.document_id = d.id
                LEFT JOIN \`erp_document\`.type_documents td ON td.id = d.type_document_id
                WHERE cd.client_id = :client_id
                AND UPPER(TRIM(td.titre)) = 'FACTURE'
                AND d.statut_id NOT IN (18, 19, 20)
                GROUP BY d.id, d.ref_externe, d.net_payer, d.statut_id
            `, {
                replacements: { client_id: parseInt(client_id) },
                type: sequelize.QueryTypes.SELECT
            });
            
            console.log(`✅ [getFacturesStatsByClientId] Documents récupérés: ${documents ? documents.length : 0}`);
        } catch (queryError) {
            console.error('❌ [getFacturesStatsByClientId] Erreur lors de la requête SQL:', queryError);
            throw queryError;
        }

        // Vérifier que documents est un tableau
        if (!Array.isArray(documents)) {
            console.error('❌ [getFacturesStatsByClientId] documents n\'est pas un tableau:', typeof documents);
            documents = [];
        }

        // Récupérer les statuts depuis la base de données
        const statutPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PAYÉ'
            )
        });
        const statutNonPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'NON PAYÉ'
            )
        });
        const statutPartiellementPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PARTIELLEMENT PAYÉ'
            )
        });

        const statutPayeId = statutPaye ? statutPaye.id : null;
        const statutNonPayeId = statutNonPaye ? statutNonPaye.id : null;
        const statutPartiellementPayeId = statutPartiellementPaye ? statutPartiellementPaye.id : null;

        console.log(`📊 [getFacturesStatsByClientId] Statuts trouvés - Payé: ${statutPayeId}, Non payé: ${statutNonPayeId}, Partiellement payé: ${statutPartiellementPayeId}`);

        // Classer les documents selon leur statut_id réel
        let totalPaye = 0;
        let totalNonPaye = 0;
        let totalPartiellementPaye = 0;
        let nombrePaye = 0;
        let nombreNonPaye = 0;
        let nombrePartiellementPaye = 0;
        const idsPayees = [];
        const idsNonPayees = [];
        const idsPartiellementPayees = [];

        documents.forEach(doc => {
            const netPayer = parseFloat(doc.net_payer || 0);
            const statutId = doc.statut_id;

            console.log(`📊 [getFacturesStatsByClientId] Document ID: ${doc.id}, ref_externe: ${doc.ref_externe}, net_payer: ${netPayer}, statut_id: ${statutId}`);

            if (statutId === statutPayeId) {
                // Payé
                totalPaye += netPayer;
                nombrePaye++;
                idsPayees.push({
                    id: doc.id,
                    ref_externe: doc.ref_externe,
                    net_payer: netPayer,
                    statut_id: statutId
                });
            } else if (statutId === statutNonPayeId) {
                // Non payé
                totalNonPaye += netPayer;
                nombreNonPaye++;
                idsNonPayees.push({
                    id: doc.id,
                    ref_externe: doc.ref_externe,
                    net_payer: netPayer,
                    statut_id: statutId
                });
            } else if (statutId === statutPartiellementPayeId) {
                // Partiellement payé
                totalPartiellementPaye += netPayer;
                nombrePartiellementPaye++;
                idsPartiellementPayees.push({
                    id: doc.id,
                    ref_externe: doc.ref_externe,
                    net_payer: netPayer,
                    statut_id: statutId
                });
            } else {
                // Statut non reconnu - ignorer ou logger
                console.log(`⚠️ [getFacturesStatsByClientId] Document ${doc.id} a un statut_id ${statutId} non reconnu (Payé: ${statutPayeId}, Non payé: ${statutNonPayeId}, Partiellement payé: ${statutPartiellementPayeId})`);
            }
        });

        const responseData = {
            client_id: parseInt(client_id),
            factures_payees: {
                nombre: nombrePaye,
                montant_total: parseFloat(totalPaye.toFixed(2))
            },
            factures_non_payees: {
                nombre: nombreNonPaye,
                montant_total: parseFloat(totalNonPaye.toFixed(2))
            },
            factures_partiellement_payees: {
                nombre: nombrePartiellementPaye,
                montant_total: parseFloat(totalPartiellementPaye.toFixed(2))
            },
            total_factures: {
                nombre: documents.length,
                montant_total: parseFloat((totalPaye + totalNonPaye + totalPartiellementPaye).toFixed(2))
            }
        };

        // Ajouter les IDs des documents si nombre > 0
        if (nombrePaye > 0) {
            responseData.factures_payees.ids = idsPayees;
        }
        if (nombreNonPaye > 0) {
            responseData.factures_non_payees.ids = idsNonPayees;
        }
        if (nombrePartiellementPaye > 0) {
            responseData.factures_partiellement_payees.ids = idsPartiellementPayees;
        }

        res.status(200).json({
            success: true,
            message: `Statistiques des factures pour le client ${client_id}`,
            data: responseData
        });

    } catch (error) {
        console.error('❌ Erreur calcul statistiques factures par client_id:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du calcul des statistiques des factures',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Calculer les statistiques des factures (payées, non payées, partiellement payées) par fournisseur_id
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getFacturesStatsByFournisseurId = async(req, res) => {
    try {
        const { fournisseur_id } = req.params;
        
        if (!fournisseur_id) {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre fournisseur_id est obligatoire'
            });
        }

        console.log(`🔍 [getFacturesStatsByFournisseurId] Calcul statistiques pour fournisseur_id: ${fournisseur_id}`);

        // Récupérer tous les documents du fournisseur avec leurs paiements depuis tresorerie
        let documents;
        try {
            documents = await sequelize.query(`
                SELECT 
                    d.id,
                    d.ref_externe,
                    d.net_payer,
                    d.statut_id,
                    COALESCE(SUM(CASE 
                        WHEN t.document_id = d.id 
                        AND t.statut != 'annule' 
                        AND t.type_paiement = 'credit'
                        AND (t.depuis_avoir IS NULL OR CAST(t.depuis_avoir AS UNSIGNED) = 0)
                        AND t.document_id IS NOT NULL
                        AND (t.type_operation IS NULL OR t.type_operation != 'avance_espece')
                        THEN t.montant 
                        ELSE 0 
                    END), 0) as montant_paye
                FROM \`erp_document\`.documents d
                LEFT JOIN \`erp_document\`.fornisseurs f ON f.document_id = d.id
                LEFT JOIN \`erp_tresorerie\`.tresorerie t ON t.document_id = d.id
                LEFT JOIN \`erp_document\`.type_documents td ON td.id = d.type_document_id
                WHERE f.fournisseur_id = :fournisseur_id
                AND UPPER(TRIM(td.titre)) = 'FACTURE FOURNISSEUR'
                AND d.statut_id NOT IN (18, 19, 20)
                GROUP BY d.id, d.ref_externe, d.net_payer, d.statut_id
            `, {
                replacements: { fournisseur_id: parseInt(fournisseur_id) },
                type: sequelize.QueryTypes.SELECT
            });
            
            console.log(`✅ [getFacturesStatsByFournisseurId] Documents récupérés: ${documents ? documents.length : 0}`);
        } catch (queryError) {
            console.error('❌ [getFacturesStatsByFournisseurId] Erreur lors de la requête SQL:', queryError);
            throw queryError;
        }

        // Vérifier que documents est un tableau
        if (!Array.isArray(documents)) {
            console.error('❌ [getFacturesStatsByFournisseurId] documents n\'est pas un tableau:', typeof documents);
            documents = [];
        }

        // Récupérer les statuts depuis la base de données
        const statutPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PAYÉ'
            )
        });
        const statutNonPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'NON PAYÉ'
            )
        });
        const statutPartiellementPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PARTIELLEMENT PAYÉ'
            )
        });

        const statutPayeId = statutPaye ? statutPaye.id : null;
        const statutNonPayeId = statutNonPaye ? statutNonPaye.id : null;
        const statutPartiellementPayeId = statutPartiellementPaye ? statutPartiellementPaye.id : null;

        console.log(`📊 [getFacturesStatsByFournisseurId] Statuts trouvés - Payé: ${statutPayeId}, Non payé: ${statutNonPayeId}, Partiellement payé: ${statutPartiellementPayeId}`);

        // Classer les documents selon leur statut_id réel
        let totalPaye = 0;
        let totalNonPaye = 0;
        let totalPartiellementPaye = 0;
        let nombrePaye = 0;
        let nombreNonPaye = 0;
        let nombrePartiellementPaye = 0;
        const idsPayees = [];
        const idsNonPayees = [];
        const idsPartiellementPayees = [];

        documents.forEach(doc => {
            const netPayer = parseFloat(doc.net_payer || 0);
            const statutId = doc.statut_id;

            console.log(`📊 [getFacturesStatsByFournisseurId] Document ID: ${doc.id}, ref_externe: ${doc.ref_externe}, net_payer: ${netPayer}, statut_id: ${statutId}`);

            if (statutId === statutPayeId) {
                // Payé
                totalPaye += netPayer;
                nombrePaye++;
                idsPayees.push({
                    id: doc.id,
                    ref_externe: doc.ref_externe,
                    net_payer: netPayer,
                    statut_id: statutId
                });
            } else if (statutId === statutNonPayeId) {
                // Non payé
                totalNonPaye += netPayer;
                nombreNonPaye++;
                idsNonPayees.push({
                    id: doc.id,
                    ref_externe: doc.ref_externe,
                    net_payer: netPayer,
                    statut_id: statutId
                });
            } else if (statutId === statutPartiellementPayeId) {
                // Partiellement payé
                totalPartiellementPaye += netPayer;
                nombrePartiellementPaye++;
                idsPartiellementPayees.push({
                    id: doc.id,
                    ref_externe: doc.ref_externe,
                    net_payer: netPayer,
                    statut_id: statutId
                });
            } else {
                // Statut non reconnu - ignorer ou logger
                console.log(`⚠️ [getFacturesStatsByFournisseurId] Document ${doc.id} a un statut_id ${statutId} non reconnu (Payé: ${statutPayeId}, Non payé: ${statutNonPayeId}, Partiellement payé: ${statutPartiellementPayeId})`);
            }
        });

        const responseData = {
            fournisseur_id: parseInt(fournisseur_id),
            factures_payees: {
                nombre: nombrePaye,
                montant_total: parseFloat(totalPaye.toFixed(2))
            },
            factures_non_payees: {
                nombre: nombreNonPaye,
                montant_total: parseFloat(totalNonPaye.toFixed(2))
            },
            factures_partiellement_payees: {
                nombre: nombrePartiellementPaye,
                montant_total: parseFloat(totalPartiellementPaye.toFixed(2))
            },
            total_factures: {
                nombre: documents.length,
                montant_total: parseFloat((totalPaye + totalNonPaye + totalPartiellementPaye).toFixed(2))
            }
        };

        // Ajouter les IDs des documents si nombre > 0
        if (nombrePaye > 0) {
            responseData.factures_payees.ids = idsPayees;
        }
        if (nombreNonPaye > 0) {
            responseData.factures_non_payees.ids = idsNonPayees;
        }
        if (nombrePartiellementPaye > 0) {
            responseData.factures_partiellement_payees.ids = idsPartiellementPayees;
        }

        res.status(200).json({
            success: true,
            message: `Statistiques des factures pour le fournisseur ${fournisseur_id}`,
            data: responseData
        });

    } catch (error) {
        console.error('❌ Erreur calcul statistiques factures par fournisseur_id:', error);
        console.error('❌ Stack trace:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du calcul des statistiques des factures',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

/**
 * Calculer les statistiques globales sur toutes les factures
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getFacturesStatsGlobales = async(req, res) => {
    try {
        // Récupérer les paramètres de filtrage depuis les query parameters
        const stationIdParam = req.query.station_id;
        const userIdParam = req.query.user_id;
        
        // Récupérer client_id depuis le body de la requête
        const clientIdParam = req.body?.client_id;
        
        // Valider et convertir les paramètres
        let stationId = null;
        let userId = null;
        let clientId = null;
        
        if (stationIdParam !== undefined && stationIdParam !== null && stationIdParam !== '') {
            stationId = parseInt(stationIdParam);
            if (isNaN(stationId) || stationId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Le paramètre station_id doit être un entier positif'
                });
            }
        }
        
        if (userIdParam !== undefined && userIdParam !== null && userIdParam !== '') {
            userId = parseInt(userIdParam);
            if (isNaN(userId) || userId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Le paramètre user_id doit être un entier positif'
                });
            }
        }
        
        // Valider et convertir client_id depuis le body
        if (clientIdParam !== undefined && clientIdParam !== null && clientIdParam !== '') {
            clientId = parseInt(clientIdParam);
            if (isNaN(clientId) || clientId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Le paramètre client_id dans le body doit être un entier positif'
                });
            }
        }

        console.log(`🔍 [getFacturesStatsGlobales] Calcul statistiques globales des factures`, {
            station_id: stationId,
            user_id: userId,
            client_id: clientId,
            filters_applied: {
                station_id: stationId !== null,
                user_id: userId !== null,
                client_id: clientId !== null
            }
        });

        // Construire les conditions WHERE dynamiquement
        const whereConditions = ["UPPER(TRIM(td.titre)) = 'FACTURE'"];
        const replacements = {};
        
        // Construire les JOINs nécessaires
        let joinClauses = [];
        
        // Ajouter le filtre station_id si fourni
        if (stationId !== null) {
            whereConditions.push("d.station_id = :stationId");
            replacements.stationId = stationId;
        }

        // Ajouter le filtre user_id si fourni
        if (userId !== null) {
            whereConditions.push("d.user_id = :userId");
            replacements.userId = userId;
        }
        
        // Ajouter le filtre client_id si fourni (nécessite une jointure avec clients_document)
        if (clientId !== null) {
            joinClauses.push(`
                INNER JOIN \`erp_document\`.clients_document cd ON cd.document_id = d.id 
                AND cd.client_id = :clientId
            `);
            replacements.clientId = clientId;
        }

        const whereClause = whereConditions.join(' AND ');
        const joinClause = joinClauses.join(' ');
        
        console.log(`📋 [getFacturesStatsGlobales] Clause WHERE: ${whereClause}`);
        console.log(`📋 [getFacturesStatsGlobales] JOIN clauses: ${joinClause}`);
        console.log(`📋 [getFacturesStatsGlobales] Replacements:`, replacements);

        // Récupérer toutes les factures avec leurs paiements depuis tresorerie
        let documents;
        try {
            documents = await sequelize.query(`
                SELECT 
                    d.id,
                    d.ref_externe,
                    d.total_ht,
                    d.total_ttc,
                    d.net_payer,
                    d.statut_id,
                    COALESCE(SUM(CASE 
                        WHEN t.document_id = d.id 
                        AND t.statut != 'annule' 
                        AND t.type_paiement = 'credit'
                        AND (t.depuis_avoir IS NULL OR CAST(t.depuis_avoir AS UNSIGNED) = 0)
                        AND t.document_id IS NOT NULL
                        AND (t.type_operation IS NULL OR t.type_operation != 'avance_espece')
                        THEN t.montant 
                        ELSE 0 
                    END), 0) as montant_paye
                FROM \`erp_document\`.documents d
                LEFT JOIN \`erp_document\`.type_documents td ON td.id = d.type_document_id
                LEFT JOIN \`erp_tresorerie\`.tresorerie t ON t.document_id = d.id
                ${joinClause}
                WHERE ${whereClause}
                GROUP BY d.id, d.ref_externe, d.total_ht, d.total_ttc, d.net_payer, d.statut_id
            `, {
                replacements: replacements,
                type: sequelize.QueryTypes.SELECT
            });
            
            console.log(`✅ [getFacturesStatsGlobales] Documents récupérés: ${documents ? documents.length : 0}`);
        } catch (queryError) {
            console.error('❌ [getFacturesStatsGlobales] Erreur lors de la requête SQL:', queryError);
            throw queryError;
        }

        // Vérifier que documents est un tableau
        if (!Array.isArray(documents)) {
            console.error('❌ [getFacturesStatsGlobales] documents n\'est pas un tableau:', typeof documents);
            documents = [];
        }

        // Récupérer les statuts depuis la base de données
        const statutPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PAYÉ'
            )
        });
        const statutNonPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'NON PAYÉ'
            )
        });
        const statutPartiellementPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PARTIELLEMENT PAYÉ'
            )
        });

        const statutPayeId = statutPaye ? statutPaye.id : null;
        const statutNonPayeId = statutNonPaye ? statutNonPaye.id : null;
        const statutPartiellementPayeId = statutPartiellementPaye ? statutPartiellementPaye.id : null;

        // Créer la liste des statuts autorisés
        const statutsAutorises = [];
        if (statutPayeId) statutsAutorises.push(statutPayeId);
        if (statutNonPayeId) statutsAutorises.push(statutNonPayeId);
        if (statutPartiellementPayeId) statutsAutorises.push(statutPartiellementPayeId);

        console.log(`📊 [getFacturesStatsGlobales] Statuts trouvés - Payé: ${statutPayeId}, Non payé: ${statutNonPayeId}, Partiellement payé: ${statutPartiellementPayeId}`);
        console.log(`📊 [getFacturesStatsGlobales] Statuts autorisés: [${statutsAutorises.join(', ')}]`);

        // Filtrer les documents pour n'inclure que ceux avec les statuts autorisés
        if (statutsAutorises.length > 0) {
            documents = documents.filter(doc => statutsAutorises.includes(doc.statut_id));
        } else {
            // Si aucun statut n'est trouvé, retourner des statistiques vides
            console.warn('⚠️ [getFacturesStatsGlobales] Aucun statut trouvé (Payé, Non payé, Partiellement payé)');
            documents = [];
        }

        // Calculer les totaux
        let totalHT = 0;
        let totalTTC = 0;
        let totalTTCFacturesPayees = 0;
        let totalTTCFacturesNonPayees = 0;
        let totalTTCFacturesPartiellementPayees = 0;
        let montantRestantFacturesPartiellementPayees = 0;
        let nombreFacturesPayees = 0;
        let nombreFacturesNonPayees = 0;
        let nombreFacturesPartiellementPayees = 0;

        documents.forEach(doc => {
            const totalHTDoc = parseFloat(doc.total_ht || 0);
            const totalTTCDoc = parseFloat(doc.total_ttc || 0);
            const netPayer = parseFloat(doc.net_payer || 0);
            const montantPaye = parseFloat(doc.montant_paye || 0);
            const statutId = doc.statut_id;

            // Ajouter aux totaux globaux
            totalHT += totalHTDoc;
            totalTTC += totalTTCDoc;

            // Classer selon le statut
            if (statutId === statutPayeId) {
                totalTTCFacturesPayees += totalTTCDoc;
                nombreFacturesPayees++;
            } else if (statutId === statutNonPayeId) {
                totalTTCFacturesNonPayees += totalTTCDoc;
                nombreFacturesNonPayees++;
            } else if (statutId === statutPartiellementPayeId) {
                totalTTCFacturesPartiellementPayees += totalTTCDoc;
                // Calculer le montant restant (net_payer - montant_paye)
                const montantRestant = Math.max(0, netPayer - montantPaye);
                montantRestantFacturesPartiellementPayees += montantRestant;
                nombreFacturesPartiellementPayees++;
            }
        });

        // Calculer le total des factures à payer (non payées + montant restant des partiellement payées)
        const totalFacturesAPayer = totalTTCFacturesNonPayees + montantRestantFacturesPartiellementPayees;

        // Construire le message avec les filtres appliqués
        let message = 'Statistiques globales des factures';
        const filtersApplied = {};
        
        // Ajouter les filtres appliqués dans la réponse
        if (stationId !== null) {
            filtersApplied.station_id = stationId;
            message += ` (station: ${stationId})`;
        }
        if (userId !== null) {
            filtersApplied.user_id = userId;
            message += ` (utilisateur: ${userId})`;
        }
        if (clientId !== null) {
            filtersApplied.client_id = clientId;
            message += ` (client: ${clientId})`;
        }

        res.status(200).json({
            success: true,
            message: message,
            data: {
                filters: Object.keys(filtersApplied).length > 0 ? filtersApplied : null,
                total_ht: parseFloat(totalHT.toFixed(2)),
                total_ttc: parseFloat(totalTTC.toFixed(2)),
                factures_payees: {
                    nombre: nombreFacturesPayees,
                    total_ttc: parseFloat(totalTTCFacturesPayees.toFixed(2))
                },
                factures_a_payer: {
                    nombre: nombreFacturesNonPayees + nombreFacturesPartiellementPayees,
                    total_ttc: parseFloat(totalFacturesAPayer.toFixed(2)),
                    detail: {
                        factures_non_payees: {
                            nombre: nombreFacturesNonPayees,
                            total_ttc: parseFloat(totalTTCFacturesNonPayees.toFixed(2))
                        },
                        montant_restant_factures_partiellement_payees: {
                            nombre: nombreFacturesPartiellementPayees,
                            montant_restant: parseFloat(montantRestantFacturesPartiellementPayees.toFixed(2))
                        }
                    }
                },
                factures_partiellement_payees: {
                    nombre: nombreFacturesPartiellementPayees,
                    total_ttc: parseFloat(totalTTCFacturesPartiellementPayees.toFixed(2)),
                    montant_restant: parseFloat(montantRestantFacturesPartiellementPayees.toFixed(2))
                },
                total_factures: documents.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur calcul statistiques globales factures:', error);
        console.error('❌ Stack trace:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du calcul des statistiques globales des factures',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

/**
 * Calculer les statistiques globales sur toutes les factures fournisseur
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getFacturesFournisseurStatsGlobales = async(req, res) => {
    try {
        console.log(`🔍 [getFacturesFournisseurStatsGlobales] Calcul statistiques globales des factures fournisseur`);

        // Récupérer toutes les factures fournisseur avec leurs paiements depuis tresorerie
        let documents;
        try {
            documents = await sequelize.query(`
                SELECT 
                    d.id,
                    d.ref_externe,
                    d.total_ht,
                    d.total_ttc,
                    d.net_payer,
                    d.statut_id,
                    COALESCE(SUM(CASE 
                        WHEN t.document_id = d.id 
                        AND t.statut != 'annule' 
                        AND t.type_paiement = 'credit'
                        AND (t.depuis_avoir IS NULL OR CAST(t.depuis_avoir AS UNSIGNED) = 0)
                        AND t.document_id IS NOT NULL
                        AND (t.type_operation IS NULL OR t.type_operation != 'avance_espece')
                        THEN t.montant 
                        ELSE 0 
                    END), 0) as montant_paye
                FROM \`erp_document\`.documents d
                LEFT JOIN \`erp_document\`.type_documents td ON td.id = d.type_document_id
                LEFT JOIN \`erp_tresorerie\`.tresorerie t ON t.document_id = d.id
                WHERE UPPER(TRIM(td.titre)) = 'FACTURE FOURNISSEUR'
                GROUP BY d.id, d.ref_externe, d.total_ht, d.total_ttc, d.net_payer, d.statut_id
            `, {
                type: sequelize.QueryTypes.SELECT
            });
            
            console.log(`✅ [getFacturesFournisseurStatsGlobales] Documents récupérés: ${documents ? documents.length : 0}`);
        } catch (queryError) {
            console.error('❌ [getFacturesFournisseurStatsGlobales] Erreur lors de la requête SQL:', queryError);
            throw queryError;
        }

        // Vérifier que documents est un tableau
        if (!Array.isArray(documents)) {
            console.error('❌ [getFacturesFournisseurStatsGlobales] documents n\'est pas un tableau:', typeof documents);
            documents = [];
        }

        // Récupérer les statuts depuis la base de données
        const statutPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PAYÉ'
            )
        });
        const statutNonPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'NON PAYÉ'
            )
        });
        const statutPartiellementPaye = await StatutDocument.findOne({
            where: sequelize.where(
                sequelize.fn('UPPER', sequelize.fn('TRIM', sequelize.col('titre'))),
                'PARTIELLEMENT PAYÉ'
            )
        });

        const statutPayeId = statutPaye ? statutPaye.id : null;
        const statutNonPayeId = statutNonPaye ? statutNonPaye.id : null;
        const statutPartiellementPayeId = statutPartiellementPaye ? statutPartiellementPaye.id : null;

        // Créer la liste des statuts autorisés
        const statutsAutorises = [];
        if (statutPayeId) statutsAutorises.push(statutPayeId);
        if (statutNonPayeId) statutsAutorises.push(statutNonPayeId);
        if (statutPartiellementPayeId) statutsAutorises.push(statutPartiellementPayeId);

        console.log(`📊 [getFacturesFournisseurStatsGlobales] Statuts trouvés - Payé: ${statutPayeId}, Non payé: ${statutNonPayeId}, Partiellement payé: ${statutPartiellementPayeId}`);
        console.log(`📊 [getFacturesFournisseurStatsGlobales] Statuts autorisés: [${statutsAutorises.join(', ')}]`);

        // Filtrer les documents pour n'inclure que ceux avec les statuts autorisés
        if (statutsAutorises.length > 0) {
            documents = documents.filter(doc => statutsAutorises.includes(doc.statut_id));
        } else {
            // Si aucun statut n'est trouvé, retourner des statistiques vides
            console.warn('⚠️ [getFacturesFournisseurStatsGlobales] Aucun statut trouvé (Payé, Non payé, Partiellement payé)');
            documents = [];
        }

        // Calculer les totaux
        let totalHT = 0;
        let totalTTC = 0;
        let totalTTCFacturesPayees = 0;
        let totalTTCFacturesNonPayees = 0;
        let totalTTCFacturesPartiellementPayees = 0;
        let montantRestantFacturesPartiellementPayees = 0;
        let nombreFacturesPayees = 0;
        let nombreFacturesNonPayees = 0;
        let nombreFacturesPartiellementPayees = 0;

        documents.forEach(doc => {
            const totalHTDoc = parseFloat(doc.total_ht || 0);
            const totalTTCDoc = parseFloat(doc.total_ttc || 0);
            const netPayer = parseFloat(doc.net_payer || 0);
            const montantPaye = parseFloat(doc.montant_paye || 0);
            const statutId = doc.statut_id;

            // Ajouter aux totaux globaux
            totalHT += totalHTDoc;
            totalTTC += totalTTCDoc;

            // Classer selon le statut
            if (statutId === statutPayeId) {
                totalTTCFacturesPayees += totalTTCDoc;
                nombreFacturesPayees++;
            } else if (statutId === statutNonPayeId) {
                totalTTCFacturesNonPayees += totalTTCDoc;
                nombreFacturesNonPayees++;
            } else if (statutId === statutPartiellementPayeId) {
                totalTTCFacturesPartiellementPayees += totalTTCDoc;
                // Calculer le montant restant (net_payer - montant_paye)
                const montantRestant = Math.max(0, netPayer - montantPaye);
                montantRestantFacturesPartiellementPayees += montantRestant;
                nombreFacturesPartiellementPayees++;
            }
        });

        // Calculer le total des factures à payer (non payées + montant restant des partiellement payées)
        const totalFacturesAPayer = totalTTCFacturesNonPayees + montantRestantFacturesPartiellementPayees;

        res.status(200).json({
            success: true,
            message: 'Statistiques globales des factures fournisseur',
            data: {
                total_ht: parseFloat(totalHT.toFixed(2)),
                total_ttc: parseFloat(totalTTC.toFixed(2)),
                factures_payees: {
                    nombre: nombreFacturesPayees,
                    total_ttc: parseFloat(totalTTCFacturesPayees.toFixed(2))
                },
                factures_a_payer: {
                    nombre: nombreFacturesNonPayees + nombreFacturesPartiellementPayees,
                    total_ttc: parseFloat(totalFacturesAPayer.toFixed(2)),
                    detail: {
                        factures_non_payees: {
                            nombre: nombreFacturesNonPayees,
                            total_ttc: parseFloat(totalTTCFacturesNonPayees.toFixed(2))
                        },
                        montant_restant_factures_partiellement_payees: {
                            nombre: nombreFacturesPartiellementPayees,
                            montant_restant: parseFloat(montantRestantFacturesPartiellementPayees.toFixed(2))
                        }
                    }
                },
                factures_partiellement_payees: {
                    nombre: nombreFacturesPartiellementPayees,
                    total_ttc: parseFloat(totalTTCFacturesPartiellementPayees.toFixed(2)),
                    montant_restant: parseFloat(montantRestantFacturesPartiellementPayees.toFixed(2))
                },
                total_factures: documents.length
            }
        });

    } catch (error) {
        console.error('❌ Erreur calcul statistiques globales factures fournisseur:', error);
        console.error('❌ Stack trace:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du calcul des statistiques globales des factures fournisseur',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

/**
 * Récupérer les documents par fournisseur_id, station_id et type_document_id
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByFournisseur = async(req, res) => {
    const fournisseurId = req.params.fournisseur_id;
    const stationId = req.params.station_id;
    const typeDocumentId = req.params.type_document_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Options de recherche
    const whereClause = {
        station_id: stationId,
        type_document_id: typeDocumentId
    };
    
    try {
        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Filtre par statut
        if (req.query.statut_id) {
            whereClause.statut_id = req.query.statut_id;
        }

        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents avec filtre par fournisseur_id via la table fornisseurs
        // Utiliser les associations Sequelize pour filtrer par fournisseur_id
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false },
                {
                    model: Fornisseur,
                    as: 'fornisseurs',
                    required: true,
                    where: {
                        fournisseur_id: parseInt(fournisseurId)
                    }
                }
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        res.status(200).json({
            success: true,
            message: `Documents du fournisseur ${fournisseurId}, station ${stationId} et type "${typeDocument.titre}" récupérés avec succès`,
            data: {
                fournisseur_id: fournisseurId,
                station_id: stationId,
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par fournisseur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par fournisseur',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * GET documents par fournisseur (ID métier), type_document_id — pagination.
 * statut_id optionnel (query ou segment d’URL /statut/:statut_id). station_id optionnel (query).
 */
const getDocumentsByFournisseurTypeAndStatut = async (req, res) => {
    const fournisseurId = parseInt(req.params.fournisseur_id, 10);
    const typeDocumentId = parseInt(req.params.type_document_id, 10);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
    const offset = (page - 1) * limit;

    const hasStatutInPath = req.params.statut_id !== undefined && req.params.statut_id !== '';
    const hasStatutInQuery =
        req.query.statut_id !== undefined && String(req.query.statut_id).trim() !== '';
    let statutId = null;
    if (hasStatutInPath) {
        statutId = parseInt(req.params.statut_id, 10);
    } else if (hasStatutInQuery) {
        statutId = parseInt(req.query.statut_id, 10);
    }
    if ((hasStatutInPath || hasStatutInQuery) && (!statutId || Number.isNaN(statutId))) {
        return res.status(400).json({ success: false, message: 'statut_id invalide' });
    }

    if (!fournisseurId || Number.isNaN(fournisseurId)) {
        return res.status(400).json({ success: false, message: 'fournisseur_id invalide' });
    }
    if (!typeDocumentId || Number.isNaN(typeDocumentId)) {
        return res.status(400).json({ success: false, message: 'type_document_id invalide' });
    }

    const whereClause = {
        type_document_id: typeDocumentId
    };
    if (statutId != null) {
        whereClause.statut_id = statutId;
    }

    if (req.query.station_id !== undefined && req.query.station_id !== null && String(req.query.station_id).trim() !== '') {
        const sid = parseInt(req.query.station_id, 10);
        if (Number.isNaN(sid)) {
            return res.status(400).json({ success: false, message: 'station_id invalide' });
        }
        whereClause.station_id = sid;
    }

    if (req.query.user_id) {
        whereClause.user_id = parseInt(req.query.user_id, 10);
    }
    if (req.query.date_from) {
        whereClause.date = { [Op.gte]: new Date(req.query.date_from) };
    }
    if (req.query.date_to) {
        whereClause.date = {
            ...whereClause.date,
            [Op.lte]: new Date(req.query.date_to)
        };
    }
    if (req.query.ref_externe) {
        whereClause.ref_externe = {
            [Op.like]: `%${req.query.ref_externe}%`
        };
    }

    try {
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({ success: false, message: 'Type de document non trouvé' });
        }

        let statutRow = null;
        if (statutId != null) {
            statutRow = await StatutDocument.findByPk(statutId);
            if (!statutRow) {
                return res.status(404).json({ success: false, message: 'Statut non trouvé' });
            }
        }

        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                {
                    model: LigneDocument,
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false },
                {
                    model: Fornisseur,
                    as: 'fornisseurs',
                    required: true,
                    where: { fournisseur_id: fournisseurId }
                }
            ],
            limit,
            offset,
            order: [['created_at', 'DESC']]
        });

        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);
        const totalPages = Math.ceil(count / limit) || 1;

        return res.status(200).json({
            success: true,
            message: 'Documents récupérés avec succès',
            data: {
                fournisseur_id: fournisseurId,
                type_document_id: typeDocumentId,
                statut_id: statutId,
                station_id: whereClause.station_id ?? null,
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                statut: statutRow
                    ? {
                        id: statutRow.id,
                        titre: statutRow.titre,
                        description: statutRow.description
                    }
                    : null,
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1,
                    nb_total_pages: totalPages
                }
            }
        });
    } catch (error) {
        console.error('❌ Erreur getDocumentsByFournisseurTypeAndStatut:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les documents par projet_id, station_id et type_document_id
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getDocumentsByProjet = async(req, res) => {
    const projetId = req.params.projet_id;
    const stationId = req.params.station_id;
    const typeDocumentId = req.params.type_document_id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Options de recherche
    const whereClause = {
        station_id: stationId,
        type_document_id: typeDocumentId
    };
    
    try {
        // Vérifier que le type de document existe
        const typeDocument = await TypeDocument.findByPk(typeDocumentId);
        if (!typeDocument) {
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Filtre par statut
        if (req.query.statut_id) {
            whereClause.statut_id = req.query.statut_id;
        }

        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence externe
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }

        // Récupérer les documents avec filtre par projet_id via la table projets
        const { count, rows: documents } = await Document.findAndCountAll({
            distinct: true,
            where: whereClause,
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                {
                    model: Projet,
                    as: 'projets',
                    required: true,
                    where: {
                        id: projetId
                    }
                },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
            ],
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);

        const totalPages = Math.ceil(count / limit);

        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);

        res.status(200).json({
            success: true,
            message: `Documents du projet ${projetId}, station ${stationId} et type "${typeDocument.titre}" récupérés avec succès`,
            data: {
                projet_id: projetId,
                station_id: stationId,
                type_document: {
                    id: typeDocument.id,
                    titre: typeDocument.titre,
                    description: typeDocument.description
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération documents par projet:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des documents par projet',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Mettre à jour uniquement le statut d'un document
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const updateDocumentStatut = async(req, res) => {
    try {
        const documentId = req.params.id;
        const { statut_id, station_id } = req.body;

        // Validation des champs obligatoires
        if (!statut_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'Les champs statut_id et station_id sont obligatoires'
            });
        }

        // Vérifier que le document existe
        const document = await Document.findByPk(documentId);
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document non trouvé'
            });
        }

        // Vérifier que le document appartient à la station fournie
        if (document.station_id !== parseInt(station_id)) {
            return res.status(403).json({
                success: false,
                message: 'Station incorrecte. Le document n\'appartient pas à cette station'
            });
        }

        // Sauvegarder l'ancien statut
        const ancienStatutId = document.statut_id;

        // Vérifier que le statut existe
        const statutDocument = await StatutDocument.findByPk(statut_id);
        if (!statutDocument) {
            return res.status(404).json({
                success: false,
                message: 'Statut de document non trouvé'
            });
        }

        // Mettre à jour uniquement le statut
        await document.update({
            statut_id
        });

        // Récupérer le document mis à jour avec toutes ses relations
        const documentUpdated = await Document.findByPk(documentId, {
            include: [
                { model: TypeDocument, as: 'typeDocument' },
                { model: StatutDocument, as: 'statut' },
                { model: ParametrageDoc, as: 'parametrage_doc' },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne' },
                        { model: Taxe, as: 'taxe', through: { attributes: [] } }
                    ]
                },
                { model: Projet, as: 'projets' },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises' },
                { model: CoordonneBancaire, as: 'coordonneesBancaires' }
            ]
        });

        // Enrichir le document avec clients et fournisseurs
        const documentEnrichi = await enrichDocumentWithClientAndFornisseur(documentUpdated);

        res.status(200).json({
            success: true,
            message: 'Statut du document mis à jour avec succès',
            data: {
                document: documentEnrichi,
                ancien_statut_id: ancienStatutId,
                nouveau_statut_id: statut_id,
                nouveau_statut: {
                    id: statutDocument.id,
                    titre: statutDocument.titre
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur mise à jour statut document:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du statut du document',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Mettre à jour uniquement le type d'un document
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const duplicateDocument = async(req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const documentId = req.params.document_id;
        const { type_document_id } = req.body;

        // Validation des champs obligatoires
        if (!type_document_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le champ type_document_id est obligatoire'
            });
        }

        // Récupérer le document original avec toutes ses relations (sans entrepot pour éviter DEFINER)
        const documentOriginal = await Document.findByPk(documentId, {
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Projet, as: 'projets', required: false },
                INCLUDE_CHAMPS_AJOUTES,
                { model: Entreprise, as: 'entreprises', required: false },
                { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
            ],
            transaction
        });

        if (!documentOriginal) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Document non trouvé'
            });
        }

        // Récupérer le statut du document original pour vérification
        const statutOriginal = documentOriginal.statut || await StatutDocument.findByPk(documentOriginal.statut_id, { transaction });
        if (!statutOriginal) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Statut du document original non trouvé'
            });
        }

        // Vérifier que le document original n'est pas "Annulé" ou "Brouillon"
        const statutTitre = statutOriginal.titre || (statutOriginal.toJSON ? statutOriginal.toJSON().titre : null);
        if (statutTitre && (statutTitre.toLowerCase() === 'annulé' || statutTitre.toLowerCase() === 'brouillon')) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: `Impossible de dupliquer un document avec le statut "${statutTitre}". Seuls les documents avec un statut valide peuvent être dupliqués.`
            });
        }

        // Vérifier que le nouveau type de document existe
        const nouveauTypeDocument = await TypeDocument.findByPk(type_document_id, { transaction });
        if (!nouveauTypeDocument) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Type de document non trouvé'
            });
        }

        // Rechercher le statut "créé" ou "En attente" pour le nouveau document
        // Utiliser une requête SQL directe pour une recherche insensible à la casse
        const statutsCree = await sequelize.query(`
            SELECT * FROM statut_documents 
            WHERE LOWER(titre) = LOWER('créé') 
            LIMIT 1
        `, {
            type: sequelize.QueryTypes.SELECT,
            transaction
        });

        let statutCree = null;
        if (statutsCree && Array.isArray(statutsCree) && statutsCree.length > 0) {
            statutCree = await StatutDocument.findByPk(statutsCree[0].id, { transaction });
        }

        // Si "créé" n'existe pas, chercher "En attente"
        if (!statutCree) {
            const statutsEnAttente = await sequelize.query(`
                SELECT * FROM statut_documents 
                WHERE LOWER(titre) = LOWER('en attente') 
                LIMIT 1
            `, {
                type: sequelize.QueryTypes.SELECT,
                transaction
            });

            if (statutsEnAttente && Array.isArray(statutsEnAttente) && statutsEnAttente.length > 0) {
                statutCree = await StatutDocument.findByPk(statutsEnAttente[0].id, { transaction });
            }
        }

        // Si aucun statut approprié n'est trouvé, retourner une erreur
        if (!statutCree) {
            await transaction.rollback();
            return res.status(500).json({
                success: false,
                message: 'Statut "créé" ou "En attente" non trouvé. Veuillez créer ce statut dans la base de données.'
            });
        }

        // Sauvegarder le type initial (type du document original)
        const typeInitial = documentOriginal.type_document_id;

        // Générer une nouvelle référence externe selon le modèle configuré
        // Pour la duplication, on génère toujours une nouvelle référence
        // Utiliser le même modèle que le document original s'il existe
        const originalModelType = documentOriginal.reference_model_type || null;
        const refResult = await generateRefExterne(transaction, originalModelType, type_document_id, documentOriginal.station_id, documentOriginal.user_id);
        const refExterne = refResult.refExterne;
        const modelTypeUsed = refResult.modelType;

        // Créer le nouveau document (dupliqué) avec le nouveau type et le statut "créé"
        const nouveauDocument = await Document.create({
            ref_externe: refExterne,
            reference_model_type: modelTypeUsed,
            date: documentOriginal.date,
            date_livraison: documentOriginal.date_livraison,
            note: documentOriginal.note,
            timbre_fiscal: documentOriginal.timbre_fiscal,
            user_id: documentOriginal.user_id,
            station_id: documentOriginal.station_id,
            entrepot_id: documentOriginal.entrepot_id,
            type_document_id: type_document_id, // Nouveau type
            statut_id: statutCree.id, // Statut "créé" pour le nouveau document
            type_initial: typeInitial, // Type initial du document original
            document_original_id: documentOriginal.id, // ID du document original
            hidden_client_fields: documentOriginal.hidden_client_fields,
            hidden_fournisseur_fields: documentOriginal.hidden_fournisseur_fields,
            total_ht: documentOriginal.total_ht,
            total_tva: documentOriginal.total_tva,
            total_ttc: documentOriginal.total_ttc,
            net_payer: documentOriginal.net_payer
        }, { transaction });

        // Dupliquer le parametrage_doc si il existe
        if (documentOriginal.parametrage_doc) {
            await ParametrageDoc.create({
                document_id: nouveauDocument.id,
                date_echeance: documentOriginal.parametrage_doc.date_echeance,
                nbr_date: documentOriginal.parametrage_doc.nbr_date,
                color: documentOriginal.parametrage_doc.color,
                label: documentOriginal.parametrage_doc.label,
                aff_montant_ttc: documentOriginal.parametrage_doc.aff_montant_ttc,
                aff_code_bar: documentOriginal.parametrage_doc.aff_code_bar,
                aff_date_echeance: documentOriginal.parametrage_doc.aff_date_echeance,
                aff_date_liv: documentOriginal.parametrage_doc.aff_date_liv,
                aff_montant_total: documentOriginal.parametrage_doc.aff_montant_total,
                aff_coordonnees: documentOriginal.parametrage_doc.aff_coordonnees,
                reference: documentOriginal.parametrage_doc.reference,
                quantite: documentOriginal.parametrage_doc.quantite,
                unite: documentOriginal.parametrage_doc.unite,
                prix_unitaire: documentOriginal.parametrage_doc.prix_unitaire,
                tva: documentOriginal.parametrage_doc.tva,
                remise: documentOriginal.parametrage_doc.remise
            }, { transaction });
        }

        // Dupliquer les lignes du document
        const lignesDupliquees = [];
        for (const ligne of documentOriginal.lignesDocument || []) {
            // taxe : copier depuis la ligne originale ou récupérer depuis le produit
            let taxeArrayDup = Array.isArray(ligne.taxe) && ligne.taxe.length > 0
                ? ligne.taxe.map(t => ({ taxe_id: t.taxes_id ?? t.taxe_id ?? t.id, nom: t.nom ?? null, label: t.label ?? null }))
                : [];
            if (taxeArrayDup.length === 0 && ligne.product_id) {
                const fromProduct = await getTaxesByProductId(ligne.product_id);
                taxeArrayDup = fromProduct.map(t => ({ taxe_id: t.taxes_id ?? t.id, nom: t.nom ?? null, label: t.label ?? null }));
            }
            console.log(`🔍 [duplication] taxe pour ligne product_id: ${ligne.product_id}, ${taxeArrayDup.length} taxe(s)`);

            // Récupérer la description du produit si product_id est fourni
            let productDescription = ligne.description || null;
            if (ligne.product_id && !productDescription) {
                productDescription = await getProductDescription(ligne.product_id);
            }

            // Récupérer TOUJOURS la référence interne (ref_interne) du produit si product_id est fourni
            let productReference = null;
            if (ligne.product_id) {
                console.log(`🔍 Récupération de ref_interne pour produit ${ligne.product_id} (duplication)...`);
                
                try {
                    let productFoundViaSequelize = false;
                    try {
                        const { Product } = require('../../products/models');
                        const product = await Product.findByPk(ligne.product_id, {
                            attributes: ['id', 'ref_interne']
                        });
                        
                        if (product) {
                            const productData = product.toJSON ? product.toJSON() : product;
                            productReference = productData.ref_interne || null;
                            productFoundViaSequelize = true;
                            if (productReference) {
                                console.log(`✅ ref_interne récupéré via Sequelize (duplication): ${productReference}`);
                            }
                        }
                    } catch (sequelizeError) {
                        console.warn(`⚠️ Erreur Sequelize (duplication), tentative SQL:`, sequelizeError.message);
                    }
                    
                    // Essayer SQL si Sequelize n'a pas trouvé ou si ref_interne est null
                    if (!productFoundViaSequelize || !productReference) {
                        const [dbResults] = await sequelize.query(`
                            SELECT DISTINCT TABLE_SCHEMA 
                            FROM information_schema.TABLES 
                            WHERE TABLE_NAME = 'products'
                        `);
                        
                        if (dbResults && dbResults.length > 0) {
                            for (const dbResult of dbResults) {
                                const productsDb = dbResult.TABLE_SCHEMA;
                                try {
                                    const productResults = await sequelize.query(`
                                        SELECT ref_interne FROM \`${productsDb}\`.products WHERE id = :productId LIMIT 1
                                    `, {
                                        replacements: { productId: parseInt(ligne.product_id) },
                                        type: sequelize.QueryTypes.SELECT
                                    });
                                    
                                    if (productResults && Array.isArray(productResults) && productResults.length > 0) {
                                        const refInterne = productResults[0].ref_interne || null;
                                        if (refInterne) {
                                            productReference = refInterne;
                                            console.log(`✅ ref_interne récupéré via SQL depuis ${productsDb} (duplication): ${productReference}`);
                                            break;
                                        }
                                    }
                                } catch (dbError) {
                                    continue;
                                }
                            }
                        }
                    }
                } catch (err) {
                    console.error(`❌ Erreur lors de la récupération de ref_interne (duplication):`, err.message);
                }
            }

            const pfDup = buildLigneDocumentProduitFields(ligne, productReference);
            const ligneDupliquee = await LigneDocument.create({
                libelle: ligne.libelle,
                description: productDescription,
                qnt: ligne.qnt,
                prix_ht: ligne.prix_ht,
                remise: ligne.remise,
                tva: ligne.tva,
                product_id: ligne.product_id,
                reference: pfDup.reference,
                ref_interne: pfDup.ref_interne,
                code_bar: pfDup.code_bar,
                couleur: pfDup.couleur,
                taille: pfDup.taille,
                document_id: nouveauDocument.id,
                // Préserver les totaux de la ligne originale si disponibles
                total_ht: ligne.total_ht !== undefined ? parseFloat(ligne.total_ht) : undefined,
                total_ttc: ligne.total_ttc !== undefined ? parseFloat(ligne.total_ttc) : undefined,
                // Préserver prix_vente et prix_achat de la ligne originale si disponibles
                prix_vente: ligne.prix_vente !== undefined && ligne.prix_vente !== null ? parseFloat(ligne.prix_vente) : undefined,
                prix_achat: ligne.prix_achat !== undefined && ligne.prix_achat !== null ? parseFloat(ligne.prix_achat) : undefined
            }, { transaction });

            // Associer les taxes à la ligne dupliquée (table taxe + lignes_document_taxe)
            await attachTaxesToLigne(ligneDupliquee.id, taxeArrayDup, transaction);

            // Dupliquer les ajout_ligne associés
            if (ligne.ajout_ligne && ligne.ajout_ligne.length > 0) {
                for (const ajoutLigne of ligne.ajout_ligne) {
                    await AjoutLigne.create({
                        contenu_text: ajoutLigne.contenu_text,
                        rubrique: ajoutLigne.rubrique,
                        separateur: ajoutLigne.separateur,
                        sous_total: ajoutLigne.sous_total,
                        order: ajoutLigne.order,
                        ligne_document_id: ligneDupliquee.id
                    }, { transaction });
                }
            }

            lignesDupliquees.push(ligneDupliquee);
        }

        // Dupliquer les projets
        const projetsDupliques = [];
        for (const projet of documentOriginal.projets || []) {
            const projetDuplique = await Projet.create({
                id_projet: projet.id_projet,
                titre: projet.titre,
                description: projet.description,
                document_id: nouveauDocument.id
            }, { transaction });
            projetsDupliques.push(projetDuplique);
        }

        const champsOriginaux = documentOriginal.champs_ajoutes || [];
        for (const champ of champsOriginaux) {
            await ChampAjoute.create(
                {
                    document_id: nouveauDocument.id,
                    nom: champ.nom,
                    valeur: champ.valeur,
                    ordre: champ.ordre != null ? champ.ordre : 0
                },
                { transaction }
            );
        }

        // Dupliquer les entreprises
        const entreprisesDupliquees = [];
        for (const entreprise of documentOriginal.entreprises || []) {
            const entrepriseDupliquee = await Entreprise.create({
                nom_entreprise: entreprise.nom_entreprise,
                adresse: entreprise.adresse,
                matricule_fiscale: entreprise.matricule_fiscale,
                telephone: entreprise.telephone,
                email: entreprise.email,
                document_id: nouveauDocument.id
            }, { transaction });
            entreprisesDupliquees.push(entrepriseDupliquee);
        }

        // Dupliquer les coordonnées bancaires
        const coordonneesDupliquees = [];
        for (const coordonnee of documentOriginal.coordonneesBancaires || []) {
            const coordonneeDupliquee = await CoordonneBancaire.create({
                nom: coordonnee.nom,
                rib: coordonnee.rib,
                banque: coordonnee.banque,
                agence: coordonnee.agence,
                document_id: nouveauDocument.id
            }, { transaction });
            coordonneesDupliquees.push(coordonneeDupliquee);
        }

        // Dupliquer le client si il existe
        const clientOriginal = await Client.findOne({ where: { document_id: documentId }, transaction });
        let clientDuplique = null;
        if (clientOriginal) {
            // Générer un nouvel identifiant_unique pour éviter les conflits
            let nouvelIdentifiantUnique = null;
            if (clientOriginal.identifiant_unique) {
                const timestamp = Date.now().toString().slice(-6);
                const baseIdentifiant = clientOriginal.identifiant_unique.substring(0, 240);
                nouvelIdentifiantUnique = `${baseIdentifiant}-${timestamp}`;
            }

            try {
                clientDuplique = await Client.create({
                    nom_client: clientOriginal.nom_client,
                    identifiant_unique: nouvelIdentifiantUnique,
                    adresse: clientOriginal.adresse,
                    email: clientOriginal.email,
                    telephone: clientOriginal.telephone,
                    document_id: nouveauDocument.id,
                    client_id: clientOriginal.client_id
                }, { transaction });
            } catch (error) {
                // Si l'identifiant généré existe encore, générer un autre
                if (error.name === 'SequelizeUniqueConstraintError' && error.fields && error.fields.identifiant_unique) {
                    const timestamp = Date.now().toString().slice(-6);
                    const randomSuffix = Math.floor(Math.random() * 1000);
                    const baseIdentifiant = clientOriginal.identifiant_unique ? clientOriginal.identifiant_unique.substring(0, 230) : 'CLI';
                    nouvelIdentifiantUnique = `${baseIdentifiant}-${timestamp}-${randomSuffix}`;
                    
                    clientDuplique = await Client.create({
                        nom_client: clientOriginal.nom_client,
                        identifiant_unique: nouvelIdentifiantUnique,
                        adresse: clientOriginal.adresse,
                        email: clientOriginal.email,
                        telephone: clientOriginal.telephone,
                        document_id: nouveauDocument.id,
                        client_id: clientOriginal.client_id
                    }, { transaction });
                } else {
                    throw error;
                }
            }
        }

        // Dupliquer le fournisseur si il existe
        const fornisseurOriginal = await Fornisseur.findOne({ where: { document_id: documentId }, transaction });
        let fornisseurDuplique = null;
        if (fornisseurOriginal) {
            fornisseurDuplique = await Fornisseur.create({
                nom_entreprise: fornisseurOriginal.nom_entreprise,
                numero_identification_fiscale: fornisseurOriginal.numero_identification_fiscale,
                responsable: fornisseurOriginal.responsable,
                phone: fornisseurOriginal.phone,
                adresse: fornisseurOriginal.adresse,
                email: fornisseurOriginal.email,
                document_id: nouveauDocument.id,
                fournisseur_id: fornisseurOriginal.fournisseur_id
            }, { transaction });
        }

        // Valider la transaction
        await transaction.commit();

        // Récupérer le nouveau document avec toutes ses relations (sans entrepot pour éviter DEFINER)
        let documentComplet = null;
        try {
            documentComplet = await Document.findByPk(nouveauDocument.id, {
                include: [
                    { model: TypeDocument, as: 'typeDocument', required: false },
                    { model: StatutDocument, as: 'statut', required: false },
                    { model: ParametrageDoc, as: 'parametrage_doc', required: false },
                    { 
                        model: LigneDocument, 
                        as: 'lignesDocument',
                        required: false,
                        include: [
                            { model: AjoutLigne, as: 'ajout_ligne', required: false },
                            { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                        ]
                    },
                    { model: Projet, as: 'projets', required: false },
                    INCLUDE_CHAMPS_AJOUTES,
                    { model: Entreprise, as: 'entreprises', required: false },
                    { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
                    // Note: entrepot retiré car cause des erreurs DEFINER (table dans erp_stocks)
                ]
            });
        } catch (fetchError) {
            console.error('❌ Erreur lors de la récupération du document:', fetchError);
            documentComplet = await Document.findByPk(nouveauDocument.id);
        }

        // Charger l'entrepot séparément si nécessaire (évite les erreurs DEFINER)
        if (documentComplet) {
            const docJson = documentComplet.toJSON ? documentComplet.toJSON() : documentComplet;
            if (docJson.entrepot_id) {
                try {
                    const entrepot = await Entrepot.findByPk(docJson.entrepot_id);
                    if (entrepot) {
                        docJson.entrepot = entrepot.toJSON ? entrepot.toJSON() : entrepot;
                    }
                } catch (err) {
                    // Ignorer silencieusement les erreurs "table doesn't exist" (table dans erp_stocks)
                    if (err.message && !err.message.includes("doesn't exist")) {
                        console.warn(`⚠️ Impossible de charger l'entrepot ${docJson.entrepot_id}:`, err.message);
                    }
                }
            }
            documentComplet = docJson;
        }

        // Enrichir le document avec clients et fournisseurs
        const documentEnrichi = await enrichDocumentWithClientAndFornisseur(documentComplet);

        res.status(201).json({
            success: true,
            message: 'Document dupliqué avec succès',
            data: {
                document: documentEnrichi,
                document_original_id: documentId,
                type_initial: typeInitial,
                nouveau_type_document_id: type_document_id,
                nouveau_type_document: {
                    id: nouveauTypeDocument.id,
                    titre: nouveauTypeDocument.titre
                }
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur duplication document:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la duplication du document',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * API de filtrage flexible des documents selon des attributs sélectionnés
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * 
 * Query parameters disponibles:
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * 
 * Filtres sur le document:
 * - id: ID du document (exact)
 * - ref_externe: Référence externe (recherche partielle)
 * - station_id: ID de la station
 * - type_document_id: ID du type de document
 * - statut_id: ID du statut
 * - user_id: ID de l'utilisateur
 * - entrepot_id: ID de l'entrepôt
 * - type_initial: Type initial du document
 * 
 * Filtres de date:
 * - date_from: Date de début (YYYY-MM-DD)
 * - date_to: Date de fin (YYYY-MM-DD)
 * - date_livraison_from: Date de livraison de début (YYYY-MM-DD)
 * - date_livraison_to: Date de livraison de fin (YYYY-MM-DD)
 * 
 * Filtres de montant:
 * - total_ht_min: Montant HT minimum
 * - total_ht_max: Montant HT maximum
 * - total_ttc_min: Montant TTC minimum
 * - total_ttc_max: Montant TTC maximum
 * - net_payer_min: Net à payer minimum
 * - net_payer_max: Net à payer maximum
 * 
 * Filtres sur les relations:
 * - client_id: ID du client
 * - fournisseur_id: ID du fournisseur
 * - projet_id: ID du projet
 * 
 * Recherche textuelle:
 * - search: Recherche dans ref_externe et note
 * - note: Recherche dans la note (recherche partielle)
 * 
 * Tri:
 * - sort_by: Champ de tri (date, ref_externe, total_ttc, created_at, etc.)
 * - sort_order: Ordre de tri (ASC ou DESC, défaut: DESC)
 * 
 * Exemple: GET /api/documents/filter?station_id=8&type_document_id=7&statut_id=1&date_from=2024-01-01&total_ttc_min=100&sort_by=date&sort_order=DESC
 */
const filterDocuments = async(req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Construire la clause WHERE dynamiquement
    const whereClause = {};
    const includeOptions = [];
    
    try {
        // ============================================
        // FILTRES SUR LES ATTRIBUTS DU DOCUMENT
        // ============================================
        
        // Filtre par ID (exact)
        if (req.query.id) {
            whereClause.id = parseInt(req.query.id);
        }
        
        // Filtre par station_id
        if (req.query.station_id) {
            whereClause.station_id = parseInt(req.query.station_id);
        }
        
        // Filtre par type_document_id
        if (req.query.type_document_id) {
            whereClause.type_document_id = parseInt(req.query.type_document_id);
        }
        
        // Filtre par statut_id
        if (req.query.statut_id) {
            whereClause.statut_id = parseInt(req.query.statut_id);
        }
        
        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = parseInt(req.query.user_id);
        }
        
        // Filtre par entrepot_id
        if (req.query.entrepot_id) {
            whereClause.entrepot_id = parseInt(req.query.entrepot_id);
        }
        
        // Filtre par type_initial
        if (req.query.type_initial !== undefined) {
            whereClause.type_initial = req.query.type_initial === 'null' ? null : parseInt(req.query.type_initial);
        }
        
        // Recherche par référence externe (recherche partielle)
        if (req.query.ref_externe) {
            whereClause.ref_externe = {
                [Op.like]: `%${req.query.ref_externe}%`
            };
        }
        
        // Recherche dans la note (recherche partielle)
        if (req.query.note) {
            whereClause.note = {
                [Op.like]: `%${req.query.note}%`
            };
        }
        
        // Recherche générale (ref_externe et note)
        if (req.query.search) {
            whereClause[Op.or] = [
                { ref_externe: { [Op.like]: `%${req.query.search}%` } },
                { note: { [Op.like]: `%${req.query.search}%` } }
            ];
        }
        
        // ============================================
        // FILTRES DE DATE
        // ============================================
        
        // Filtre par date (from)
        if (req.query.date_from) {
            whereClause.date = {
                ...whereClause.date,
                [Op.gte]: new Date(req.query.date_from)
            };
        }
        
        // Filtre par date (to)
        if (req.query.date_to) {
            whereClause.date = {
                ...whereClause.date,
                [Op.lte]: new Date(req.query.date_to)
            };
        }
        
        // Filtre par date_livraison (from)
        if (req.query.date_livraison_from) {
            whereClause.date_livraison = {
                ...whereClause.date_livraison,
                [Op.gte]: new Date(req.query.date_livraison_from)
            };
        }
        
        // Filtre par date_livraison (to)
        if (req.query.date_livraison_to) {
            whereClause.date_livraison = {
                ...whereClause.date_livraison,
                [Op.lte]: new Date(req.query.date_livraison_to)
            };
        }
        
        // ============================================
        // FILTRES DE MONTANT
        // ============================================
        
        // Filtre par total_ht (min et max)
        if (req.query.total_ht_min || req.query.total_ht_max) {
            whereClause.total_ht = {};
            if (req.query.total_ht_min) {
                whereClause.total_ht[Op.gte] = parseFloat(req.query.total_ht_min);
            }
            if (req.query.total_ht_max) {
                whereClause.total_ht[Op.lte] = parseFloat(req.query.total_ht_max);
            }
        }
        
        // Filtre par total_ttc (min et max)
        if (req.query.total_ttc_min || req.query.total_ttc_max) {
            whereClause.total_ttc = {};
            if (req.query.total_ttc_min) {
                whereClause.total_ttc[Op.gte] = parseFloat(req.query.total_ttc_min);
            }
            if (req.query.total_ttc_max) {
                whereClause.total_ttc[Op.lte] = parseFloat(req.query.total_ttc_max);
            }
        }
        
        // Filtre par net_payer (min et max)
        if (req.query.net_payer_min || req.query.net_payer_max) {
            whereClause.net_payer = {};
            if (req.query.net_payer_min) {
                whereClause.net_payer[Op.gte] = parseFloat(req.query.net_payer_min);
            }
            if (req.query.net_payer_max) {
                whereClause.net_payer[Op.lte] = parseFloat(req.query.net_payer_max);
            }
        }
        
        // ============================================
        // INCLUSIONS PAR DÉFAUT
        // ============================================
        
        includeOptions.push(
            { model: TypeDocument, as: 'typeDocument', required: false },
            { model: StatutDocument, as: 'statut', required: false },
            { model: ParametrageDoc, as: 'parametrage_doc', required: false },
            { 
                model: LigneDocument, 
                as: 'lignesDocument',
                required: false,
                include: [
                    { model: AjoutLigne, as: 'ajout_ligne', required: false }
                ]
            },
            { model: Projet, as: 'projets', required: false },
            INCLUDE_CHAMPS_AJOUTES,
            { model: Entreprise, as: 'entreprises', required: false },
            { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
        );
        
        // ============================================
        // FILTRES SUR LES RELATIONS
        // ============================================
        
        // Filtre par client_id
        if (req.query.client_id) {
            includeOptions.push({
                model: Client,
                as: 'clients',
                required: true,
                where: {
                    client_id: parseInt(req.query.client_id)
                }
            });
        } else {
            // Inclure les clients même si pas de filtre
            includeOptions.push({
                model: Client,
                as: 'clients',
                required: false
            });
        }
        
        // Filtre par fournisseur_id
        if (req.query.fournisseur_id) {
            includeOptions.push({
                model: Fornisseur,
                as: 'fornisseurs',
                required: true,
                where: {
                    fournisseur_id: parseInt(req.query.fournisseur_id)
                }
            });
        } else {
            // Inclure les fournisseurs même si pas de filtre
            includeOptions.push({
                model: Fornisseur,
                as: 'fornisseurs',
                required: false
            });
        }
        
        // Filtre par projet_id (utilise l'ID primaire du projet)
        if (req.query.projet_id) {
            includeOptions.push({
                model: Projet,
                as: 'projets',
                required: true,
                where: {
                    id: parseInt(req.query.projet_id)
                }
            });
        }
        
        // ============================================
        // TRI
        // ============================================
        
        const sortBy = req.query.sort_by || 'created_at';
        const sortOrder = (req.query.sort_order && req.query.sort_order.toUpperCase() === 'ASC') ? 'ASC' : 'DESC';
        
        // Valider le champ de tri
        const allowedSortFields = [
            'id', 'ref_externe', 'date', 'date_livraison', 
            'total_ht', 'total_tva', 'total_ttc', 'timbre_fiscal', 'net_payer',
            'created_at', 'updated_at'
        ];
        
        const orderBy = allowedSortFields.includes(sortBy) 
            ? [[sortBy, sortOrder]]
            : [['created_at', 'DESC']];
        
        // ============================================
        // EXÉCUTION DE LA REQUÊTE
        // ============================================
        
        const { count, rows: documents } = await findAndCountAllWithDefinerFallback({
            distinct: true,
            where: whereClause,
            include: includeOptions,
            limit,
            offset,
            order: orderBy
        });
        
        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
        
        const totalPages = Math.ceil(count / limit);
        
        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);
        
        // Construire la réponse avec les filtres appliqués
        const filtersApplied = {};
        Object.keys(req.query).forEach(key => {
            if (key !== 'page' && key !== 'limit' && key !== 'sort_by' && key !== 'sort_order') {
                filtersApplied[key] = req.query[key];
            }
        });
        
        res.status(200).json({
            success: true,
            message: 'Documents filtrés récupérés avec succès',
            data: {
                filters_applied: filtersApplied,
                sort: {
                    sort_by: sortBy,
                    sort_order: sortOrder
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Erreur filtrage documents:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du filtrage des documents',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur',
            details: process.env.NODE_ENV === 'development' ? {
                message: error.message,
                stack: error.stack
            } : undefined
        });
    }
};

/**
 * API de filtrage des documents selon client_id, projet_id, statut_id, date_creation, type_document_id et station_id
 * Tous les paramètres sont optionnels (peuvent être null)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * 
 * Query parameters (tous optionnels):
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - client_id: ID du client (optionnel)
 * - projet_id: ID du projet (optionnel)
 * - statut_id: ID du statut (optionnel)
 * - date_creation: Date de création (YYYY-MM-DD) (optionnel)
 * - type_document_id: ID du type de document (optionnel)
 * - station_id: ID de la station (optionnel)
 * - sort_by: Champ de tri (date, ref_externe, total_ttc, created_at, etc.) (défaut: created_at)
 * - sort_order: Ordre de tri (ASC ou DESC, défaut: DESC)
 * 
 * Exemple: GET /api/documents/filter/client?client_id=178&station_id=8&type_document_id=7&statut_id=1&date_creation=2024-01-01
 */
const filterDocumentsByClient = async(req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Construire la clause WHERE dynamiquement
    const whereClause = {};
    const includeOptions = [];
    
    try {
        // ============================================
        // FILTRES SUR LES ATTRIBUTS DU DOCUMENT
        // ============================================
        
        // Filtre par station_id (optionnel)
        if (req.query.station_id) {
            whereClause.station_id = parseInt(req.query.station_id);
        }
        
        // Filtre par type_document_id (optionnel)
        if (req.query.type_document_id) {
            whereClause.type_document_id = parseInt(req.query.type_document_id);
        }
        
        // Filtre par statut_id (optionnel)
        if (req.query.statut_id) {
            whereClause.statut_id = parseInt(req.query.statut_id);
        }
        
        // Filtre par date_creation (optionnel)
        if (req.query.date_creation) {
            const dateCreation = new Date(req.query.date_creation);
            // Créer une plage pour la journée complète
            const dateStart = new Date(dateCreation);
            dateStart.setHours(0, 0, 0, 0);
            const dateEnd = new Date(dateCreation);
            dateEnd.setHours(23, 59, 59, 999);
            
            whereClause.created_at = {
                [Op.between]: [dateStart, dateEnd]
            };
        }
        
        // ============================================
        // INCLUSIONS PAR DÉFAUT
        // ============================================
        
        includeOptions.push(
            { model: TypeDocument, as: 'typeDocument', required: false },
            { model: StatutDocument, as: 'statut', required: false },
            { model: ParametrageDoc, as: 'parametrage_doc', required: false },
            { 
                model: LigneDocument, 
                as: 'lignesDocument',
                required: false,
                include: [
                    { model: AjoutLigne, as: 'ajout_ligne', required: false }
                ]
            },
            { model: Projet, as: 'projets', required: false },
            INCLUDE_CHAMPS_AJOUTES,
            { model: Entreprise, as: 'entreprises', required: false },
            { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
        );
        
        // ============================================
        // FILTRES SUR LES RELATIONS
        // ============================================
        
        // Filtre par client_id (optionnel)
        if (req.query.client_id) {
            includeOptions.push({
                model: Client,
                as: 'clients',
                required: true,
                where: {
                    client_id: parseInt(req.query.client_id)
                }
            });
        } else {
            // Inclure les clients même si pas de filtre
            includeOptions.push({
                model: Client,
                as: 'clients',
                required: false
            });
        }
        
        // Filtre par projet_id (optionnel)
        if (req.query.projet_id) {
            includeOptions.push({
                model: Projet,
                as: 'projets',
                required: true,
                where: {
                    id: parseInt(req.query.projet_id)
                }
            });
        }
        
        // Inclure les fournisseurs même si pas de filtre
        includeOptions.push({
            model: Fornisseur,
            as: 'fornisseurs',
            required: false
        });
        
        // ============================================
        // TRI
        // ============================================
        
        const sortBy = req.query.sort_by || 'created_at';
        const sortOrder = (req.query.sort_order && req.query.sort_order.toUpperCase() === 'ASC') ? 'ASC' : 'DESC';
        
        // Valider le champ de tri
        const allowedSortFields = [
            'id', 'ref_externe', 'date', 'date_livraison', 
            'total_ht', 'total_tva', 'total_ttc', 'timbre_fiscal', 'net_payer',
            'created_at', 'updated_at'
        ];
        
        const orderBy = allowedSortFields.includes(sortBy) 
            ? [[sortBy, sortOrder]]
            : [['created_at', 'DESC']];
        
        // ============================================
        // EXÉCUTION DE LA REQUÊTE
        // ============================================
        
        const { count, rows: documents } = await findAndCountAllWithDefinerFallback({
            distinct: true,
            where: whereClause,
            include: includeOptions,
            limit,
            offset,
            order: orderBy
        });
        
        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
        
        const totalPages = Math.ceil(count / limit);
        
        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);
        
        // Construire la réponse avec les filtres appliqués
        const filtersApplied = {};
        if (req.query.client_id) filtersApplied.client_id = req.query.client_id;
        if (req.query.projet_id) filtersApplied.projet_id = req.query.projet_id;
        if (req.query.statut_id) filtersApplied.statut_id = req.query.statut_id;
        if (req.query.date_creation) filtersApplied.date_creation = req.query.date_creation;
        if (req.query.type_document_id) filtersApplied.type_document_id = req.query.type_document_id;
        if (req.query.station_id) filtersApplied.station_id = req.query.station_id;
        
        res.status(200).json({
            success: true,
            message: 'Documents filtrés par client récupérés avec succès',
            data: {
                filters_applied: filtersApplied,
                sort: {
                    sort_by: sortBy,
                    sort_order: sortOrder
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Erreur filtrage documents par client:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du filtrage des documents par client',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur',
            details: process.env.NODE_ENV === 'development' ? {
                message: error.message,
                stack: error.stack
            } : undefined
        });
    }
};

/**
 * API de filtrage des documents selon fournisseur_id, projet_id, statut_id, date_creation, type_document_id et station_id
 * Tous les paramètres sont optionnels (peuvent être null)
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 * 
 * Query parameters (tous optionnels):
 * - page: Numéro de page (défaut: 1)
 * - limit: Nombre d'éléments par page (défaut: 10)
 * - fournisseur_id: ID du fournisseur (optionnel)
 * - projet_id: ID du projet (optionnel)
 * - statut_id: ID du statut (optionnel)
 * - date_creation: Date de création (YYYY-MM-DD) (optionnel)
 * - type_document_id: ID du type de document (optionnel)
 * - station_id: ID de la station (optionnel)
 * - sort_by: Champ de tri (date, ref_externe, total_ttc, created_at, etc.) (défaut: created_at)
 * - sort_order: Ordre de tri (ASC ou DESC, défaut: DESC)
 * 
 * Exemple: GET /api/documents/filter/fournisseur?fournisseur_id=84&station_id=8&type_document_id=12&statut_id=1&date_creation=2024-01-01
 */
const filterDocumentsByFournisseur = async(req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    // Construire la clause WHERE dynamiquement
    const whereClause = {};
    const includeOptions = [];
    
    try {
        // ============================================
        // FILTRES SUR LES ATTRIBUTS DU DOCUMENT
        // ============================================
        
        // Filtre par station_id (optionnel)
        if (req.query.station_id) {
            whereClause.station_id = parseInt(req.query.station_id);
        }
        
        // Filtre par type_document_id (optionnel)
        if (req.query.type_document_id) {
            whereClause.type_document_id = parseInt(req.query.type_document_id);
        }
        
        // Filtre par statut_id (optionnel)
        if (req.query.statut_id) {
            whereClause.statut_id = parseInt(req.query.statut_id);
        }
        
        // Filtre par date_creation (optionnel)
        if (req.query.date_creation) {
            const dateCreation = new Date(req.query.date_creation);
            // Créer une plage pour la journée complète
            const dateStart = new Date(dateCreation);
            dateStart.setHours(0, 0, 0, 0);
            const dateEnd = new Date(dateCreation);
            dateEnd.setHours(23, 59, 59, 999);
            
            whereClause.created_at = {
                [Op.between]: [dateStart, dateEnd]
            };
        }
        
        // ============================================
        // INCLUSIONS PAR DÉFAUT
        // ============================================
        
        includeOptions.push(
            { model: TypeDocument, as: 'typeDocument', required: false },
            { model: StatutDocument, as: 'statut', required: false },
            { model: ParametrageDoc, as: 'parametrage_doc', required: false },
            { 
                model: LigneDocument, 
                as: 'lignesDocument',
                required: false,
                include: [
                    { model: AjoutLigne, as: 'ajout_ligne', required: false }
                ]
            },
            { model: Projet, as: 'projets', required: false },
            INCLUDE_CHAMPS_AJOUTES,
            { model: Entreprise, as: 'entreprises', required: false },
            { model: CoordonneBancaire, as: 'coordonneesBancaires', required: false }
        );
        
        // ============================================
        // FILTRES SUR LES RELATIONS
        // ============================================
        
        // Filtre par fournisseur_id (optionnel)
        if (req.query.fournisseur_id) {
            includeOptions.push({
                model: Fornisseur,
                as: 'fornisseurs',
                required: true,
                where: {
                    fournisseur_id: parseInt(req.query.fournisseur_id)
                }
            });
        } else {
            // Inclure les fournisseurs même si pas de filtre
            includeOptions.push({
                model: Fornisseur,
                as: 'fornisseurs',
                required: false
            });
        }
        
        // Filtre par projet_id (optionnel)
        if (req.query.projet_id) {
            includeOptions.push({
                model: Projet,
                as: 'projets',
                required: true,
                where: {
                    id: parseInt(req.query.projet_id)
                }
            });
        }
        
        // Inclure les clients même si pas de filtre
        includeOptions.push({
            model: Client,
            as: 'clients',
            required: false
        });
        
        // ============================================
        // TRI
        // ============================================
        
        const sortBy = req.query.sort_by || 'created_at';
        const sortOrder = (req.query.sort_order && req.query.sort_order.toUpperCase() === 'ASC') ? 'ASC' : 'DESC';
        
        // Valider le champ de tri
        const allowedSortFields = [
            'id', 'ref_externe', 'date', 'date_livraison', 
            'total_ht', 'total_tva', 'total_ttc', 'timbre_fiscal', 'net_payer',
            'created_at', 'updated_at'
        ];
        
        const orderBy = allowedSortFields.includes(sortBy) 
            ? [[sortBy, sortOrder]]
            : [['created_at', 'DESC']];
        
        // ============================================
        // EXÉCUTION DE LA REQUÊTE
        // ============================================
        
        const { count, rows: documents } = await findAndCountAllWithDefinerFallback({
            distinct: true,
            where: whereClause,
            include: includeOptions,
            limit,
            offset,
            order: orderBy
        });
        
        // Charger les entrepots séparément si nécessaire (évite les erreurs DEFINER)
        const documentsWithEntrepot = await loadEntrepotsForDocuments(documents);
        
        const totalPages = Math.ceil(count / limit);
        
        // Enrichir tous les documents avec clients et fournisseurs
        const documentsEnrichis = await enrichDocumentsWithClientAndFornisseur(documentsWithEntrepot || documents);
        
        // Construire la réponse avec les filtres appliqués
        const filtersApplied = {};
        if (req.query.fournisseur_id) filtersApplied.fournisseur_id = req.query.fournisseur_id;
        if (req.query.projet_id) filtersApplied.projet_id = req.query.projet_id;
        if (req.query.statut_id) filtersApplied.statut_id = req.query.statut_id;
        if (req.query.date_creation) filtersApplied.date_creation = req.query.date_creation;
        if (req.query.type_document_id) filtersApplied.type_document_id = req.query.type_document_id;
        if (req.query.station_id) filtersApplied.station_id = req.query.station_id;
        
        res.status(200).json({
            success: true,
            message: 'Documents filtrés par fournisseur récupérés avec succès',
            data: {
                filters_applied: filtersApplied,
                sort: {
                    sort_by: sortBy,
                    sort_order: sortOrder
                },
                documents: documentsEnrichis,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Erreur filtrage documents par fournisseur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du filtrage des documents par fournisseur',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur',
            details: process.env.NODE_ENV === 'development' ? {
                message: error.message,
                stack: error.stack
            } : undefined
        });
    }
};

/** Titres normalisés (UPPER/TRIM) — alignés avec les validations createDocument ; utilisés par GET .../by-product/.../vente|achat */
const TYPE_DOCUMENT_TITRES_VENTE = ['DEVIS', 'COMMANDE CLIENT', 'BON DE SORTIE', 'BON DE LIVRAISON', 'FACTURE'];
const TYPE_DOCUMENT_TITRES_ACHAT = ['COMMANDE FOURNISSEUR', 'BON RECEPTION', 'BON RÉCEPTION', 'FACTURE FOURNISSEUR'];

async function getTypeDocumentIdsByTitres(titres) {
    if (!titres || titres.length === 0) return [];
    const wanted = new Set(titres.map((t) => String(t).trim().toUpperCase()));
    const rows = await TypeDocument.findAll({
        attributes: ['id', 'titre']
    });
    return rows
        .filter((r) => wanted.has(String(r.titre || '').trim().toUpperCase()))
        .map((r) => r.id);
}

/** IDs candidats pour lignes_document.product_id (table products : id ou lien product_id) */
async function resolveProductIdsForLigneDocument(rawProductId) {
    const pid = parseInt(rawProductId, 10);
    if (!Number.isFinite(pid) || pid < 1) return [];
    const ids = new Set([pid]);
    try {
        const rows = await sequelize.query(
            'SELECT id FROM products WHERE id = :pid OR product_id = :pid',
            { replacements: { pid }, type: sequelize.QueryTypes.SELECT }
        );
        if (rows && rows.length) {
            for (const r of rows) ids.add(r.id);
        }
    } catch (e) {
        console.warn('[resolveProductIdsForLigneDocument]', e.message);
    }
    return [...ids];
}

/**
 * Lignes de documents de vente (lignes_document), filtrées optionnellement par produit et/ou contact client.
 * product_id : param d'URL /by-product/:product_id OU query product_id
 * client_id ou contact_id (query) : clients_document.client_id
 * Sans produit ni client : toutes les lignes des documents dont le type est « vente ».
 */
const getLignesDocumentsVente = async (req, res) => {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 500);
    const offset = (page - 1) * limit;

    const pathProduct = req.params.product_id;
    const rawProduct =
        pathProduct !== undefined && String(pathProduct).trim() !== ''
            ? pathProduct
            : req.query.product_id;
    const rawClient =
        req.query.client_id !== undefined && String(req.query.client_id).trim() !== ''
            ? req.query.client_id
            : req.query.contact_id !== undefined && String(req.query.contact_id).trim() !== ''
                ? req.query.contact_id
                : undefined;

    const hasProduct = rawProduct !== undefined && String(rawProduct).trim() !== '';
    const hasClient = rawClient !== undefined && String(rawClient).trim() !== '';

    try {
        const typeIds = await getTypeDocumentIdsByTitres(TYPE_DOCUMENT_TITRES_VENTE);
        const tidsSql = [...new Set(typeIds.map((x) => parseInt(x, 10)).filter((n) => Number.isFinite(n) && n > 0))].join(',');
        if (!tidsSql) {
            return res.status(200).json({
                success: true,
                message: 'Aucun type de document vente configuré en base',
                data: {
                    filtres: {},
                    lignes: [],
                    pagination: {
                        current_page: page,
                        total_pages: 0,
                        total_items: 0,
                        items_per_page: limit,
                        has_next: false,
                        has_prev: false
                    }
                }
            });
        }

        let productIdCandidates = [];
        let pidsSql = '';
        if (hasProduct) {
            productIdCandidates = await resolveProductIdsForLigneDocument(rawProduct);
            pidsSql = [...new Set(productIdCandidates.map((x) => parseInt(x, 10)).filter((n) => Number.isFinite(n) && n > 0))].join(',');
            if (!pidsSql) {
                return res.status(400).json({
                    success: false,
                    message: 'product_id invalide'
                });
            }
        }

        const replBase = { limit, offset };

        let extraDocWhere = '';
        if (req.query.statut_id !== undefined && req.query.statut_id !== '') {
            extraDocWhere += ' AND d.statut_id = :filt_statut_id';
            replBase.filt_statut_id = parseInt(req.query.statut_id, 10);
        }
        if (req.query.user_id !== undefined && req.query.user_id !== '') {
            extraDocWhere += ' AND d.user_id = :filt_user_id';
            replBase.filt_user_id = parseInt(req.query.user_id, 10);
        }
        if (req.query.station_id !== undefined && req.query.station_id !== '') {
            extraDocWhere += ' AND d.station_id = :filt_station_id';
            replBase.filt_station_id = parseInt(req.query.station_id, 10);
        }
        if (req.query.date_from) {
            extraDocWhere += ' AND d.date >= :filt_date_from';
            replBase.filt_date_from = new Date(req.query.date_from);
        }
        if (req.query.date_to) {
            extraDocWhere += ' AND d.date <= :filt_date_to';
            replBase.filt_date_to = new Date(req.query.date_to);
        }
        if (req.query.ref_externe) {
            extraDocWhere += ' AND d.ref_externe LIKE :filt_ref';
            replBase.filt_ref = `%${req.query.ref_externe}%`;
        }

        let clientJoinSql = '';
        if (hasClient) {
            const cid = parseInt(rawClient, 10);
            if (Number.isNaN(cid) || cid < 1) {
                return res.status(400).json({ success: false, message: 'client_id / contact_id invalide' });
            }
            replBase.filt_client_id = cid;
            clientJoinSql =
                ' AND d.id IN (SELECT DISTINCT cd.document_id FROM clients_document cd WHERE cd.client_id = :filt_client_id AND cd.document_id IS NOT NULL)';
        }

        const productSql = hasProduct ? ` AND ld.product_id IN (${pidsSql})` : '';

        const baseFrom = `
            FROM lignes_document ld
            INNER JOIN documents d ON d.id = ld.document_id
            WHERE d.type_document_id IN (${tidsSql})
            ${productSql}
            ${clientJoinSql}
            ${extraDocWhere}
        `;

        const countRows = await sequelize.query(`SELECT COUNT(DISTINCT ld.id) AS total ${baseFrom}`, {
            replacements: replBase,
            type: sequelize.QueryTypes.SELECT
        });
        const count = countRows && countRows[0] ? parseInt(countRows[0].total, 10) : 0;

        const idRows = await sequelize.query(
            `SELECT ld.id AS id ${baseFrom} ORDER BY ld.id DESC LIMIT :limit OFFSET :offset`,
            { replacements: replBase, type: sequelize.QueryTypes.SELECT }
        );

        const orderedLigneIds = idRows.map((r) => r.id).filter(Boolean);
        if (orderedLigneIds.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Aucune ligne de document vente pour ces critères',
                data: {
                    filtres: {
                        product_id: hasProduct ? parseInt(String(rawProduct), 10) : null,
                        client_id: hasClient ? parseInt(String(rawClient), 10) : null,
                        product_ids_correspondants: hasProduct ? productIdCandidates : undefined
                    },
                    lignes: [],
                    pagination: {
                        current_page: page,
                        total_pages: Math.ceil(count / limit),
                        total_items: count,
                        items_per_page: limit,
                        has_next: false,
                        has_prev: page > 1
                    }
                }
            });
        }

        const lignesRows = await LigneDocument.findAll({
            where: { id: { [Op.in]: orderedLigneIds } },
            include: [
                { model: AjoutLigne, as: 'ajout_ligne', required: false },
                {
                    model: Document,
                    as: 'document',
                    required: true,
                    include: [
                        { model: TypeDocument, as: 'typeDocument', required: false },
                        { model: StatutDocument, as: 'statut', required: false },
                        {
                            model: Client,
                            as: 'clients',
                            required: false,
                            attributes: ['id', 'client_id', 'document_id', ['nom_client', 'nom']]
                        }
                    ]
                }
            ]
        });

        const orderMap = new Map(orderedLigneIds.map((id, i) => [id, i]));
        lignesRows.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));

        const lignesJson = lignesRows.map((row) => (row.toJSON ? row.toJSON() : row));
        const lignesAvecTaxes = await enrichLignesWithTaxes(lignesJson);

        const totalPages = Math.ceil(count / limit);

        return res.status(200).json({
            success: true,
            message:
                count === 0
                    ? 'Aucune ligne de document vente'
                    : `Lignes de documents vente récupérées (${count} au total)`,
            data: {
                filtres: {
                    product_id: hasProduct ? parseInt(String(rawProduct), 10) : null,
                    client_id: hasClient ? parseInt(String(rawClient), 10) : null,
                    product_ids_correspondants: hasProduct ? productIdCandidates : undefined
                },
                lignes: lignesAvecTaxes,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });
    } catch (error) {
        console.error('❌ Erreur getLignesDocumentsVente:', error);
        const sqlMsg = error.parent?.sqlMessage || error.original?.sqlMessage || error.sqlMessage;
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des lignes de documents vente',
            error: error.message || 'Erreur interne du serveur',
            ...(process.env.NODE_ENV === 'development' && sqlMsg ? { sqlMessage: sqlMsg } : {})
        });
    }
};

/**
 * Lignes de documents d'achat (lignes_document), filtrées optionnellement par produit et/ou fournisseur.
 * product_id : query ou param d'URL /by-product/:product_id
 * fournisseur_id ou fornisseur_id (query) : fornisseurs.fournisseur_id
 * Combinaisons : produit seul, fournisseur seul, les deux, ou aucun filtre (toutes les lignes achat — pagination conseillée).
 */
const getLignesDocumentsAchat = async (req, res) => {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 500);
    const offset = (page - 1) * limit;

    const pathProduct = req.params.product_id;
    const rawProduct =
        pathProduct !== undefined && String(pathProduct).trim() !== ''
            ? pathProduct
            : req.query.product_id;
    const rawFournisseur =
        req.query.fournisseur_id !== undefined && String(req.query.fournisseur_id).trim() !== ''
            ? req.query.fournisseur_id
            : req.query.fornisseur_id !== undefined && String(req.query.fornisseur_id).trim() !== ''
                ? req.query.fornisseur_id
                : undefined;

    const hasProduct = rawProduct !== undefined && String(rawProduct).trim() !== '';
    const hasFournisseur = rawFournisseur !== undefined && String(rawFournisseur).trim() !== '';

    try {
        const typeIds = await getTypeDocumentIdsByTitres(TYPE_DOCUMENT_TITRES_ACHAT);
        const tidsSql = [...new Set(typeIds.map((x) => parseInt(x, 10)).filter((n) => Number.isFinite(n) && n > 0))].join(',');
        if (!tidsSql) {
            return res.status(200).json({
                success: true,
                message: 'Aucun type de document achat configuré en base',
                data: {
                    filtres: {},
                    lignes: [],
                    pagination: {
                        current_page: page,
                        total_pages: 0,
                        total_items: 0,
                        items_per_page: limit,
                        has_next: false,
                        has_prev: false
                    }
                }
            });
        }

        let productIdCandidates = [];
        let pidsSql = '';
        if (hasProduct) {
            productIdCandidates = await resolveProductIdsForLigneDocument(rawProduct);
            pidsSql = [...new Set(productIdCandidates.map((x) => parseInt(x, 10)).filter((n) => Number.isFinite(n) && n > 0))].join(',');
            if (!pidsSql) {
                return res.status(400).json({
                    success: false,
                    message: 'product_id invalide'
                });
            }
        }

        const replBase = { limit, offset };

        let extraDocWhere = '';
        if (req.query.statut_id !== undefined && req.query.statut_id !== '') {
            extraDocWhere += ' AND d.statut_id = :filt_statut_id';
            replBase.filt_statut_id = parseInt(req.query.statut_id, 10);
        }
        if (req.query.user_id !== undefined && req.query.user_id !== '') {
            extraDocWhere += ' AND d.user_id = :filt_user_id';
            replBase.filt_user_id = parseInt(req.query.user_id, 10);
        }
        if (req.query.station_id !== undefined && req.query.station_id !== '') {
            extraDocWhere += ' AND d.station_id = :filt_station_id';
            replBase.filt_station_id = parseInt(req.query.station_id, 10);
        }
        if (req.query.date_from) {
            extraDocWhere += ' AND d.date >= :filt_date_from';
            replBase.filt_date_from = new Date(req.query.date_from);
        }
        if (req.query.date_to) {
            extraDocWhere += ' AND d.date <= :filt_date_to';
            replBase.filt_date_to = new Date(req.query.date_to);
        }
        if (req.query.ref_externe) {
            extraDocWhere += ' AND d.ref_externe LIKE :filt_ref';
            replBase.filt_ref = `%${req.query.ref_externe}%`;
        }

        let fournisseurJoinSql = '';
        if (hasFournisseur) {
            const fid = parseInt(rawFournisseur, 10);
            if (Number.isNaN(fid) || fid < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'fournisseur_id ou fornisseur_id invalide'
                });
            }
            replBase.filt_fournisseur_id = fid;
            fournisseurJoinSql =
                ' AND d.id IN (SELECT DISTINCT f.document_id FROM fornisseurs f WHERE f.fournisseur_id = :filt_fournisseur_id AND f.document_id IS NOT NULL)';
        }

        const productSql = hasProduct ? ` AND ld.product_id IN (${pidsSql})` : '';

        const baseFrom = `
            FROM lignes_document ld
            INNER JOIN documents d ON d.id = ld.document_id
            WHERE d.type_document_id IN (${tidsSql})
            ${productSql}
            ${fournisseurJoinSql}
            ${extraDocWhere}
        `;

        const countRows = await sequelize.query(`SELECT COUNT(DISTINCT ld.id) AS total ${baseFrom}`, {
            replacements: replBase,
            type: sequelize.QueryTypes.SELECT
        });
        const count = countRows && countRows[0] ? parseInt(countRows[0].total, 10) : 0;

        const idRows = await sequelize.query(
            `SELECT ld.id AS id ${baseFrom} ORDER BY ld.id DESC LIMIT :limit OFFSET :offset`,
            { replacements: replBase, type: sequelize.QueryTypes.SELECT }
        );

        const orderedLigneIds = idRows.map((r) => r.id).filter(Boolean);
        if (orderedLigneIds.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Aucune ligne de document achat pour ces critères',
                data: {
                    filtres: {
                        product_id: hasProduct ? parseInt(String(rawProduct), 10) : null,
                        fournisseur_id: hasFournisseur ? parseInt(String(rawFournisseur), 10) : null,
                        product_ids_correspondants: hasProduct ? productIdCandidates : undefined
                    },
                    lignes: [],
                    pagination: {
                        current_page: page,
                        total_pages: Math.ceil(count / limit),
                        total_items: count,
                        items_per_page: limit,
                        has_next: false,
                        has_prev: page > 1
                    }
                }
            });
        }

        const lignesRows = await LigneDocument.findAll({
            where: { id: { [Op.in]: orderedLigneIds } },
            include: [
                { model: AjoutLigne, as: 'ajout_ligne', required: false },
                {
                    model: Document,
                    as: 'document',
                    required: true,
                    include: [
                        { model: TypeDocument, as: 'typeDocument', required: false },
                        { model: StatutDocument, as: 'statut', required: false },
                        {
                            model: Fornisseur,
                            as: 'fornisseurs',
                            required: false,
                            attributes: ['id', 'fournisseur_id', 'nom_entreprise', 'document_id']
                        }
                    ]
                }
            ]
        });

        const orderMap = new Map(orderedLigneIds.map((id, i) => [id, i]));
        lignesRows.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));

        const lignesJson = lignesRows.map((row) => (row.toJSON ? row.toJSON() : row));
        const lignesAvecTaxes = await enrichLignesWithTaxes(lignesJson);

        const totalPages = Math.ceil(count / limit);

        return res.status(200).json({
            success: true,
            message:
                count === 0
                    ? 'Aucune ligne de document achat'
                    : `Lignes de documents achat récupérées (${count} au total)`,
            data: {
                filtres: {
                    product_id: hasProduct ? parseInt(String(rawProduct), 10) : null,
                    fournisseur_id: hasFournisseur ? parseInt(String(rawFournisseur), 10) : null,
                    product_ids_correspondants: hasProduct ? productIdCandidates : undefined
                },
                lignes: lignesAvecTaxes,
                pagination: {
                    current_page: page,
                    total_pages: totalPages,
                    total_items: count,
                    items_per_page: limit,
                    has_next: page < totalPages,
                    has_prev: page > 1
                }
            }
        });
    } catch (error) {
        console.error('❌ Erreur getLignesDocumentsAchat:', error);
        const sqlMsg = error.parent?.sqlMessage || error.original?.sqlMessage || error.sqlMessage;
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des lignes de documents achat',
            error: error.message || 'Erreur interne du serveur',
            ...(process.env.NODE_ENV === 'development' && sqlMsg ? { sqlMessage: sqlMsg } : {})
        });
    }
};

/** Alias : routes /by-product/:product_id/vente|achat → lignes */
const getDocumentsVenteByProductId = getLignesDocumentsVente;
const getDocumentsAchatByProductId = getLignesDocumentsAchat;

/**
 * Dernière ligne_document pour un product_id (prix_ht, prix_achat, etc.)
 */
const getLastPrixHtByProductId = async (req, res) => {
    try {
        const { product_id } = req.params;

        if (!product_id) {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre product_id est obligatoire'
            });
        }

        // Récupérer la dernière ligne_document par product_id (id le plus élevé)
        const lastLigne = await LigneDocument.findOne({
            where: {
                product_id: parseInt(product_id)
            },
            order: [['id', 'DESC']], // Trier par id décroissant pour obtenir la dernière
            attributes: [
                'id', 'prix_ht', 'prix_achat', 'product_id', 'document_id', 'created_at', 'updated_at',
                'reference', 'code_bar', 'couleur', 'taille', 'ref_interne'
            ]
        });

        if (!lastLigne) {
            return res.status(404).json({
                success: false,
                message: `Aucune ligne_document trouvée pour le product_id ${product_id}`
            });
        }

        const lj = lastLigne.toJSON ? lastLigne.toJSON() : lastLigne;
        return res.status(200).json({
            success: true,
            data: {
                id: lj.id,
                product_id: lj.product_id,
                prix_ht: lj.prix_ht ? parseFloat(lj.prix_ht) : 0.00,
                prix_achat: lj.prix_achat != null && lj.prix_achat !== ''
                    ? parseFloat(lj.prix_achat)
                    : null,
                document_id: lj.document_id,
                reference: lj.reference ?? null,
                code_bar: lj.code_bar ?? null,
                couleur: lj.couleur ?? null,
                taille: lj.taille ?? null,
                ref_interne: lj.ref_interne ?? null,
                created_at: lj.created_at,
                updated_at: lj.updated_at
            }
        });

    } catch (error) {
        console.error('❌ Erreur lors de la récupération du dernier prix_ht:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du dernier prix_ht',
            error: error.message
        });
    }
};

/**
 * Récupérer le parametrage_doc d'un document par son document_id
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getParametrageDocByDocumentId = async (req, res) => {
    try {
        const { document_id } = req.params;

        if (!document_id) {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre document_id est obligatoire'
            });
        }

        // Vérifier que le document existe
        const document = await Document.findByPk(document_id);
        if (!document) {
            return res.status(404).json({
                success: false,
                message: `Document avec l'ID ${document_id} introuvable`
            });
        }

        // Récupérer le parametrage_doc
        const parametrageDoc = await ParametrageDoc.findOne({
            where: { document_id: parseInt(document_id) }
        });

        if (!parametrageDoc) {
            return res.status(404).json({
                success: false,
                message: `Parametrage_doc introuvable pour le document avec l'ID ${document_id}`
            });
        }

        return res.status(200).json({
            success: true,
            data: parametrageDoc
        });

    } catch (error) {
        console.error('❌ Erreur lors de la récupération du parametrage_doc:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du parametrage_doc',
            error: error.message
        });
    }
};

/**
 * Envoyer un document par email
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const sendDocumentByEmail = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            to, 
            cc, 
            bcc, 
            subject, 
            message,
            from,
            user_id 
        } = req.body;

        // Validation
        if (!to) {
            return res.status(400).json({
                success: false,
                message: 'Le champ "to" (destinataire) est obligatoire'
            });
        }

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'L\'ID du document est obligatoire'
            });
        }

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: 'Le champ "user_id" est obligatoire pour déterminer l\'adresse email de l\'expéditeur'
            });
        }

        // Récupérer l'email de l'utilisateur depuis erp_user.users
        // Si user_id est fourni, TOUJOURS utiliser l'email de l'utilisateur depuis la base de données
        let senderEmail = null;
        
        if (user_id) {
            try {
                // Utiliser erp_user (nom correct de la base)
                let usersDb = 'erp_user';
                let userResults = null;

                console.log(`🔍 Recherche de l'email de l'utilisateur ${user_id} dans la base ${usersDb}`);

                try {
                    // Récupérer l'email de l'utilisateur depuis erp_user.users
                    // Sequelize QueryTypes.SELECT retourne directement un tableau
                    userResults = await sequelize.query(`
                        SELECT id, email, first_name, last_name 
                        FROM \`erp_user\`.users 
                        WHERE id = :user_id 
                        LIMIT 1
                    `, {
                        replacements: { user_id: parseInt(user_id) },
                        type: sequelize.QueryTypes.SELECT
                    });
                    
                    console.log(`📊 Résultats de la requête:`, JSON.stringify(userResults, null, 2));
                } catch (dbError) {
                    console.error(`❌ Erreur lors de la requête sur erp_user:`, dbError.message);
                    // Si erp_user n'existe pas, chercher la base de données
                    console.log(`⚠️ Base erp_user non trouvée, recherche alternative...`);
                    try {
                        const dbResults = await sequelize.query(`
                            SELECT TABLE_SCHEMA 
                            FROM information_schema.TABLES 
                            WHERE TABLE_NAME = 'users' 
                            AND TABLE_SCHEMA LIKE '%user%'
                            LIMIT 1
                        `, {
                            type: sequelize.QueryTypes.SELECT
                        });
                        
                        if (dbResults && Array.isArray(dbResults) && dbResults.length > 0) {
                            usersDb = dbResults[0].TABLE_SCHEMA;
                            console.log(`✅ Base de données trouvée: ${usersDb}`);
                            
                            userResults = await sequelize.query(`
                                SELECT id, email, first_name, last_name 
                                FROM \`${usersDb}\`.users 
                                WHERE id = :user_id 
                                LIMIT 1
                            `, {
                                replacements: { user_id: parseInt(user_id) },
                                type: sequelize.QueryTypes.SELECT
                            });
                            
                            console.log(`📊 Résultats de la requête alternative:`, JSON.stringify(userResults, null, 2));
                        } else {
                            throw new Error(`Base de données users introuvable`);
                        }
                    } catch (infoSchemaError) {
                        console.error(`❌ Erreur lors de la recherche dans information_schema:`, infoSchemaError.message);
                        throw dbError; // Relancer l'erreur originale
                    }
                }

                // Vérifier les résultats - Sequelize SELECT retourne un tableau
                if (userResults && Array.isArray(userResults) && userResults.length > 0) {
                    const user = userResults[0];
                    
                    if (!user || !user.email) {
                        console.error(`⚠️ Utilisateur trouvé mais email manquant:`, user);
                        return res.status(404).json({
                            success: false,
                            message: `Utilisateur avec l'ID ${user_id} trouvé mais email manquant dans la base de données ${usersDb}.users`
                        });
                    }
                    
                    senderEmail = user.email;
                    const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
                    
                    // Formater l'email avec le nom si disponible
                    if (userName) {
                        senderEmail = `"${userName}" <${senderEmail}>`;
                    }
                    
                    console.log(`✅ Email de l'expéditeur récupéré depuis ${usersDb}: ${senderEmail}`);
                    console.log(`✅ senderEmail assigné avec succès: ${senderEmail}`);
                } else {
                    console.error(`⚠️ Aucun résultat trouvé avec QueryTypes.SELECT. Essai avec requête SQL brute...`);
                    
                    // Solution alternative : requête SQL brute avec format d'objet
                    try {
                        const [altResults, metadata] = await sequelize.query(`
                            SELECT id, email, first_name, last_name 
                            FROM \`erp_user\`.users 
                            WHERE id = :user_id 
                            LIMIT 1
                        `, {
                            replacements: { user_id: parseInt(user_id) },
                            type: sequelize.QueryTypes.SELECT,
                            plain: false // S'assurer qu'on obtient un tableau
                        });
                        
                        console.log(`📊 Résultats de la requête alternative:`, JSON.stringify(altResults, null, 2));
                        
                        // Vérifier si on a des résultats
                        if (altResults && Array.isArray(altResults) && altResults.length > 0) {
                            const user = altResults[0];
                            
                            if (user && user.email) {
                                senderEmail = user.email;
                                const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
                                
                                if (userName) {
                                    senderEmail = `"${userName}" <${senderEmail}>`;
                                }
                                
                                console.log(`✅ Email de l'expéditeur récupéré (méthode alternative) depuis ${usersDb}: ${senderEmail}`);
                                console.log(`✅ senderEmail assigné avec succès (alternative): ${senderEmail}`);
                            } else {
                                throw new Error('Email manquant dans les résultats');
                            }
                        } else {
                            // Dernière tentative : requête directe sans QueryTypes
                            const directResults = await sequelize.query(`
                                SELECT id, email, first_name, last_name 
                                FROM \`erp_user\`.users 
                                WHERE id = ${parseInt(user_id)} 
                                LIMIT 1
                            `);
                            
                            console.log(`📊 Résultats de la requête directe:`, JSON.stringify(directResults, null, 2));
                            
                            if (directResults && Array.isArray(directResults) && directResults.length > 0) {
                                const resultSet = directResults[0];
                                if (Array.isArray(resultSet) && resultSet.length > 0) {
                                    const user = resultSet[0];
                                    if (user && user.email) {
                                        senderEmail = user.email;
                                        const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
                                        
                                        if (userName) {
                                            senderEmail = `"${userName}" <${senderEmail}>`;
                                        }
                                        
                                        console.log(`✅ Email de l'expéditeur récupéré (méthode directe) depuis ${usersDb}: ${senderEmail}`);
                                        console.log(`✅ senderEmail assigné avec succès (directe): ${senderEmail}`);
                                    } else {
                                        throw new Error('Email manquant dans les résultats directs');
                                    }
                                } else {
                                    throw new Error('Aucun résultat dans la requête directe');
                                }
                            } else {
                                throw new Error('Aucun résultat trouvé avec toutes les méthodes');
                            }
                        }
                    } catch (altError) {
                        console.error(`❌ Toutes les méthodes ont échoué:`, altError.message);
                        return res.status(404).json({
                            success: false,
                            message: `Utilisateur avec l'ID ${user_id} introuvable dans la base de données ${usersDb}.users. Veuillez vérifier que l'utilisateur existe et que la connexion à la base de données ${usersDb} est correcte.`,
                            debug: process.env.NODE_ENV === 'development' ? {
                                userResults: userResults,
                                userResultsType: typeof userResults,
                                isArray: Array.isArray(userResults),
                                length: Array.isArray(userResults) ? userResults.length : null,
                                alternativeError: altError.message,
                                stack: altError.stack
                            } : undefined
                        });
                    }
                }
            } catch (userError) {
                console.error('❌ Erreur lors de la récupération de l\'utilisateur:', userError);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération de l\'email de l\'utilisateur',
                    error: userError.message,
                    details: process.env.NODE_ENV === 'development' ? userError.stack : undefined
                });
            }
        }

        // Si user_id est fourni, l'email de l'utilisateur est OBLIGATOIRE
        // Ne pas utiliser l'email par défaut si user_id est fourni mais l'utilisateur n'a pas été trouvé
        if (!senderEmail && user_id) {
            return res.status(404).json({
                success: false,
                message: `Impossible de récupérer l'email de l'utilisateur avec l'ID ${user_id}. L'utilisateur n'existe pas ou n'a pas d'email dans la base de données erp_user.users`
            });
        }
        
        // Si user_id n'est pas fourni, utiliser 'from' ou la configuration par défaut
        if (!senderEmail && !user_id) {
            if (from) {
                senderEmail = from;
                console.log(`📧 Utilisation du paramètre 'from': ${senderEmail}`);
            } else {
                senderEmail = process.env.SMTP_FROM || process.env.EMAIL_USER || process.env.SMTP_USER;
                console.log(`📧 Utilisation de l'email par défaut: ${senderEmail}`);
            }
        }
        
        // Log final pour confirmer l'email utilisé
        console.log(`📧 Email de l'expéditeur final utilisé: ${senderEmail}`);

        // Récupérer le document avec toutes ses relations
        const document = await Document.findByPk(id, {
            include: [
                { model: TypeDocument, as: 'typeDocument', required: false },
                { model: StatutDocument, as: 'statut', required: false },
                { 
                    model: LigneDocument, 
                    as: 'lignesDocument',
                    required: false,
                    include: [
                        { model: AjoutLigne, as: 'ajout_ligne', required: false },
                        { model: Taxe, as: 'taxe', through: { attributes: [] }, required: false }
                    ]
                },
                { model: Client, as: 'clients', required: false },
                { model: Fornisseur, as: 'fornisseurs', required: false }
            ]
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: `Document avec l'ID ${id} introuvable`
            });
        }

        // Enrichir le document avec les clients et fournisseurs
        const documentEnrichi = await enrichDocumentWithClientAndFornisseur(document);

        // Convertir le document en objet simple et formater les montants
        const documentData = documentEnrichi.toJSON ? documentEnrichi.toJSON() : documentEnrichi;
        
        // Formater les montants pour l'email (convertir Decimal en nombres formatés)
        const formatMontant = (value) => {
            if (value === null || value === undefined) return '0.00';
            const numValue = parseFloat(value);
            return isNaN(numValue) ? '0.00' : numValue.toFixed(2);
        };

        // Préparer les données du document pour l'email avec formatage
        const documentForEmail = {
            ...documentData,
            total_ht: formatMontant(documentData.total_ht),
            total_ttc: formatMontant(documentData.total_ttc),
            total_tva: formatMontant(documentData.total_tva),
            net_payer: formatMontant(documentData.net_payer || documentData.total_ttc),
            timbre_fiscal: formatMontant(documentData.timbre_fiscal)
        };

        // Importer la fonction d'envoi d'email
        const { sendDocumentNotification } = require('../utils/email');

        // Vérifier que senderEmail est défini avant l'envoi
        if (!senderEmail) {
            return res.status(400).json({
                success: false,
                message: 'L\'adresse email de l\'expéditeur n\'a pas pu être déterminée. Veuillez fournir un user_id valide.'
            });
        }

        console.log(`📧 Envoi de l'email avec senderEmail: ${senderEmail}`);

        // Envoyer l'email avec le document enrichi et formaté
        const emailResult = await sendDocumentNotification(documentForEmail, to, {
            cc,
            bcc,
            subject,
            message,
            from: senderEmail // Utiliser l'email récupéré depuis la base de données
        });

        console.log(`✅ Email envoyé pour le document ${id} à ${to}`);

        // Extraire l'email pur de senderEmail pour la réponse
        const extractEmail = (emailString) => {
            if (!emailString) return null;
            const emailMatch = emailString.match(/<([^>]+)>/) || emailString.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
            return emailMatch ? emailMatch[1] : emailString.trim();
        };
        
        const userEmail = extractEmail(senderEmail);
        const authEmail = process.env.SMTP_USER || process.env.EMAIL_USER;
        
        // Vérifier si l'email de l'utilisateur est différent de l'email d'authentification
        const isDifferentFromAuth = userEmail && userEmail !== authEmail;
        
        // L'email de l'utilisateur est utilisé comme expéditeur dans le code
        // Cependant, si le serveur SMTP (Google Workspace/Gmail) impose l'email d'authentification,
        // le champ "From" dans l'email reçu sera l'email d'authentification
        // Pour résoudre cela, il faut configurer les permissions "Send As" dans Google Workspace
        const actualSender = userEmail; // L'email de l'utilisateur est l'expéditeur prévu

        return res.status(200).json({
            success: true,
            message: 'Email envoyé avec succès',
            data: {
                document_id: id,
                document_ref: document.ref_externe,
                recipient: to,
                messageId: emailResult.messageId,
                accepted: emailResult.accepted,
                rejected: emailResult.rejected,
                sender_info: {
                    intended_sender: userEmail, // Email de l'utilisateur (intention)
                    actual_sender: actualSender, // Email de l'utilisateur utilisé comme expéditeur dans le code
                    reply_to: userEmail, // Email pour les réponses
                    note: isDifferentFromAuth 
                        ? `L'email de l'utilisateur (${userEmail}) est utilisé comme expéditeur dans le code. Si le serveur SMTP (Google Workspace/Gmail) impose l'email d'authentification (${authEmail}) comme expéditeur dans l'email reçu, vous devez configurer les permissions "Send As" dans Google Workspace. Voir GOOGLE_WORKSPACE_CONFIG.md pour les instructions.`
                        : 'L\'email de l\'utilisateur est utilisé comme expéditeur.'
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'envoi de l\'email',
            error: error.message
        });
    }
};

/**
 * Récupérer tous les modèles de référence disponibles
 * GET /api/documents/reference-model/all
 */
const getAllReferenceModels = async (req, res) => {
    try {
        const allModels = await ReferenceModelConfig.findAll({
            order: [['model_type', 'ASC']]
        });

        // Si aucun modèle n'existe, retourner les modèles par défaut
        if (!allModels || allModels.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Aucun modèle configuré. Veuillez exécuter le script SQL pour insérer les modèles.',
                data: [],
                available_models: [
                    { model_type: 1, description: 'FAC-00000X', prefix: 'FAC' },
                    { model_type: 2, description: 'FAC-2026-00000X', prefix: 'FAC' },
                    { model_type: 3, description: '2026-00000X', prefix: null },
                    { model_type: 4, description: '202600000X', prefix: null },
                    { model_type: 5, description: '00000X', prefix: null }
                ]
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Tous les modèles de référence récupérés avec succès',
            data: allModels.map(model => ({
                id: model.id,
                model_type: model.model_type,
                current_counter: model.current_counter,
                prefix: model.prefix,
                description: model.description,
                created_at: model.created_at,
                updated_at: model.updated_at
            }))
        });
    } catch (error) {
        console.error('❌ Erreur lors de la récupération de tous les modèles:', error);
        
        // Vérifier si l'erreur est due à une table manquante
        if (error.message && error.message.includes("doesn't exist")) {
            return res.status(500).json({
                success: false,
                message: 'La table reference_model_config n\'existe pas',
                error: error.message,
                solution: 'Veuillez exécuter le script SQL : module-document/database/insert_all_reference_models.sql'
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de tous les modèles de référence',
            error: error.message
        });
    }
};

/**
 * Récupérer une ligne reference_model_config par id (PK)
 * GET /api/documents/reference-model/:id
 */
const getReferenceModelConfigById = async (req, res) => {
    try {
        const id = parseInt(String(req.params.id), 10);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'id invalide (entier positif requis)'
            });
        }

        const config = await ReferenceModelConfig.findByPk(id);
        if (!config) {
            return res.status(404).json({
                success: false,
                message: `Aucune configuration reference_model_config pour l'id ${id}`
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Configuration du modèle de référence récupérée avec succès',
            data: {
                id: config.id,
                model_type: config.model_type,
                current_counter: config.current_counter,
                prefix: config.prefix,
                description: config.description,
                created_at: config.created_at,
                updated_at: config.updated_at
            }
        });
    } catch (error) {
        console.error('❌ Erreur lors de la récupération reference_model_config par id:', error);

        if (error.message && error.message.includes("doesn't exist")) {
            return res.status(500).json({
                success: false,
                message: 'La table reference_model_config n\'existe pas',
                error: error.message,
                solution: 'Veuillez exécuter le script SQL : module-document/database/create_reference_model_config.sql'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de la configuration',
            error: error.message
        });
    }
};

/**
 * Récupérer la configuration actuelle du modèle de référence
 * GET /api/documents/reference-model/config
 */
const getReferenceModelConfig = async (req, res) => {
    try {
        let config = await ReferenceModelConfig.findOne({
            where: {},
            order: [['model_type', 'ASC']],
            limit: 1
        });

        // Si aucune configuration n'existe, créer une par défaut
        if (!config) {
            config = await ReferenceModelConfig.create({
                model_type: 1,
                current_counter: 0,
                prefix: 'FAC',
                created_at: new Date(),
                updated_at: new Date()
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Configuration du modèle de référence récupérée avec succès',
            data: {
                id: config.id,
                model_type: config.model_type,
                current_counter: config.current_counter,
                prefix: config.prefix,
                description: config.description,
                created_at: config.created_at,
                updated_at: config.updated_at
            }
        });
    } catch (error) {
        console.error('❌ Erreur lors de la récupération de la configuration:', error);
        
        // Vérifier si l'erreur est due à une table manquante
        if (error.message && error.message.includes("doesn't exist")) {
            return res.status(500).json({
                success: false,
                message: 'La table reference_model_config n\'existe pas',
                error: error.message,
                solution: 'Veuillez exécuter le script SQL : module-document/database/insert_all_reference_models.sql'
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de la configuration du modèle de référence',
            error: error.message
        });
    }
};

/**
 * Mettre à jour la configuration du modèle de référence
 * PUT /api/documents/reference-model/config
 * Body: { model_type: 1-5, prefix?: string }
 */
const updateReferenceModelConfig = async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
        const { model_type, prefix } = req.body;

        // Valider le model_type
        if (!model_type || (model_type < 1 || model_type > 5)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le model_type doit être un entier entre 1 et 5'
            });
        }

        // Récupérer ou créer la configuration
        let config = await ReferenceModelConfig.findOne({
            where: {},
            order: [['model_type', 'ASC']],
            limit: 1,
            transaction
        });

        if (!config) {
            // Créer une nouvelle configuration
            config = await ReferenceModelConfig.create({
                model_type: model_type,
                current_counter: 0,
                prefix: prefix || 'FAC',
                created_at: new Date(),
                updated_at: new Date()
            }, { transaction });
        } else {
            // Mettre à jour la configuration existante
            await config.update({
                model_type: model_type,
                prefix: prefix !== undefined ? prefix : config.prefix,
                updated_at: new Date()
            }, { transaction });
        }

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Configuration du modèle de référence mise à jour avec succès',
            data: {
                id: config.id,
                model_type: config.model_type,
                current_counter: config.current_counter,
                prefix: config.prefix,
                updated_at: config.updated_at
            }
        });
    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur lors de la mise à jour de la configuration:', error);
        
        // Vérifier si l'erreur est due à une table manquante
        if (error.message && error.message.includes("doesn't exist")) {
            return res.status(500).json({
                success: false,
                message: 'La table reference_model_config n\'existe pas',
                error: error.message,
                solution: 'Veuillez exécuter le script SQL : module-document/database/create_reference_model_config.sql'
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour de la configuration du modèle de référence',
            error: error.message
        });
    }
};

/**
 * Réinitialiser le compteur de référence
 * POST /api/documents/reference-model/reset-counter
 * Body: { counter?: number } (optionnel, par défaut 0)
 */
const resetReferenceCounter = async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
        const { counter = 0 } = req.body;

        if (typeof counter !== 'number' || counter < 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le compteur doit être un nombre positif ou zéro'
            });
        }

        // Récupérer la configuration
        let config = await ReferenceModelConfig.findOne({
            where: {},
            order: [['model_type', 'ASC']],
            limit: 1,
            transaction
        });

        if (!config) {
            // Créer une configuration par défaut si elle n'existe pas
            config = await ReferenceModelConfig.create({
                model_type: 1,
                current_counter: counter,
                prefix: 'FAC',
                created_at: new Date(),
                updated_at: new Date()
            }, { transaction });
        } else {
            // Mettre à jour le compteur
            await config.update({
                current_counter: counter,
                updated_at: new Date()
            }, { transaction });
        }

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: `Compteur de référence réinitialisé à ${counter}`,
            data: {
                id: config.id,
                model_type: config.model_type,
                current_counter: config.current_counter,
                prefix: config.prefix
            }
        });
    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur lors de la réinitialisation du compteur:', error);
        
        // Vérifier si l'erreur est due à une table manquante
        if (error.message && error.message.includes("doesn't exist")) {
            return res.status(500).json({
                success: false,
                message: 'La table reference_model_config n\'existe pas',
                error: error.message,
                solution: 'Veuillez exécuter le script SQL : module-document/database/create_reference_model_config.sql'
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la réinitialisation du compteur de référence',
            error: error.message
        });
    }
};

/**
 * Récupérer le dernier ref_externe selon le type de document
 * GET /api/documents/dernier-ref/:type_document_id
 * Query: station_id (optionnel) pour filtrer le dernier document par station
 * Query: user_id (optionnel) — si fourni, inclut ref_counter depuis type_document_ref_counters pour (station_id, user_id, type)
 */
const getDernierRefExterne = async (req, res) => {
    try {
        const type_document_id = parseInt(req.params.type_document_id, 10);
        if (isNaN(type_document_id)) {
            return res.status(400).json({
                success: false,
                message: 'type_document_id invalide'
            });
        }

        const where = { type_document_id };
        if (req.query.station_id !== undefined && req.query.station_id !== '') {
            const station_id = parseInt(req.query.station_id, 10);
            if (!isNaN(station_id)) where.station_id = station_id;
        }

        const doc = await Document.findOne({
            where,
            order: [['id', 'DESC']],
            attributes: ['id', 'ref_externe', 'type_document_id', 'created_at']
        });

        let ref_counter = undefined;
        if (req.query.user_id !== undefined && req.query.user_id !== '') {
            const uid = parseInt(req.query.user_id, 10);
            if (!isNaN(uid)) {
                const sid = parseStationIdForRefCounter(req.query.station_id);
                const row = await TypeDocumentRefCounter.findOne({
                    where: {
                        station_id: sid,
                        user_id: uid,
                        type_document_id
                    },
                    attributes: ['ref_counter']
                });
                ref_counter = row ? Number(row.ref_counter) : 0;
            }
        }

        const data = {
            ref_externe: doc ? doc.ref_externe : null,
            type_document_id,
            document_id: doc ? doc.id : null
        };
        if (ref_counter !== undefined) {
            data.ref_counter = ref_counter;
        }

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error('Erreur getDernierRefExterne:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du dernier ref_externe',
            error: error.message
        });
    }
};

/**
 * Lit ref_counter dans type_document_ref_counters pour (type_document_id, station_id, user_id).
 * GET /api/documents/ref-counter/:type_document_id?station_id=&user_id=
 * Query station_id et user_id strictement obligatoires (station_id peut être 0).
 */
const getTypeDocumentRefCounter = async (req, res) => {
    try {
        const type_document_id = parseInt(req.params.type_document_id, 10);
        if (isNaN(type_document_id) || type_document_id < 1) {
            return res.status(400).json({
                success: false,
                message: 'type_document_id invalide'
            });
        }

        const rawSid = req.query.station_id;
        const rawUid = req.query.user_id;

        if (rawSid === undefined || rawSid === '') {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre query station_id est obligatoire'
            });
        }
        if (rawUid === undefined || rawUid === '') {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre query user_id est obligatoire'
            });
        }

        const station_id = parseInt(rawSid, 10);
        const user_id = parseInt(rawUid, 10);

        if (!Number.isFinite(station_id) || station_id < 0) {
            return res.status(400).json({
                success: false,
                message: 'station_id doit être un entier >= 0'
            });
        }
        if (!Number.isFinite(user_id) || user_id < 0) {
            return res.status(400).json({
                success: false,
                message: 'user_id doit être un entier >= 0'
            });
        }

        const row = await TypeDocumentRefCounter.findOne({
            where: {
                station_id,
                user_id,
                type_document_id
            },
            attributes: ['id', 'ref_counter', 'station_id', 'user_id', 'type_document_id']
        });

        const ref_counter = row ? Number(row.ref_counter) : 0;

        return res.status(200).json({
            success: true,
            data: {
                type_document_id,
                station_id,
                user_id,
                ref_counter
            }
        });
    } catch (error) {
        console.error('Erreur getTypeDocumentRefCounter:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la lecture du compteur',
            error: error.message
        });
    }
};

/**
 * Incrémente ref_counter de 1 pour le triplet (station_id, user_id, type_document_id).
 * PUT /api/documents/ref-counter/increment
 * Body: { type_document_id, user_id, station_id? } — station_id omis → 0
 */
const incrementTypeDocumentRefCounter = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const rawTypeId = req.body.type_document_id;
        const rawUserId = req.body.user_id;

        if (rawTypeId === undefined || rawTypeId === '') {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'type_document_id est obligatoire'
            });
        }
        if (rawUserId === undefined || rawUserId === '') {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'user_id est obligatoire'
            });
        }

        const type_document_id = parseInt(rawTypeId, 10);
        if (isNaN(type_document_id) || type_document_id < 1) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'type_document_id doit être un entier positif'
            });
        }

        const sid = parseStationIdForRefCounter(req.body.station_id);
        const user_id = parseUserIdForRefCounter(rawUserId);

        const typeDocument = await TypeDocument.findByPk(type_document_id, { transaction });
        if (!typeDocument) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Type de document introuvable'
            });
        }

        const counterFindOpts = {
            where: {
                station_id: sid,
                user_id,
                type_document_id
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        };

        let counterRow = await TypeDocumentRefCounter.findOne(counterFindOpts);

        if (!counterRow) {
            try {
                counterRow = await TypeDocumentRefCounter.create({
                    station_id: sid,
                    user_id,
                    type_document_id,
                    ref_counter: 0
                }, { transaction });
            } catch (createErr) {
                if (createErr.name === 'SequelizeUniqueConstraintError') {
                    counterRow = await TypeDocumentRefCounter.findOne(counterFindOpts);
                } else {
                    throw createErr;
                }
            }
        }

        if (!counterRow) {
            await transaction.rollback();
            return res.status(500).json({
                success: false,
                message: 'Impossible de récupérer ou créer la ligne compteur'
            });
        }

        const current = counterRow.ref_counter != null ? Number(counterRow.ref_counter) : 0;
        const newCounter = current + 1;
        await counterRow.update({
            ref_counter: newCounter,
            updated_at: new Date()
        }, { transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: 'Compteur incrémenté',
            data: {
                id: counterRow.id,
                station_id: sid,
                user_id,
                type_document_id,
                ref_counter: newCounter
            }
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur incrementTypeDocumentRefCounter:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'incrémentation du compteur',
            error: error.message
        });
    }
};

module.exports = {
    getDocumentsByClient,
    getDocumentsByClientId,
    getDocumentsByClientIdAndStatut,
    getDocumentsByFournisseurId,
    getDocumentsByFournisseur,
    getDocumentsByFournisseurTypeAndStatut,
    getDocumentsByFournisseurIdAndStatut,
    getFacturesStatsByClientId,
    getFacturesStatsByFournisseurId,
    getFacturesStatsGlobales,
    getFacturesFournisseurStatsGlobales,
    getDocumentsByProjet,
    filterDocuments,
    filterDocumentsByClient,
    filterDocumentsByFournisseur,
    createDocument,
    updateDocument,
    updateDocumentStatut,
    duplicateDocument,
    getDocumentById,
    getDocuments,
    getDocumentsByStatut,
    getDocumentsByStation,
    getDocumentsCountByType,
    getDocumentsCountByTypeWithFilters,
    getDocumentsCountByStatutForStationAndType,
    getDocumentsCountByStatutForStationAndTypeWithFilters,
    getDocumentsVenteByProductId,
    getLignesDocumentsVente,
    getLignesDocumentsAchat,
    getDocumentsAchatByProductId,
    getLastPrixHtByProductId,
    getParametrageDocByDocumentId,
    sendDocumentByEmail,
    getReferenceModelConfig,
    getReferenceModelConfigById,
    getAllReferenceModels,
    updateReferenceModelConfig,
    resetReferenceCounter,
    getDernierRefExterne,
    getTypeDocumentRefCounter,
    incrementTypeDocumentRefCounter
};