const { Paiement, LignePaiement, Avoir, PaiementNonAffecte, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Créer un nouveau paiement
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const createPaiement = async(req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            document_id,
            date_paiement,
            reference,
            montant_total,
            montant_ttc,
            net_a_payer,
            retenue_source = false,
            Montant_RS,
            avec_timbre_fiscal = false,
            Taux_RS,
            montant_timbre_fiscal,
            user_id,
            station_id,
            statut = 'en_attente',
            avoir_id,
            type,
            paiements_non_affectes = [],
            lignes_paiement = [],
            avoir = []
        } = req.body;

        // Validation des champs obligatoires
        if (!user_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le champ user_id est obligatoire'
            });
        }

        // Validation des montants
        if (montant_total !== undefined && parseFloat(montant_total) < 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le montant_total doit être supérieur ou égal à 0'
            });
        }

        // Validation de paiements_non_affectes
        if (paiements_non_affectes && Array.isArray(paiements_non_affectes)) {
            for (const pna of paiements_non_affectes) {
                if (!pna.date || !pna.type || pna.montant === undefined) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: 'Chaque paiement non affecté doit avoir: date, type, et montant'
                    });
                }
            }
        }

        // Vérifier si la colonne paiements_non_affectes existe
        let paiementData = {
            document_id,
            date_paiement: date_paiement || new Date(),
            reference,
            montant_total: montant_total || 0.00,
            montant_ttc: montant_ttc || 0.00,
            net_a_payer: net_a_payer || 0.00,
            retenue_source,
            Montant_RS: Montant_RS || 0.00,
            avec_timbre_fiscal,
            Taux_RS: Taux_RS || 0.0000,
            montant_timbre_fiscal: montant_timbre_fiscal || 0.00,
            user_id,
            station_id,
            statut,
            avoir_id,
            type
        };

        // Ajouter paiements_non_affectes seulement si la colonne existe
        try {
            const [results] = await sequelize.query(`
                SELECT COLUMN_NAME 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_SCHEMA = DATABASE() 
                AND TABLE_NAME = 'paiements' 
                AND COLUMN_NAME = 'paiements_non_affectes'
            `);
            if (results.length > 0) {
                paiementData.paiements_non_affectes = paiements_non_affectes || [];
            }
        } catch (error) {
            console.log('⚠️  Colonne paiements_non_affectes n\'existe pas encore');
        }

        // Créer le paiement
        const paiement = await Paiement.create(paiementData, { transaction });

        // Créer les lignes de paiement si fournies
        const lignesCreated = [];
        if (lignes_paiement && Array.isArray(lignes_paiement) && lignes_paiement.length > 0) {
            for (const ligne of lignes_paiement) {
                // Validation du type de paiement
                const typesValides = ['espece', 'cheque', 'virement', 'traite', 'avoir'];
                if (!ligne.type_paiement || !typesValides.includes(ligne.type_paiement)) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: `Le type_paiement doit être l'un des suivants: ${typesValides.join(', ')}`
                    });
                }

                // Vérifier quelles colonnes existent dans la table lignes_paiement
                const ligneData = {
                    paiement_id: paiement.id,
                    type_paiement: ligne.type_paiement,
                    montant: ligne.montant || 0.00,
                    date_reglement: ligne.date_reglement,
                    solde_primaire: ligne.solde_primaire || 0.00,
                    solde_secondaire: ligne.solde_secondaire || 0.00,
                    solde_type: ligne.solde_type || null,
                    porteur: ligne.porteur,
                    banque_id: ligne.banque_id,
                    numero_cheque: ligne.numero_cheque,
                    informations_virement: ligne.informations_virement,
                    compte_bancaire_id: ligne.compte_bancaire_id,
                    compte_source: ligne.compte_source,
                    numero_traite: ligne.numero_traite,
                    date_echeance: ligne.date_echeance,
                    statut: ligne.statut || 'en_attente'
                };

                // Ajouter document_id seulement si la colonne existe
                try {
                    const [results] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM INFORMATION_SCHEMA.COLUMNS 
                        WHERE TABLE_SCHEMA = DATABASE() 
                        AND TABLE_NAME = 'lignes_paiement' 
                        AND COLUMN_NAME = 'document_id'
                    `);
                    if (results.length > 0) {
                        ligneData.document_id = ligne.document_id || document_id;
                    }
                } catch (error) {
                    console.log('⚠️  Colonne document_id n\'existe pas encore dans lignes_paiement');
                }

                // Ajouter action seulement si la colonne existe
                try {
                    const [results] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM INFORMATION_SCHEMA.COLUMNS 
                        WHERE TABLE_SCHEMA = DATABASE() 
                        AND TABLE_NAME = 'lignes_paiement' 
                        AND COLUMN_NAME = 'action'
                    `);
                    if (results.length > 0) {
                        ligneData.action = ligne.action || 'vide';
                    }
                } catch (error) {
                    console.log('⚠️  Colonne action n\'existe pas encore dans lignes_paiement');
                }

                // Ajouter fichier seulement si la colonne existe
                try {
                    const [results] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM INFORMATION_SCHEMA.COLUMNS 
                        WHERE TABLE_SCHEMA = DATABASE() 
                        AND TABLE_NAME = 'lignes_paiement' 
                        AND COLUMN_NAME = 'fichier'
                    `);
                    if (results.length > 0) {
                        ligneData.fichier = ligne.fichier || null;
                    }
                } catch (error) {
                    console.log('⚠️  Colonne fichier n\'existe pas encore dans lignes_paiement');
                }

                const lignePaiement = await LignePaiement.create(ligneData, { transaction });

                lignesCreated.push(lignePaiement);
            }
        }

        // Créer les avoirs si fournis
        const avoirsCreated = [];
        if (avoir && Array.isArray(avoir) && avoir.length > 0) {
            try {
                await sequelize.query("SELECT 1 FROM avoirs LIMIT 1");
                for (const av of avoir) {
                    if (!av.montant) {
                        await transaction.rollback();
                        return res.status(400).json({
                            success: false,
                            message: 'Chaque avoir doit avoir un montant'
                        });
                    }

                    const avoirCreated = await Avoir.create({
                        paiement_id: paiement.id,
                        document_id: av.document_id || document_id,
                        montant: av.montant || 0.00,
                        reference: av.reference,
                        action: av.action || 'vide'
                    }, { transaction });

                    avoirsCreated.push(avoirCreated);
                }
            } catch (error) {
                console.log('⚠️  Table avoirs n\'existe pas encore, impossible de créer les avoirs');
            }
        }

        // Créer les paiements non affectés si fournis
        const paiementsNonAffectesCreated = [];
        if (paiements_non_affectes && Array.isArray(paiements_non_affectes) && paiements_non_affectes.length > 0) {
            try {
                await sequelize.query("SELECT 1 FROM paiements_non_affectes LIMIT 1");
                for (const pna of paiements_non_affectes) {
                    if (!pna.date || !pna.type || pna.montant === undefined) {
                        await transaction.rollback();
                        return res.status(400).json({
                            success: false,
                            message: 'Chaque paiement non affecté doit avoir: date, type, et montant'
                        });
                    }

                    const pnaCreated = await PaiementNonAffecte.create({
                        paiement_id: paiement.id,
                        document_id: pna.document_id || document_id,
                        date: pna.date,
                        type: pna.type,
                        numero: pna.numero,
                        montant: pna.montant || 0.00,
                        reference: pna.reference,
                        action: pna.action || 'vide'
                    }, { transaction });

                    paiementsNonAffectesCreated.push(pnaCreated);
                }
            } catch (error) {
                console.log('⚠️  Table paiements_non_affectes n\'existe pas encore, impossible de créer les paiements non affectés');
            }
        }

        // Valider la transaction
        await transaction.commit();

        // Récupérer le paiement avec ses lignes, avoirs et paiements non affectés
        const includes = [
            {
                model: LignePaiement,
                as: 'lignes_paiement',
                required: false
            }
        ];

        // Ajouter Avoir si la table existe
        try {
            await sequelize.query("SELECT 1 FROM avoirs LIMIT 1");
            includes.push({
                model: Avoir,
                as: 'avoir',
                required: false
            });
        } catch (error) {
            // Table n'existe pas encore
        }

        // Ajouter PaiementNonAffecte si la table existe
        try {
            await sequelize.query("SELECT 1 FROM paiements_non_affectes LIMIT 1");
            includes.push({
                model: PaiementNonAffecte,
                as: 'paiements_non_affectes',
                required: false
            });
        } catch (error) {
            // Table n'existe pas encore
        }

        const paiementWithLignes = await Paiement.findByPk(paiement.id, {
            include: includes
        });

        res.status(201).json({
            success: true,
            message: 'Paiement créé avec succès',
            data: {
                paiement: paiementWithLignes.toJSON()
            }
        });

    } catch (error) {
        // Annuler la transaction en cas d'erreur
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('❌ Erreur création paiement:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création du paiement',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer un paiement par son ID
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getPaiementById = async(req, res) => {
    try {
        const paiementId = req.params.id;

        // Vérifier si la table avoirs existe avant de l'inclure
        const includes = [
            {
                model: LignePaiement,
                as: 'lignes_paiement',
                required: false
            }
        ];

        // Essayer d'ajouter Avoir seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM avoirs LIMIT 1");
            includes.push({
                model: Avoir,
                as: 'avoir',
                required: false
            });
        } catch (error) {
            console.log('⚠️  Table avoirs n\'existe pas encore, continuation sans avoir');
        }

        // Essayer d'ajouter PaiementNonAffecte seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM paiements_non_affectes LIMIT 1");
            includes.push({
                model: PaiementNonAffecte,
                as: 'paiements_non_affectes',
                required: false
            });
            console.log(`[getPaiementById] ✅ Table paiements_non_affectes trouvée, inclusion dans la requête`);
        } catch (error) {
            console.log('⚠️  Table paiements_non_affectes n\'existe pas encore, continuation sans paiements_non_affectes');
            console.log('⚠️  Erreur détail:', error.message);
        }

        console.log(`[getPaiementById] Includes configurés:`, includes.map(inc => inc.as || inc.model.name));

        const paiement = await Paiement.findByPk(paiementId, {
            include: includes
        });

        if (!paiement) {
            return res.status(404).json({
                success: false,
                message: 'Paiement non trouvé'
            });
        }

        // S'assurer que paiements_non_affectes est présent dans la réponse (même si vide)
        const paiementData = paiement.toJSON();
        
        // Si paiements_non_affectes n'est pas présent, initialiser avec un array vide
        if (!paiementData.paiements_non_affectes) {
            paiementData.paiements_non_affectes = [];
            console.log(`[getPaiementById] ⚠️  Aucun paiement non affecté dans la réponse pour le paiement ${paiementId}`);
            
            // Vérifier manuellement si des données existent dans la table
            try {
                const [results] = await sequelize.query(`
                    SELECT COUNT(*) as count 
                    FROM paiements_non_affectes 
                    WHERE paiement_id = ?
                `, {
                    replacements: [paiementId]
                });
                if (results.length > 0 && results[0].count > 0) {
                    console.log(`[getPaiementById] ⚠️  ATTENTION: ${results[0].count} paiement(s) non affecté(s) existe(nt) dans la DB mais n'a/ont pas été récupéré(s) par Sequelize!`);
                    // Récupérer manuellement
                    const [pnaResults] = await sequelize.query(`
                        SELECT * FROM paiements_non_affectes WHERE paiement_id = ?
                    `, {
                        replacements: [paiementId]
                    });
                    paiementData.paiements_non_affectes = pnaResults;
                }
            } catch (error) {
                console.log(`[getPaiementById] Table paiements_non_affectes n'existe pas ou erreur:`, error.message);
            }
        } else {
            console.log(`[getPaiementById] ✅ ${paiementData.paiements_non_affectes.length} paiement(s) non affecté(s) trouvé(s)`);
        }

        res.status(200).json({
            success: true,
            message: 'Paiement récupéré avec succès',
            data: {
                paiement: paiementData
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération paiement:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du paiement',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer tous les paiements avec pagination
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getPaiements = async(req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        // Options de recherche
        const whereClause = {};

        // Filtre par statut
        if (req.query.statut) {
            whereClause.statut = req.query.statut;
        }

        // Filtre par user_id
        if (req.query.user_id) {
            whereClause.user_id = req.query.user_id;
        }

        // Filtre par station_id
        if (req.query.station_id) {
            whereClause.station_id = req.query.station_id;
        }

        // Filtre par document_id
        if (req.query.document_id) {
            whereClause.document_id = req.query.document_id;
        }

        // Filtre par date_paiement (from)
        if (req.query.date_from) {
            whereClause.date_paiement = {
                [Op.gte]: new Date(req.query.date_from)
            };
        }

        // Filtre par date_paiement (to)
        if (req.query.date_to) {
            whereClause.date_paiement = {
                ...whereClause.date_paiement,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        // Recherche par référence
        if (req.query.reference) {
            whereClause.reference = {
                [Op.like]: `%${req.query.reference}%`
            };
        }

        // Filtre par type
        if (req.query.type) {
            whereClause.type = req.query.type;
        }

        // Filtre par avoir_id
        if (req.query.avoir_id) {
            whereClause.avoir_id = req.query.avoir_id;
        }

        // Vérifier si les tables existent avant de les inclure
        const includes = [
            {
                model: LignePaiement,
                as: 'lignes_paiement',
                required: false
            }
        ];

        // Essayer d'ajouter Avoir seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM avoirs LIMIT 1");
            includes.push({
                model: Avoir,
                as: 'avoir',
                required: false
            });
        } catch (error) {
            console.log('⚠️  Table avoirs n\'existe pas encore, continuation sans avoir');
        }

        // Essayer d'ajouter PaiementNonAffecte seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM paiements_non_affectes LIMIT 1");
            includes.push({
                model: PaiementNonAffecte,
                as: 'paiements_non_affectes',
                required: false
            });
        } catch (error) {
            console.log('⚠️  Table paiements_non_affectes n\'existe pas encore, continuation sans paiements_non_affectes');
        }

        // Vérifier si la colonne paiements_non_affectes existe pour l'inclure dans les attributs
        let attributes = undefined;
        try {
            const [results] = await sequelize.query(`
                SELECT COLUMN_NAME 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_SCHEMA = DATABASE() 
                AND TABLE_NAME = 'paiements' 
                AND COLUMN_NAME = 'paiements_non_affectes'
            `);
            if (results.length > 0) {
                attributes = { include: ['paiements_non_affectes'] };
            }
        } catch (error) {
            console.log('⚠️  Colonne paiements_non_affectes n\'existe pas encore');
        }

        const { count, rows: paiements } = await Paiement.findAndCountAll({
            where: whereClause,
            include: includes,
            attributes: attributes,
            limit,
            offset,
            order: [
                ['created_at', 'DESC']
            ]
        });

        // S'assurer que paiements_non_affectes est présent dans chaque paiement
        const paiementsWithData = await Promise.all(paiements.map(async (p) => {
            const paiementData = p.toJSON();
            
            // Si paiements_non_affectes n'est pas présent mais la colonne existe, le récupérer manuellement
            if (!paiementData.paiements_non_affectes) {
                try {
                    const [results] = await sequelize.query(`
                        SELECT paiements_non_affectes 
                        FROM paiements 
                        WHERE id = ?
                    `, {
                        replacements: [p.id]
                    });
                    if (results.length > 0 && results[0].paiements_non_affectes) {
                        paiementData.paiements_non_affectes = typeof results[0].paiements_non_affectes === 'string' 
                            ? JSON.parse(results[0].paiements_non_affectes) 
                            : results[0].paiements_non_affectes;
                    } else {
                        paiementData.paiements_non_affectes = [];
                    }
                } catch (error) {
                    paiementData.paiements_non_affectes = [];
                }
            }
            
            return paiementData;
        }));

        const totalPages = Math.ceil(count / limit);

        res.status(200).json({
            success: true,
            message: 'Paiements récupérés avec succès',
            data: {
                paiements: paiementsWithData,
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
        console.error('❌ Erreur récupération paiements:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des paiements',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Mettre à jour un paiement existant
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const updatePaiement = async(req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const paiementId = req.params.id;
        const {
            document_id,
            date_paiement,
            reference,
            montant_total,
            montant_ttc,
            net_a_payer,
            retenue_source,
            Montant_RS,
            avec_timbre_fiscal,
            Taux_RS,
            montant_timbre_fiscal,
            user_id,
            station_id,
            statut,
            avoir_id,
            type,
            paiements_non_affectes,
            lignes_paiement,
            avoir
        } = req.body;

        // Vérifier que le paiement existe
        const existingPaiement = await Paiement.findByPk(paiementId, { transaction });
        if (!existingPaiement) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Paiement non trouvé'
            });
        }

        // Validation des montants si fournis
        if (montant_total !== undefined && parseFloat(montant_total) < 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le montant_total doit être supérieur ou égal à 0'
            });
        }

        // Mettre à jour le paiement
        const updateData = {};
        if (document_id !== undefined) updateData.document_id = document_id;
        if (date_paiement !== undefined) updateData.date_paiement = date_paiement;
        if (reference !== undefined) updateData.reference = reference;
        if (montant_total !== undefined) updateData.montant_total = montant_total;
        if (montant_ttc !== undefined) updateData.montant_ttc = montant_ttc;
        if (net_a_payer !== undefined) updateData.net_a_payer = net_a_payer;
        if (retenue_source !== undefined) updateData.retenue_source = retenue_source;
        if (Montant_RS !== undefined) updateData.Montant_RS = Montant_RS;
        if (avec_timbre_fiscal !== undefined) updateData.avec_timbre_fiscal = avec_timbre_fiscal;
        if (Taux_RS !== undefined) updateData.Taux_RS = Taux_RS;
        if (montant_timbre_fiscal !== undefined) updateData.montant_timbre_fiscal = montant_timbre_fiscal;
        if (user_id !== undefined) updateData.user_id = user_id;
        if (station_id !== undefined) updateData.station_id = station_id;
        if (statut !== undefined) updateData.statut = statut;
        if (avoir_id !== undefined) updateData.avoir_id = avoir_id;
        if (type !== undefined) updateData.type = type;
        // Note: paiements_non_affectes sera géré via la table séparée plus bas

        await existingPaiement.update(updateData, { transaction });

        // Mettre à jour les lignes de paiement si fournies
        if (lignes_paiement !== undefined && Array.isArray(lignes_paiement)) {
            // Supprimer les anciennes lignes
            await LignePaiement.destroy({
                where: { paiement_id: paiementId },
                transaction
            });

            // Créer les nouvelles lignes
            for (const ligne of lignes_paiement) {
                const typesValides = ['espece', 'cheque', 'virement', 'traite', 'avoir'];
                if (!ligne.type_paiement || !typesValides.includes(ligne.type_paiement)) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: `Le type_paiement doit être l'un des suivants: ${typesValides.join(', ')}`
                    });
                }

                // Vérifier quelles colonnes existent dans la table lignes_paiement
                const ligneData = {
                    paiement_id: paiementId,
                    type_paiement: ligne.type_paiement,
                    montant: ligne.montant || 0.00,
                    date_reglement: ligne.date_reglement,
                    solde_primaire: ligne.solde_primaire || 0.00,
                    solde_secondaire: ligne.solde_secondaire || 0.00,
                    solde_type: ligne.solde_type || null,
                    porteur: ligne.porteur,
                    banque_id: ligne.banque_id,
                    numero_cheque: ligne.numero_cheque,
                    informations_virement: ligne.informations_virement,
                    compte_bancaire_id: ligne.compte_bancaire_id,
                    compte_source: ligne.compte_source,
                    numero_traite: ligne.numero_traite,
                    date_echeance: ligne.date_echeance,
                    statut: ligne.statut || 'en_attente'
                };

                // Ajouter document_id seulement si la colonne existe
                try {
                    const [results] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM INFORMATION_SCHEMA.COLUMNS 
                        WHERE TABLE_SCHEMA = DATABASE() 
                        AND TABLE_NAME = 'lignes_paiement' 
                        AND COLUMN_NAME = 'document_id'
                    `);
                    if (results.length > 0) {
                        ligneData.document_id = ligne.document_id || existingPaiement.document_id;
                    }
                } catch (error) {
                    console.log('⚠️  Colonne document_id n\'existe pas encore dans lignes_paiement');
                }

                // Ajouter action seulement si la colonne existe
                try {
                    const [results] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM INFORMATION_SCHEMA.COLUMNS 
                        WHERE TABLE_SCHEMA = DATABASE() 
                        AND TABLE_NAME = 'lignes_paiement' 
                        AND COLUMN_NAME = 'action'
                    `);
                    if (results.length > 0) {
                        ligneData.action = ligne.action || 'vide';
                    }
                } catch (error) {
                    console.log('⚠️  Colonne action n\'existe pas encore dans lignes_paiement');
                }

                // Ajouter fichier seulement si la colonne existe
                try {
                    const [results] = await sequelize.query(`
                        SELECT COLUMN_NAME 
                        FROM INFORMATION_SCHEMA.COLUMNS 
                        WHERE TABLE_SCHEMA = DATABASE() 
                        AND TABLE_NAME = 'lignes_paiement' 
                        AND COLUMN_NAME = 'fichier'
                    `);
                    if (results.length > 0) {
                        ligneData.fichier = ligne.fichier || null;
                    }
                } catch (error) {
                    console.log('⚠️  Colonne fichier n\'existe pas encore dans lignes_paiement');
                }

                await LignePaiement.create(ligneData, { transaction });
            }
        }

        // Mettre à jour les avoirs si fournis
        if (avoir !== undefined && Array.isArray(avoir)) {
            try {
                await sequelize.query("SELECT 1 FROM avoirs LIMIT 1");
                // Supprimer les anciens avoirs
                await Avoir.destroy({
                    where: { paiement_id: paiementId },
                    transaction
                });

                // Créer les nouveaux avoirs
                for (const av of avoir) {
                    if (!av.montant) {
                        await transaction.rollback();
                        return res.status(400).json({
                            success: false,
                            message: 'Chaque avoir doit avoir un montant'
                        });
                    }

                    await Avoir.create({
                        paiement_id: paiementId,
                        document_id: av.document_id || existingPaiement.document_id,
                        montant: av.montant || 0.00,
                        reference: av.reference,
                        action: av.action || 'vide'
                    }, { transaction });
                }
            } catch (error) {
                console.log('⚠️  Table avoirs n\'existe pas encore');
            }
        }

        // Mettre à jour les paiements non affectés si fournis
        if (paiements_non_affectes !== undefined && Array.isArray(paiements_non_affectes)) {
            try {
                await sequelize.query("SELECT 1 FROM paiements_non_affectes LIMIT 1");
                // Supprimer les anciens paiements non affectés
                await PaiementNonAffecte.destroy({
                    where: { paiement_id: paiementId },
                    transaction
                });

                // Créer les nouveaux paiements non affectés
                for (const pna of paiements_non_affectes) {
                    if (!pna.date || !pna.type || pna.montant === undefined) {
                        await transaction.rollback();
                        return res.status(400).json({
                            success: false,
                            message: 'Chaque paiement non affecté doit avoir: date, type, et montant'
                        });
                    }

                    await PaiementNonAffecte.create({
                        paiement_id: paiementId,
                        document_id: pna.document_id || existingPaiement.document_id,
                        date: pna.date,
                        type: pna.type,
                        numero: pna.numero,
                        montant: pna.montant || 0.00,
                        reference: pna.reference,
                        action: pna.action || 'vide'
                    }, { transaction });
                }
            } catch (error) {
                console.log('⚠️  Table paiements_non_affectes n\'existe pas encore');
            }
        }

        // Valider la transaction
        await transaction.commit();

        // Récupérer le paiement mis à jour avec ses lignes et avoirs
        const includes = [
            {
                model: LignePaiement,
                as: 'lignes_paiement',
                required: false
            }
        ];

        // Essayer d'ajouter Avoir seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM avoirs LIMIT 1");
            includes.push({
                model: Avoir,
                as: 'avoir',
                required: false
            });
        } catch (error) {
            console.log('⚠️  Table avoirs n\'existe pas encore, continuation sans avoir');
        }

        // Essayer d'ajouter PaiementNonAffecte seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM paiements_non_affectes LIMIT 1");
            includes.push({
                model: PaiementNonAffecte,
                as: 'paiements_non_affectes',
                required: false
            });
        } catch (error) {
            console.log('⚠️  Table paiements_non_affectes n\'existe pas encore, continuation sans paiements_non_affectes');
        }

        const paiementUpdated = await Paiement.findByPk(paiementId, {
            include: includes
        });

        res.status(200).json({
            success: true,
            message: 'Paiement mis à jour avec succès',
            data: {
                paiement: paiementUpdated.toJSON()
            }
        });

    } catch (error) {
        // Annuler la transaction en cas d'erreur
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('❌ Erreur mise à jour paiement:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du paiement',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Supprimer un paiement
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const deletePaiement = async(req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const paiementId = req.params.id;

        // Vérifier que le paiement existe
        const existingPaiement = await Paiement.findByPk(paiementId, { transaction });
        if (!existingPaiement) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Paiement non trouvé'
            });
        }

        // Supprimer le paiement
        await existingPaiement.destroy({ transaction });

        // Valider la transaction
        await transaction.commit();

        res.status(200).json({
            success: true,
            message: 'Paiement supprimé avec succès',
            data: {
                paiement_id: paiementId
            }
        });

    } catch (error) {
        // Annuler la transaction en cas d'erreur
        if (!transaction.finished) {
            await transaction.rollback();
        }

        console.error('❌ Erreur suppression paiement:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression du paiement',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer tous les paiements d'un document spécifique
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
const getPaiementsByDocumentId = async(req, res) => {
    try {
        const documentId = req.params.document_id;

        if (!documentId) {
            return res.status(400).json({
                success: false,
                message: 'Le document_id est requis'
            });
        }

        // Vérifier si les tables existent avant de les inclure
        const includes = [
            {
                model: LignePaiement,
                as: 'lignes_paiement',
                required: false
            }
        ];

        // Essayer d'ajouter Avoir seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM avoirs LIMIT 1");
            includes.push({
                model: Avoir,
                as: 'avoir',
                required: false
            });
        } catch (error) {
            console.log('⚠️  Table avoirs n\'existe pas encore, continuation sans avoir');
        }

        // Essayer d'ajouter PaiementNonAffecte seulement si la table existe
        try {
            await sequelize.query("SELECT 1 FROM paiements_non_affectes LIMIT 1");
            includes.push({
                model: PaiementNonAffecte,
                as: 'paiements_non_affectes',
                required: false
            });
        } catch (error) {
            console.log('⚠️  Table paiements_non_affectes n\'existe pas encore, continuation sans paiements_non_affectes');
        }

        // Récupérer tous les paiements pour ce document
        const paiements = await Paiement.findAll({
            where: {
                document_id: documentId
            },
            include: includes,
            order: [['date_paiement', 'DESC']]
        });

        // Transformer les résultats et s'assurer que paiements_non_affectes est présent
        const paiementsData = paiements.map(paiement => {
            const paiementData = paiement.toJSON();
            
            // S'assurer que paiements_non_affectes est présent (même si vide)
            if (!paiementData.paiements_non_affectes) {
                paiementData.paiements_non_affectes = [];
            }

            return paiementData;
        });

        res.status(200).json({
            success: true,
            message: `Paiements récupérés avec succès pour le document ${documentId}`,
            data: {
                document_id: parseInt(documentId),
                total: paiementsData.length,
                paiements: paiementsData
            }
        });

    } catch (error) {
        console.error('❌ Erreur récupération paiements par document_id:', error);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des paiements',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    createPaiement,
    getPaiementById,
    getPaiements,
    getPaiementsByDocumentId,
    updatePaiement,
    deletePaiement
};

