const { ChequeTraite, Tresorerie, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Créer un nouveau chèque/traite
 */
const createChequeTraite = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        console.log('📥 POST /cheques-traites - Requête reçue');
        console.log('📦 Body complet:', JSON.stringify(req.body, null, 2));

        const {
            type_operation,
            type,
            client_id,
            solde_type,
            numero_cheque,
            contact,
            porteur,
            banque_id,
            date_paiement,
            date_echeance,
            date_reglement,
            note,
            depuis,
            montant,
            statut = 'en_attente',
            tresorerie_id,
            station_id,
            user_id
        } = req.body;

        // Validation des champs obligatoires
        if (!type_operation || !type || !numero_cheque || !date_paiement || !montant || !station_id || !user_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs type_operation, type, numero_cheque, date_paiement, montant, station_id et user_id sont obligatoires'
            });
        }

        // Validation des valeurs enum
        if (!['emis', 'recu'].includes(type_operation)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'type_operation doit être "emis" ou "recu"'
            });
        }

        if (!['cheque', 'traite'].includes(type)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'type doit être "cheque" ou "traite"'
            });
        }

        if (solde_type && !['primaire', 'secondaire'].includes(solde_type)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'solde_type doit être "primaire" ou "secondaire"'
            });
        }

        // Validation du statut
        const statutsValides = ['actif', 'annule', 'valide', 'en_attente', 'en_cours', 'payé', 'non_payé', 'rejete'];
        if (statut && !statutsValides.includes(statut)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: `statut doit être l'un des suivants: ${statutsValides.join(', ')}`
            });
        }

        // Vérifier si tresorerie_id existe (si fourni)
        if (tresorerie_id) {
            const tresorerie = await Tresorerie.findByPk(tresorerie_id, { transaction });
            if (!tresorerie) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: `Opération de trésorerie avec ID ${tresorerie_id} introuvable`
                });
            }
        }

        // Créer le chèque/traite
        const chequeTraite = await ChequeTraite.create({
            type_operation,
            type,
            client_id: client_id || null,
            solde_type: solde_type || null,
            numero_cheque,
            contact: contact || null,
            porteur: porteur || null,
            banque_id: banque_id || null,
            date_paiement,
            date_echeance: date_echeance || null,
            date_reglement: date_reglement || null,
            note: note || null,
            depuis: depuis || null,
            montant: parseFloat(montant),
            statut,
            tresorerie_id: tresorerie_id || null,
            station_id,
            user_id
        }, { transaction });

        await transaction.commit();

        console.log(`✅ Chèque/traite créé avec ID: ${chequeTraite.id}`);

        // Vérifier le statut réellement stocké dans la DB avec une requête SQL directe
        const [statutResults] = await sequelize.query(
            `SELECT statut FROM cheque_traite WHERE id = :id LIMIT 1`,
            {
                replacements: { id: chequeTraite.id },
                type: sequelize.QueryTypes.SELECT
            }
        );
        const statutDB = statutResults ? statutResults.statut : null;
        console.log(`🔍 Statut récupéré depuis la DB (SQL direct): ${statutDB}, Statut original: ${statut}, Statut après create: ${chequeTraite.statut}`);

        // Si le statut n'a pas été enregistré correctement, mettre à jour avec une requête SQL directe
        if (!statutDB && statut) {
            console.log(`⚠️ Le statut n'a pas été enregistré correctement. Tentative de mise à jour avec SQL direct...`);
            try {
                await sequelize.query(
                    `UPDATE cheque_traite SET statut = :statut WHERE id = :id`,
                    {
                        replacements: { statut: statut, id: chequeTraite.id },
                        type: sequelize.QueryTypes.UPDATE
                    }
                );
                console.log(`✅ Statut mis à jour avec SQL direct: ${statut}`);
            } catch (updateError) {
                console.error(`❌ Erreur lors de la mise à jour du statut:`, updateError.message);
            }
        }

        // Récupérer le chèque/traite avec les relations
        const chequeTraiteWithRelations = await ChequeTraite.findByPk(chequeTraite.id, {
            include: [
                {
                    model: Tresorerie,
                    as: 'tresorerie',
                    required: false
                }
            ]
        });

        // Si client_id existe, récupérer les informations du client depuis la base de données externe
        let clientInfo = null;
        if (chequeTraiteWithRelations.client_id) {
            try {
                const clientResults = await sequelize.query(
                    `SELECT id, nom_prenom FROM erp_client.clients WHERE id = :client_id LIMIT 1`,
                    {
                        replacements: { client_id: chequeTraiteWithRelations.client_id },
                        type: sequelize.QueryTypes.SELECT
                    }
                );

                if (clientResults && clientResults.length > 0) {
                    clientInfo = {
                        id: clientResults[0].id,
                        nom_client: clientResults[0].nom_prenom
                    };
                }
            } catch (clientError) {
                console.warn(`⚠️ Impossible de récupérer les informations du client ${chequeTraiteWithRelations.client_id}:`, clientError.message);
            }
        }

        // Formater la réponse de la même manière que getChequeTraiteById
        const response = {
            success: true,
            message: 'Chèque/traite créé avec succès',
            data: {
                id: chequeTraiteWithRelations.id,
                type_operation: chequeTraiteWithRelations.type_operation,
                type: chequeTraiteWithRelations.type,
                client: clientInfo ? [clientInfo] : [],
                solde_type: chequeTraiteWithRelations.solde_type,
                numero_cheque: chequeTraiteWithRelations.numero_cheque,
                contact: chequeTraiteWithRelations.contact,
                porteur: chequeTraiteWithRelations.porteur,
                banque_id: chequeTraiteWithRelations.banque_id,
                date_paiement: chequeTraiteWithRelations.date_paiement,
                date_echeance: chequeTraiteWithRelations.date_echeance,
                date_reglement: chequeTraiteWithRelations.date_reglement,
                note: chequeTraiteWithRelations.note,
                depuis: chequeTraiteWithRelations.depuis,
                montant: chequeTraiteWithRelations.montant ? chequeTraiteWithRelations.montant.toString() : '0.000',
                statut: statutDB || chequeTraiteWithRelations.statut || statut || 'en_attente', // Priorité: statut DB direct > statut Sequelize > statut original > défaut
                tresorerie: chequeTraiteWithRelations.tresorerie,
                tresorerie_id: chequeTraiteWithRelations.tresorerie_id
            }
        };

        return res.status(201).json(response);

    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur lors de la création du chèque/traite:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la création du chèque/traite',
            error: error.message
        });
    }
};

/**
 * Récupérer tous les chèques/traites avec pagination et filtres
 */
const getAllChequesTraites = async (req, res) => {
    try {
        console.log('📥 GET /cheques-traites - Requête reçue');
        
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        // Construire les filtres
        const where = {};
        if (req.query.station_id) where.station_id = parseInt(req.query.station_id);
        if (req.query.type_operation) where.type_operation = req.query.type_operation;
        if (req.query.type) where.type = req.query.type;
        if (req.query.statut) where.statut = req.query.statut;
        if (req.query.client_id) where.client_id = parseInt(req.query.client_id);
        if (req.query.banque_id) where.banque_id = parseInt(req.query.banque_id);
        if (req.query.solde_type) where.solde_type = req.query.solde_type;
        
        // Filtres de date
        if (req.query.date_paiement_from) {
            where.date_paiement = { [Op.gte]: req.query.date_paiement_from };
        }
        if (req.query.date_paiement_to) {
            where.date_paiement = {
                ...where.date_paiement,
                [Op.lte]: req.query.date_paiement_to
            };
        }
        if (req.query.date_echeance_from) {
            where.date_echeance = { [Op.gte]: req.query.date_echeance_from };
        }
        if (req.query.date_echeance_to) {
            where.date_echeance = {
                ...where.date_echeance,
                [Op.lte]: req.query.date_echeance_to
            };
        }

        // Recherche par numéro de chèque (LIKE)
        if (req.query.numero_cheque) {
            where.numero_cheque = { [Op.like]: `%${req.query.numero_cheque}%` };
        }

        console.log('🔍 Recherche avec where:', where);

        const { count, rows } = await ChequeTraite.findAndCountAll({
            where,
            include: [
                {
                    model: Tresorerie,
                    as: 'tresorerie',
                    required: false
                }
            ],
            order: [['date_paiement', 'DESC'], ['created_at', 'DESC']],
            limit,
            offset
        });

        console.log(`✅ Trouvé ${count} chèque(s)/traite(s)`);

        // Récupérer les informations des clients pour chaque chèque/traite
        const chequesTraitesWithClients = await Promise.all(
            rows.map(async (chequeTraite) => {
                let clientInfo = null;
                if (chequeTraite.client_id) {
                    try {
                        const clientResults = await sequelize.query(
                            `SELECT id, nom_prenom FROM erp_client.clients WHERE id = :client_id LIMIT 1`,
                            {
                                replacements: { client_id: chequeTraite.client_id },
                                type: sequelize.QueryTypes.SELECT
                            }
                        );

                        if (clientResults && clientResults.length > 0) {
                            clientInfo = {
                                id: clientResults[0].id,
                                nom_client: clientResults[0].nom_prenom
                            };
                        }
                    } catch (clientError) {
                        console.warn(`⚠️ Impossible de récupérer les informations du client ${chequeTraite.client_id}:`, clientError.message);
                    }
                }

                // Récupérer le statut directement depuis la DB si Sequelize ne le récupère pas correctement
                let statutReel = chequeTraite.statut;
                if (!statutReel) {
                    try {
                        const [statutResults] = await sequelize.query(
                            `SELECT statut FROM cheque_traite WHERE id = :id LIMIT 1`,
                            {
                                replacements: { id: chequeTraite.id },
                                type: sequelize.QueryTypes.SELECT
                            }
                        );
                        statutReel = statutResults ? statutResults.statut : 'en_attente';
                    } catch (statutError) {
                        console.warn(`⚠️ Impossible de récupérer le statut pour ${chequeTraite.id}:`, statutError.message);
                        statutReel = 'en_attente';
                    }
                }

                return {
                    id: chequeTraite.id,
                    type_operation: chequeTraite.type_operation,
                    type: chequeTraite.type,
                    client: clientInfo ? [clientInfo] : [],
                    solde_type: chequeTraite.solde_type,
                    numero_cheque: chequeTraite.numero_cheque,
                    contact: chequeTraite.contact,
                    porteur: chequeTraite.porteur,
                    banque_id: chequeTraite.banque_id,
                    date_paiement: chequeTraite.date_paiement,
                    date_echeance: chequeTraite.date_echeance,
                    date_reglement: chequeTraite.date_reglement,
                    note: chequeTraite.note,
                    depuis: chequeTraite.depuis,
                    montant: chequeTraite.montant.toString(),
                    statut: statutReel,
                    tresorerie: chequeTraite.tresorerie,
                    tresorerie_id: chequeTraite.tresorerie_id,
                    station_id: chequeTraite.station_id,
                    user_id: chequeTraite.user_id,
                    created_at: chequeTraite.created_at,
                    updated_at: chequeTraite.updated_at
                };
            })
        );

        return res.status(200).json({
            success: true,
            data: {
                cheques_traites: chequesTraitesWithClients,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });

    } catch (error) {
        console.error('❌ Erreur lors de la récupération des chèques/traites:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des chèques/traites',
            error: error.message
        });
    }
};

/**
 * Récupérer un chèque/traite par ID
 */
const getChequeTraiteById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'L\'ID du chèque/traite est obligatoire'
            });
        }

        const chequeTraite = await ChequeTraite.findByPk(id, {
            include: [
                {
                    model: Tresorerie,
                    as: 'tresorerie',
                    required: false
                }
            ]
        });

        if (!chequeTraite) {
            return res.status(404).json({
                success: false,
                message: `Chèque/traite avec ID ${id} introuvable`
            });
        }

        // Si client_id existe, récupérer les informations du client depuis la base de données externe
        let clientInfo = null;
        if (chequeTraite.client_id) {
            try {
                // Requête SQL brute pour récupérer les informations du client depuis erp_client.clients
                const clientResults = await sequelize.query(
                    `SELECT id, nom_prenom FROM erp_client.clients WHERE id = :client_id LIMIT 1`,
                    {
                        replacements: { client_id: chequeTraite.client_id },
                        type: sequelize.QueryTypes.SELECT
                    }
                );

                if (clientResults && clientResults.length > 0) {
                    clientInfo = {
                        id: clientResults[0].id,
                        nom_client: clientResults[0].nom_prenom
                    };
                }
            } catch (clientError) {
                console.warn('⚠️ Impossible de récupérer les informations du client:', clientError.message);
            }
        }

        // Récupérer le statut directement depuis la DB si Sequelize ne le récupère pas correctement
        let statutReel = chequeTraite.statut;
        if (!statutReel) {
            try {
                const [statutResults] = await sequelize.query(
                    `SELECT statut FROM cheque_traite WHERE id = :id LIMIT 1`,
                    {
                        replacements: { id: chequeTraite.id },
                        type: sequelize.QueryTypes.SELECT
                    }
                );
                statutReel = statutResults ? statutResults.statut : 'en_attente';
            } catch (statutError) {
                console.warn(`⚠️ Impossible de récupérer le statut pour ${chequeTraite.id}:`, statutError.message);
                statutReel = 'en_attente';
            }
        }

        // Formater la réponse selon l'interface TypeScript fournie
        const response = {
            success: true,
            data: {
                id: chequeTraite.id,
                type_operation: chequeTraite.type_operation,
                type: chequeTraite.type,
                client: clientInfo ? [clientInfo] : [],
                solde_type: chequeTraite.solde_type,
                numero_cheque: chequeTraite.numero_cheque,
                contact: chequeTraite.contact,
                porteur: chequeTraite.porteur,
                banque_id: chequeTraite.banque_id,
                date_paiement: chequeTraite.date_paiement,
                date_echeance: chequeTraite.date_echeance,
                date_reglement: chequeTraite.date_reglement,
                note: chequeTraite.note,
                depuis: chequeTraite.depuis,
                montant: chequeTraite.montant.toString(),
                statut: statutReel,
                tresorerie: chequeTraite.tresorerie,
                tresorerie_id: chequeTraite.tresorerie_id
            }
        };

        return res.status(200).json(response);

    } catch (error) {
        console.error('❌ Erreur lors de la récupération du chèque/traite:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du chèque/traite',
            error: error.message
        });
    }
};

/**
 * Supprimer un chèque/traite par ID
 */
const deleteChequeTraite = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { id } = req.params;

        if (!id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'L\'ID du chèque/traite est obligatoire'
            });
        }

        const chequeTraite = await ChequeTraite.findByPk(id, { transaction });

        if (!chequeTraite) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Chèque/traite avec ID ${id} introuvable`
            });
        }

        // Supprimer le chèque/traite
        await chequeTraite.destroy({ transaction });

        await transaction.commit();

        console.log(`✅ Chèque/traite supprimé avec ID: ${id}`);

        return res.status(200).json({
            success: true,
            message: 'Chèque/traite supprimé avec succès'
        });

    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur lors de la suppression du chèque/traite:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression du chèque/traite',
            error: error.message
        });
    }
};

/**
 * Mettre à jour le statut d'un chèque/traite
 */
const updateChequeTraiteStatut = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { statut } = req.body;

        if (!id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'L\'ID du chèque/traite est obligatoire'
            });
        }

        if (!statut) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le champ statut est obligatoire'
            });
        }

        // Validation du statut
        const statutsValides = ['actif', 'annule', 'valide', 'en_attente', 'en_cours', 'payé', 'non_payé', 'rejete'];
        if (!statutsValides.includes(statut)) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: `statut doit être l'un des suivants: ${statutsValides.join(', ')}`
            });
        }

        // Vérifier que le chèque/traite existe
        const chequeTraite = await ChequeTraite.findByPk(id, { transaction });
        if (!chequeTraite) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: `Chèque/traite avec ID ${id} introuvable`
            });
        }

        // Mettre à jour le statut
        await chequeTraite.update({ statut }, { transaction });

        // Si le statut n'a pas été enregistré correctement, essayer avec SQL direct
        const [statutResults] = await sequelize.query(
            `SELECT statut FROM cheque_traite WHERE id = :id LIMIT 1`,
            {
                replacements: { id },
                type: sequelize.QueryTypes.SELECT,
                transaction
            }
        );
        
        if (!statutResults || statutResults.statut !== statut) {
            console.log(`⚠️ Le statut n'a pas été enregistré correctement. Tentative de mise à jour avec SQL direct...`);
            try {
                await sequelize.query(
                    `UPDATE cheque_traite SET statut = :statut WHERE id = :id`,
                    {
                        replacements: { statut, id },
                        type: sequelize.QueryTypes.UPDATE,
                        transaction
                    }
                );
                console.log(`✅ Statut mis à jour avec SQL direct: ${statut}`);
            } catch (updateError) {
                console.error(`❌ Erreur lors de la mise à jour du statut:`, updateError.message);
                await transaction.rollback();
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la mise à jour du statut',
                    error: updateError.message
                });
            }
        }

        await transaction.commit();

        // Récupérer le chèque/traite mis à jour
        const updatedChequeTraite = await ChequeTraite.findByPk(id, {
            include: [
                {
                    model: Tresorerie,
                    as: 'tresorerie',
                    required: false
                }
            ]
        });

        // Récupérer le statut réel depuis la DB
        const [finalStatutResults] = await sequelize.query(
            `SELECT statut FROM cheque_traite WHERE id = :id LIMIT 1`,
            {
                replacements: { id },
                type: sequelize.QueryTypes.SELECT
            }
        );
        const statutFinal = finalStatutResults ? finalStatutResults.statut : statut;

        console.log(`✅ Statut du chèque/traite ${id} mis à jour: ${statutFinal}`);

        return res.status(200).json({
            success: true,
            message: 'Statut du chèque/traite mis à jour avec succès',
            data: {
                id: updatedChequeTraite.id,
                statut: statutFinal,
                updated_at: updatedChequeTraite.updated_at
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur lors de la mise à jour du statut du chèque/traite:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du statut du chèque/traite',
            error: error.message
        });
    }
};

module.exports = {
    createChequeTraite,
    getAllChequesTraites,
    getChequeTraiteById,
    deleteChequeTraite,
    updateChequeTraiteStatut
};
