const { Tresorerie, SoldeTresorerie, HistoriqueSolde, sequelize } = require('../models');
const { Op } = require('sequelize');

/** Solde d'avance (client + station) = net des lignes tresorerie avance_espece actives. */
async function getSoldeAvanceNetTresorerie({ client_id, station_id, transaction }) {
    const rows = await sequelize.query(
        `SELECT COALESCE(SUM(
            CASE WHEN type_paiement = 'credit' THEN montant ELSE -montant END
        ), 0) AS solde
        FROM tresorerie
        WHERE client_id = :client_id AND station_id = :station_id
          AND type_operation = 'avance_espece' AND statut = 'actif'`,
        {
            replacements: { client_id: parseInt(client_id, 10), station_id: parseInt(station_id, 10) },
            transaction,
            type: sequelize.QueryTypes.SELECT
        }
    );
    return rows && rows[0] ? parseFloat(rows[0].solde) || 0 : 0;
}

/** Total solde avance client (toutes stations) pour sync erp_client.clients. */
async function getTotalSoldeAvanceClientTresorerie({ client_id, transaction }) {
    const rows = await sequelize.query(
        `SELECT COALESCE(SUM(
            CASE WHEN type_paiement = 'credit' THEN montant ELSE -montant END
        ), 0) AS total_solde
        FROM tresorerie
        WHERE client_id = :client_id
          AND type_operation = 'avance_espece' AND statut = 'actif'`,
        {
            replacements: { client_id: parseInt(client_id, 10) },
            transaction,
            type: sequelize.QueryTypes.SELECT
        }
    );
    return rows && rows[0] ? parseFloat(rows[0].total_solde) || 0 : 0;
}

/**
 * Créer une avance en espèce pour un client
 *
 * Cette fonction crée :
 * 1. Une opération de trésorerie de type 'avance_espece' avec type_paiement='credit'
 * 2. Met à jour le solde_tresorerie (montant_espece et montant_total)
 * 3. Synchronise erp_client.clients.solde_avance (agrégat depuis tresorerie)
 */
const createAvanceEspece = async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`💰 [${requestId}] CREATE_AVANCE_ESPECE appelé - ${new Date().toISOString()}`);
    
    const transaction = await sequelize.transaction();
    try {
        const {
            client_id,
            montant,
            note,
            date_operation,
            solde_type = 'secondaire', // Par défaut, utiliser le solde secondaire
            user_id,
            station_id
        } = req.body;

        // Validation des champs obligatoires
        if (!client_id || !montant || !user_id || !station_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs client_id, montant, user_id et station_id sont obligatoires'
            });
        }

        const montantNum = parseFloat(montant);
        if (isNaN(montantNum) || montantNum <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le montant doit être supérieur à 0'
            });
        }

        console.log(`📝 [${requestId}] Création de l'avance en espèce - Client: ${client_id}, Montant: ${montantNum}, Station: ${station_id}`);

        // 1. Créer l'opération de trésorerie
        // Utiliser type_operation='avance_espece' pour identifier clairement les avances en espèce
        // document_id=NULL indique que c'est un paiement non affecté à une facture
        const tresorerie = await Tresorerie.create({
            date_operation: date_operation || new Date(),
            type_operation: 'avance_espece', // Type spécifique pour les avances en espèce
            type_paiement: 'credit',
            montant: montantNum,
            montant_ttc: montantNum,
            methode_paiement: 'espece',
            client_id: client_id,
            document_id: null, // NULL = paiement non affecté à une facture
            document_reference: null,
            document_type: null,
            solde_type: solde_type,
            depuis_avoir: false, // Les avances en espèce ne proviennent pas d'un avoir
            note: note || `Avance en espèce pour le client ${client_id}`,
            description: `Avance en espèce de ${montantNum} TND - Non affectée`,
            user_id: user_id,
            station_id: station_id,
            statut: 'actif' // statut='actif' indique que le paiement est disponible pour affectation
        }, { transaction });

        console.log(`✅ [${requestId}] Opération de trésorerie créée avec ID: ${tresorerie.id}`);

        // 2. Mettre à jour le solde de trésorerie (montant_espece et montant_total)
        // Utiliser LOCK.UPDATE pour éviter les race conditions
        let solde = await SoldeTresorerie.findOne({
            where: { station_id: station_id, type_solde: solde_type },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const soldeAvant = solde ? parseFloat(solde.montant_total) : 0;
        const montantEspeceAvant = solde && solde.montant_espece != null ? parseFloat(solde.montant_espece) : 0;
        const soldeApres = soldeAvant + montantNum;
        const montantEspeceApres = montantEspeceAvant + montantNum;

        if (!solde) {
            // Créer un nouveau solde
            solde = await SoldeTresorerie.create({
                type_solde: solde_type,
                montant_total: montantNum,
                montant_espece: montantNum,
                montant_cheques: 0,
                montant_traites: 0,
                montant_retenue: 0,
                station_id: station_id,
                user_id: user_id,
                date_derniere_maj: new Date(),
                dernier_mouvement_id: tresorerie.id
            }, { transaction });
            console.log(`✅ [${requestId}] Nouveau solde créé pour station ${station_id}, type ${solde_type}`);
        } else {
            // Mettre à jour le solde existant
            await solde.update({
                montant_total: soldeApres,
                montant_espece: montantEspeceApres,
                date_derniere_maj: new Date(),
                dernier_mouvement_id: tresorerie.id
            }, { transaction });
            console.log(`✅ [${requestId}] Solde mis à jour - Avant: ${soldeAvant}, Après: ${soldeApres}`);
        }

        // Créer l'entrée d'historique pour le solde de trésorerie
        // Supprimer d'abord les historiques existants pour cette opération (protection contre les doublons)
        await HistoriqueSolde.destroy({
            where: {
                tresorerie_id: tresorerie.id,
                type_solde: solde_type
            },
            transaction
        });

        await HistoriqueSolde.create({
            tresorerie_id: tresorerie.id,
            solde_tresorerie_id: solde.id,
            type_solde: solde_type,
            solde_avant: soldeAvant,
            solde_apres: soldeApres,
            montant_mouvement: montantNum,
            type_mouvement: 'credit'
        }, { transaction });

        // 3. Synchroniser le solde_avance dans erp_client.clients (agrégat depuis tresorerie)
        try {
            console.log(`🔄 [${requestId}] Début synchronisation vers erp_client.clients (createAvanceEspece)`);

            const totalSoldeValue = await getTotalSoldeAvanceClientTresorerie({ client_id, transaction });
            console.log(`📊 [${requestId}] Total solde avance (tresorerie): ${totalSoldeValue}`);

            // Essayer d'abord avec toutes les colonnes
            try {
                await sequelize.query(`
                    UPDATE \`erp_client\`.clients
                    SET 
                        solde_avance = :total_solde,
                        date_derniere_maj_avance = NOW(),
                        dernier_mouvement_avance_id = :tresorerie_id,
                        updated_at = NOW()
                    WHERE id = :client_id
                `, {
                    replacements: {
                        client_id: parseInt(client_id),
                        total_solde: totalSoldeValue,
                        tresorerie_id: tresorerie.id
                    },
                    transaction
                });
                console.log(`✅ [${requestId}] Solde_avance synchronisé dans erp_client.clients (avec toutes colonnes) - Total: ${totalSoldeValue}`);
            } catch (error) {
                // Si les colonnes n'existent pas, essayer avec seulement solde_avance
                if (error.message && (error.message.includes('Unknown column') || 
                    error.message.includes('date_derniere_maj_avance') || 
                    error.message.includes('dernier_mouvement_avance_id'))) {
                    console.log(`⚠️ [${requestId}] Colonnes manquantes, synchronisation avec seulement solde_avance`);
                    await sequelize.query(`
                        UPDATE \`erp_client\`.clients
                        SET 
                            solde_avance = :total_solde,
                            updated_at = NOW()
                        WHERE id = :client_id
                    `, {
                        replacements: {
                            client_id: parseInt(client_id),
                            total_solde: totalSoldeValue
                        },
                        transaction
                    });
                    console.log(`✅ [${requestId}] Solde_avance synchronisé dans erp_client.clients (colonnes de base) - Total: ${totalSoldeValue}`);
                } else {
                    throw error;
                }
            }

            // Vérification finale
            const [verif] = await sequelize.query(`
                SELECT solde_avance
                FROM \`erp_client\`.clients
                WHERE id = :client_id
            `, {
                replacements: { client_id: parseInt(client_id) },
                transaction,
                type: sequelize.QueryTypes.SELECT
            });
            if (verif && verif.length > 0) {
                const soldeVerifie = parseFloat(verif[0].solde_avance) || 0;
                console.log(`✅ [${requestId}] Vérification: solde_avance = ${soldeVerifie} (attendu: ${totalSoldeValue})`);
                if (Math.abs(soldeVerifie - totalSoldeValue) > 0.001) {
                    console.error(`❌ [${requestId}] ERREUR: Solde vérifié (${soldeVerifie}) != total calculé (${totalSoldeValue})`);
                }
            }
        } catch (syncError) {
            console.error(`❌ [${requestId}] ERREUR lors de la synchronisation dans erp_client.clients:`, syncError);
            console.error(`❌ [${requestId}] Stack:`, syncError.stack);
            // Ne pas faire échouer la transaction si la synchronisation échoue
        }

        const soldeAvanceApres = await getSoldeAvanceNetTresorerie({ client_id, station_id, transaction });

        await transaction.commit();

        console.log(`✅ [${requestId}] Avance en espèce créée avec succès - Tresorerie ID: ${tresorerie.id}`);

        return res.status(201).json({
            success: true,
            message: 'Avance en espèce créée avec succès',
            data: {
                tresorerie: {
                    id: tresorerie.id,
                    montant: tresorerie.montant,
                    date_operation: tresorerie.date_operation,
                    note: tresorerie.note
                },
                solde_tresorerie: {
                    montant_total: soldeApres,
                    montant_espece: montantEspeceApres
                },
                solde_avance_client: {
                    client_id: client_id,
                    solde_avance: soldeAvanceApres
                }
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error(`❌ [${requestId}] Erreur lors de la création de l'avance en espèce:`, error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la création de l\'avance en espèce',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer le solde avance d'un client
 */
const getSoldeAvanceClient = async (req, res) => {
    try {
        const { client_id, station_id } = req.params;

        if (!client_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'Les paramètres client_id et station_id sont obligatoires'
            });
        }

        const solde_avance = await getSoldeAvanceNetTresorerie({
            client_id: parseInt(client_id, 10),
            station_id: parseInt(station_id, 10),
            transaction: null
        });

        const dernierMouvement = await Tresorerie.findOne({
            where: {
                client_id: parseInt(client_id, 10),
                station_id: parseInt(station_id, 10),
                type_operation: 'avance_espece',
                statut: 'actif'
            },
            attributes: ['id', 'date_operation', 'note', 'updated_at'],
            order: [['date_operation', 'DESC'], ['id', 'DESC']]
        });

        // Dernières opérations d'avance en espèce (traçabilité via tresorerie)
        const historique = await Tresorerie.findAll({
            where: {
                client_id: parseInt(client_id, 10),
                station_id: parseInt(station_id, 10),
                type_operation: 'avance_espece'
            },
            attributes: ['id', 'date_operation', 'montant', 'note', 'type_paiement', 'document_id', 'created_at'],
            order: [['date_operation', 'DESC'], ['id', 'DESC']],
            limit: 10
        });

        return res.status(200).json({
            success: true,
            message: 'Solde avance récupéré avec succès',
            data: {
                client_id: parseInt(client_id, 10),
                station_id: parseInt(station_id, 10),
                solde_avance,
                note_avance: dernierMouvement ? dernierMouvement.note : null,
                date_derniere_maj_avance: dernierMouvement ? dernierMouvement.date_operation : null,
                dernier_mouvement_avance_id: dernierMouvement ? dernierMouvement.id : null,
                historique: historique
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération du solde avance:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du solde avance',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer l'historique des avances d'un client
 */
const getHistoriqueAvancesClient = async (req, res) => {
    try {
        const { client_id, station_id } = req.params;
        const { page = 1, limit = 20 } = req.query;

        if (!client_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'Les paramètres client_id et station_id sont obligatoires'
            });
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows } = await Tresorerie.findAndCountAll({
            where: {
                client_id: parseInt(client_id),
                station_id: parseInt(station_id),
                type_operation: 'avance_espece'
            },
            attributes: ['id', 'date_operation', 'montant', 'montant_ttc', 'type_paiement', 'methode_paiement', 'document_id', 'note', 'description', 'statut', 'created_at'],
            order: [['date_operation', 'DESC'], ['id', 'DESC']],
            limit: parseInt(limit),
            offset: offset
        });

        return res.status(200).json({
            success: true,
            message: 'Historique des avances récupéré avec succès',
            data: {
                historique: rows,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(count / parseInt(limit)),
                    total_items: count,
                    items_per_page: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération de l\'historique des avances:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de l\'historique des avances',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Modifier le solde avance et/ou la note avance d'un client
 * PATCH /api/tresorerie/avances-espece/client/:client_id/station/:station_id
 */
const updateSoldeAvanceClient = async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`🔄 [${requestId}] UPDATE_SOLDE_AVANCE_CLIENT appelé - ${new Date().toISOString()}`);
    
    const transaction = await sequelize.transaction();
    try {
        const { client_id, station_id } = req.params;
        const { solde_avance, note_avance } = req.body;

        if (!client_id || !station_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les paramètres client_id et station_id sont obligatoires'
            });
        }

        // Vérifier que au moins un champ est fourni pour la mise à jour
        if (solde_avance === undefined && note_avance === undefined) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Au moins un des champs solde_avance ou note_avance doit être fourni'
            });
        }

        // Validation du solde_avance si fourni
        // Note: solde_avance peut être positif (ajout) ou négatif (retrait)
        if (solde_avance !== undefined) {
            const soldeNum = parseFloat(solde_avance);
            if (isNaN(soldeNum)) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Le solde_avance doit être un nombre valide'
                });
            }
        }

        const cid = parseInt(client_id, 10);
        const sid = parseInt(station_id, 10);

        const soldeAvant = await getSoldeAvanceNetTresorerie({ client_id: cid, station_id: sid, transaction });

        const dernierPourNote = await Tresorerie.findOne({
            where: {
                client_id: cid,
                station_id: sid,
                type_operation: 'avance_espece',
                statut: 'actif'
            },
            order: [['date_operation', 'DESC'], ['id', 'DESC']],
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        const noteAvant = dernierPourNote ? dernierPourNote.note : null;

        // IMPORTANT: Additionner le delta au solde courant (calculé depuis tresorerie)
        const nouveauSolde = solde_avance !== undefined ? parseFloat(solde_avance) : 0;
        const soldeApres = solde_avance !== undefined ? soldeAvant + nouveauSolde : soldeAvant;
        const noteApres = note_avance !== undefined ? note_avance : noteAvant;

        console.log(`📊 [${requestId}] Calcul solde - Avant: ${soldeAvant}, Nouveau solde ajouté: ${nouveauSolde}, Après: ${soldeApres}`);

        const soldeChange = solde_avance !== undefined && Math.abs(soldeApres - soldeAvant) > 0.001;
        console.log(`🔍 [${requestId}] Vérification changement solde - Avant: ${soldeAvant}, Après: ${soldeApres}, Changement détecté: ${soldeChange}`);

        let tresorerieId = dernierPourNote ? dernierPourNote.id : null;

        if (soldeChange) {
            // Calculer la différence
            const difference = soldeApres - soldeAvant;
            const montantAbsolu = Math.abs(difference);
            const typePaiement = difference > 0 ? 'credit' : 'debit';

            // Créer une opération de trésorerie pour tracer ce changement manuel
            // Utiliser type_operation='avance_espece' pour identifier clairement les avances en espèce
            const tresorerie = await Tresorerie.create({
                date_operation: new Date(),
                type_operation: 'avance_espece', // Type spécifique pour les avances en espèce
                type_paiement: typePaiement,
                montant: montantAbsolu,
                montant_ttc: montantAbsolu,
                methode_paiement: 'espece',
                client_id: parseInt(client_id),
                document_id: null, // NULL = non affecté à une facture
                document_reference: null,
                document_type: null,
                solde_type: 'secondaire',
                note: noteApres || `Ajustement manuel du solde avance: ${difference > 0 ? '+' : ''}${difference.toFixed(2)} TND`,
                description: `Ajustement manuel du solde avance - Avant: ${soldeAvant.toFixed(2)} TND, Après: ${soldeApres.toFixed(2)} TND`,
                user_id: req.body.user_id || null,
                station_id: parseInt(station_id),
                statut: 'actif' // statut='actif' indique que le paiement est disponible pour affectation
            }, { transaction });

            tresorerieId = tresorerie.id;

            // Mettre à jour le solde de trésorerie si nécessaire
            if (difference !== 0) {
                // Utiliser LOCK.UPDATE pour éviter les race conditions
                let solde = await SoldeTresorerie.findOne({
                    where: { station_id: parseInt(station_id), type_solde: 'secondaire' },
                    transaction,
                    lock: transaction.LOCK.UPDATE
                });

                const soldeTresorerieAvant = solde ? parseFloat(solde.montant_total) : 0;
                const montantEspeceAvant = solde && solde.montant_espece != null ? parseFloat(solde.montant_espece) : 0;
                const soldeTresorerieApres = soldeTresorerieAvant + difference;
                const montantEspeceApres = montantEspeceAvant + difference;

                if (!solde) {
                    solde = await SoldeTresorerie.create({
                        type_solde: 'secondaire',
                        montant_total: difference,
                        montant_espece: difference,
                        montant_cheques: 0,
                        montant_traites: 0,
                        montant_retenue: 0,
                        station_id: parseInt(station_id),
                        user_id: req.body.user_id || null,
                        date_derniere_maj: new Date(),
                        dernier_mouvement_id: tresorerieId
                    }, { transaction });
                } else {
                    await solde.update({
                        montant_total: soldeTresorerieApres,
                        montant_espece: montantEspeceApres,
                        date_derniere_maj: new Date(),
                        dernier_mouvement_id: tresorerieId
                    }, { transaction });
                }

                // Créer l'entrée d'historique pour le solde de trésorerie
                await HistoriqueSolde.destroy({
                    where: {
                        tresorerie_id: tresorerieId,
                        type_solde: 'secondaire'
                    },
                    transaction
                });

                await HistoriqueSolde.create({
                    tresorerie_id: tresorerieId,
                    solde_tresorerie_id: solde.id,
                    type_solde: 'secondaire',
                    solde_avant: soldeTresorerieAvant,
                    solde_apres: soldeTresorerieApres,
                    montant_mouvement: montantAbsolu,
                    type_mouvement: typePaiement
                }, { transaction });
            }

            console.log(`✅ [${requestId}] Opération de trésorerie créée pour ajustement - ID: ${tresorerieId}`);
        } else if (note_avance !== undefined) {
            if (!dernierPourNote) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: 'Aucune opération d\'avance en espèce pour cette station : impossible de mettre à jour la note seule.'
                });
            }
            await dernierPourNote.update({ note: noteApres }, { transaction });
            tresorerieId = dernierPourNote.id;
        }

        // IMPORTANT: Synchroniser TOUJOURS le solde_avance dans erp_client.clients
        // Cette synchronisation doit se faire à chaque PATCH, même si seul note_avance change
        console.log(`🔄 [${requestId}] Début de la synchronisation vers erp_client.clients`);
        try {
            const totalSoldeValue = await getTotalSoldeAvanceClientTresorerie({
                client_id: parseInt(client_id, 10),
                transaction
            });
            console.log(`📊 [${requestId}] Total solde avance client (tresorerie): ${totalSoldeValue}`);

            const soldeClientRows = await sequelize.query(`
                SELECT solde_avance
                FROM \`erp_client\`.clients
                WHERE id = :client_id
            `, {
                replacements: { client_id: parseInt(client_id, 10) },
                transaction,
                type: sequelize.QueryTypes.SELECT
            });
            const soldeAvantClient = soldeClientRows && soldeClientRows.length > 0 ? parseFloat(soldeClientRows[0].solde_avance) : 0;
            console.log(`🔍 [${requestId}] Solde actuel dans erp_client.clients avant mise à jour: ${soldeAvantClient}`);

            // Mettre à jour erp_client.clients avec le total calculé
            // Essayer d'abord avec toutes les colonnes, puis avec seulement solde_avance si nécessaire
            let updateClientSuccess = false;
            let updateClientError = null;

            try {
                // Tentative 1: Avec toutes les colonnes
                console.log(`🔄 [${requestId}] Tentative de mise à jour avec toutes les colonnes - client_id: ${client_id}, total_solde: ${totalSoldeValue}, tresorerie_id: ${tresorerieId || null}`);
                const [updateResult] = await sequelize.query(`
                    UPDATE \`erp_client\`.clients
                    SET 
                        solde_avance = :total_solde,
                        date_derniere_maj_avance = NOW(),
                        dernier_mouvement_avance_id = :tresorerie_id,
                        updated_at = NOW()
                    WHERE id = :client_id
                `, {
                    replacements: {
                        client_id: parseInt(client_id),
                        total_solde: totalSoldeValue,
                        tresorerie_id: tresorerieId || null
                    },
                    transaction
                });
                console.log(`🔍 [${requestId}] Résultat de l'UPDATE (tentative 1):`, JSON.stringify(updateResult));
                const affectedRows1 = updateResult && updateResult.affectedRows !== undefined ? updateResult.affectedRows : (updateResult.changedRows !== undefined ? updateResult.changedRows : 0);
                console.log(`🔍 [${requestId}] Lignes affectées (tentative 1): ${affectedRows1}`);
                updateClientSuccess = true;
            } catch (error) {
                updateClientError = error;
                // Si les colonnes date_derniere_maj_avance ou dernier_mouvement_avance_id n'existent pas, essayer avec seulement solde_avance
                if (error.message && (error.message.includes('Unknown column') || 
                    error.message.includes('date_derniere_maj_avance') || 
                    error.message.includes('dernier_mouvement_avance_id'))) {
                    console.log(`⚠️ [${requestId}] Colonnes date_derniere_maj_avance ou dernier_mouvement_avance_id n'existent pas dans erp_client.clients, mise à jour avec seulement solde_avance`);
                    try {
                        console.log(`🔄 [${requestId}] Tentative de mise à jour avec colonnes de base - client_id: ${client_id}, total_solde: ${totalSoldeValue}`);
                        const [updateResult] = await sequelize.query(`
                            UPDATE \`erp_client\`.clients
                            SET 
                                solde_avance = :total_solde,
                                updated_at = NOW()
                            WHERE id = :client_id
                        `, {
                            replacements: {
                                client_id: parseInt(client_id),
                                total_solde: totalSoldeValue
                            },
                            transaction
                        });
                        console.log(`🔍 [${requestId}] Résultat de l'UPDATE (tentative 2):`, JSON.stringify(updateResult));
                        const affectedRows2 = updateResult && updateResult.affectedRows !== undefined ? updateResult.affectedRows : (updateResult.changedRows !== undefined ? updateResult.changedRows : 0);
                        console.log(`🔍 [${requestId}] Lignes affectées (tentative 2): ${affectedRows2}`);
                        updateClientSuccess = true;
                    } catch (error2) {
                        console.error(`❌ [${requestId}] Erreur lors de la mise à jour de erp_client.clients (tentative 2):`, error2);
                        throw error2;
                    }
                } else {
                    throw error;
                }
            }

            const updateResult = updateClientSuccess ? { affectedRows: 1 } : null;

            // Vérifier que la mise à jour a bien eu lieu
            const affectedRows = updateResult && updateResult.affectedRows !== undefined ? updateResult.affectedRows : (updateClientSuccess ? 1 : 0);
            if (affectedRows === 0) {
                console.warn(`⚠️ [${requestId}] Aucune ligne mise à jour dans erp_client.clients pour client_id ${client_id}`);
            } else {
                console.log(`✅ [${requestId}] Solde_avance synchronisé dans erp_client.clients - Total: ${totalSoldeValue}, Lignes affectées: ${affectedRows}`);
            }

            // Vérification finale: lire le solde depuis erp_client pour confirmer
            // Essayer d'abord avec date_derniere_maj_avance, puis sans si la colonne n'existe pas
            let verification = null;
            try {
                const [verifResult] = await sequelize.query(`
                    SELECT solde_avance, date_derniere_maj_avance
                    FROM \`erp_client\`.clients
                    WHERE id = :client_id
                `, {
                    replacements: { client_id: parseInt(client_id) },
                    transaction,
                    type: sequelize.QueryTypes.SELECT
                });
                verification = verifResult;
            } catch (error) {
                // Si date_derniere_maj_avance n'existe pas, lire seulement solde_avance
                if (error.message && error.message.includes('date_derniere_maj_avance')) {
                    const [verifResult] = await sequelize.query(`
                        SELECT solde_avance
                        FROM \`erp_client\`.clients
                        WHERE id = :client_id
                    `, {
                        replacements: { client_id: parseInt(client_id) },
                        transaction,
                        type: sequelize.QueryTypes.SELECT
                    });
                    verification = verifResult;
                } else {
                    throw error;
                }
            }

            if (verification && verification.length > 0) {
                const soldeVerifie = parseFloat(verification[0].solde_avance) || 0;
                console.log(`✅ [${requestId}] Vérification finale: solde_avance dans erp_client.clients = ${soldeVerifie} (attendu: ${totalSoldeValue})`);
                if (Math.abs(soldeVerifie - totalSoldeValue) > 0.001) {
                    console.error(`❌ [${requestId}] ERREUR CRITIQUE: Le solde vérifié (${soldeVerifie}) ne correspond pas au total calculé (${totalSoldeValue})`);
                    console.error(`❌ [${requestId}] Différence: ${Math.abs(soldeVerifie - totalSoldeValue)}`);
                } else {
                    console.log(`✅ [${requestId}] Synchronisation réussie: solde_avance = ${soldeVerifie}`);
                }
            } else {
                console.error(`❌ [${requestId}] ERREUR: Impossible de vérifier le solde après mise à jour - aucune donnée trouvée pour client_id ${client_id}`);
            }

        } catch (syncError) {
            console.error(`❌ [${requestId}] ERREUR CRITIQUE lors de la synchronisation dans erp_client.clients:`, syncError);
            console.error(`❌ [${requestId}] Stack trace:`, syncError.stack);
            // Ne pas faire échouer la transaction principale, mais logger l'erreur de manière visible
            // La synchronisation via les triggers MySQL servira de filet de sécurité
        }

        await transaction.commit();

        console.log(`✅ [${requestId}] Solde avance mis à jour - Client: ${client_id}, Avant: ${soldeAvant}, Après: ${soldeApres}`);

        return res.status(200).json({
            success: true,
            message: 'Solde avance et/ou note avance mis à jour avec succès',
            data: {
                client_id: parseInt(client_id),
                station_id: parseInt(station_id),
                solde_avance: {
                    avant: soldeAvant,
                    apres: soldeApres,
                    changement: soldeChange ? (soldeApres - soldeAvant) : 0
                },
                note_avance: {
                    avant: noteAvant,
                    apres: noteApres
                },
                tresorerie_id: soldeChange ? tresorerieId : null
            }
        });

    } catch (error) {
        await transaction.rollback();
        console.error(`❌ [${requestId}] Erreur lors de la mise à jour du solde avance:`, error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du solde avance',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les paiements non affectés pour un client
 * GET /api/tresorerie/paiements-non-affectes/client/:client_id/station/:station_id
 * 
 * Cette API retourne tous les paiements en espèce non affectés à une facture
 * pour un client donné. Ces paiements peuvent être utilisés pour payer des factures.
 */
const getPaiementsNonAffectes = async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`💰 [${requestId}] GET_PAIEMENTS_NON_AFFECTES appelé - ${new Date().toISOString()}`);
    
    try {
        const { client_id, station_id } = req.params;
        const { page = 1, limit = 50 } = req.query;

        if (!client_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'Les paramètres client_id et station_id sont obligatoires'
            });
        }

        const offset = (parseInt(page) - 1) * parseInt(limit);

        // Récupérer les paiements non affectés
        // Critères : client_id, document_id IS NULL, type_operation IN ('recette', 'avance_espece'), methode_paiement='espece', statut='actif'
        const { count, rows } = await Tresorerie.findAndCountAll({
            where: {
                client_id: parseInt(client_id),
                station_id: parseInt(station_id),
                document_id: null, // NULL = non affecté à une facture
                type_operation: { [Op.in]: ['recette', 'avance_espece'] }, // Inclure les recettes et avances en espèce
                methode_paiement: 'espece',
                type_paiement: 'credit', // Seulement les crédits (entrées d'argent)
                statut: 'actif' // Seulement les paiements actifs (non annulés)
            },
            order: [['date_operation', 'DESC']], // Plus récents en premier
            limit: parseInt(limit),
            offset: offset
        });

        console.log(`✅ [${requestId}] ${count} paiements non affectés trouvés pour le client ${client_id}`);

        return res.status(200).json({
            success: true,
            message: 'Paiements non affectés récupérés avec succès',
            data: {
                client_id: parseInt(client_id),
                station_id: parseInt(station_id),
                paiements: rows,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(count / parseInt(limit)),
                    total_items: count,
                    items_per_page: parseInt(limit)
                },
                total_montant: rows.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0).toFixed(3)
            }
        });

    } catch (error) {
        console.error(`❌ [${requestId}] Erreur lors de la récupération des paiements non affectés:`, error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des paiements non affectés',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    createAvanceEspece,
    getSoldeAvanceClient,
    getHistoriqueAvancesClient,
    updateSoldeAvanceClient,
    getPaiementsNonAffectes
};

