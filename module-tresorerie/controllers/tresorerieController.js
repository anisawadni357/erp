const { Tresorerie, CategorieTresorerie, RemiseBanque, SoldeTresorerie, HistoriqueSolde, sequelize } = require('../models');
const { Op } = require('sequelize');
const { updateSoldeClientForClient } = require('../../shared/soldeClientService');

/**
 * Créer une nouvelle opération de trésorerie
 */
const createTresorerie = async (req, res) => {
    // PROTECTION CONTRE LES DOUBLONS: Log au début pour tracer chaque appel
    const requestId = req.headers['x-request-id'] || `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`🚀 [${requestId}] CREATE_TRESORERIE appelé - ${new Date().toISOString()} - Montant: ${req.body.montant}, Solde_type: ${req.body.solde_type}, Station: ${req.body.station_id}`);
    
    const transaction = await sequelize.transaction();
    try {
        const {
            date_operation,
            type_operation,
            type_paiement,
            montant,
            montant_ttc,
            categorie_id,
            methode_paiement,
            document_id,
            document_reference,
            document_type,
            solde_type,
            numero_cheque,
            numero_traite,
            date_echeance,
            porteur,
            banque_id,
            compte_bancaire_id,
            informations_virement,
            remise_banque_id,
            numero_remise,
            date_banque,
            note,
            description,
            user_id,
            station_id,
            client_id, // ID du client pour les avances en espèce
            fournisseur_id, // ID du fournisseur
            depuis_avoir = false, // Indique si le paiement provient d'un avoir (true) ou d'un document (false)
            statut = 'actif'
        } = req.body;

        // PROTECTION CONTRE LES DOUBLONS: Vérifier s'il existe une opération identique créée récemment (dans les 5 dernières secondes)
        // Cela évite les doublons causés par des double-clics ou des retries automatiques
        const dateLimite = new Date(Date.now() - 5000); // 5 secondes
        const operationSimilaire = await Tresorerie.findOne({
            where: {
                station_id: station_id,
                user_id: user_id,
                montant: parseFloat(montant),
                type_paiement: type_paiement,
                solde_type: solde_type || null,
                created_at: { [Op.gte]: dateLimite }
            },
            transaction
        });

        if (operationSimilaire) {
            await transaction.rollback();
            console.warn(`⚠️ [${requestId}] Opération similaire trouvée (tresorerie_id=${operationSimilaire.id}) créée il y a moins de 5 secondes. Doublon probable, ignoré.`);
            return res.status(409).json({
                success: false,
                message: 'Une opération similaire a été créée récemment. Doublon probable.',
                data: { 
                    existing_operation_id: operationSimilaire.id,
                    request_id: requestId
                }
            });
        }

        // Validation des champs obligatoires
        if (!user_id || !station_id || !type_operation || !type_paiement || !methode_paiement) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs user_id, station_id, type_operation, type_paiement et methode_paiement sont obligatoires'
            });
        }

        if (!montant || parseFloat(montant) <= 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Le montant doit être supérieur à 0'
            });
        }

        // IMPORTANT: S'assurer qu'on ne traite qu'un seul type de solde
        // Si solde_primaire et solde_secondaire sont fournis dans le body, ignorer solde_primaire
        // et utiliser uniquement solde_type pour déterminer quel solde mettre à jour
        let soldeTypeAFinal = solde_type;
        
        // Si solde_type n'est pas fourni mais solde_primaire ou solde_secondaire le sont,
        // déterminer le type de solde à partir de ces valeurs
        if (!soldeTypeAFinal) {
            if (req.body.solde_primaire && parseFloat(req.body.solde_primaire) > 0) {
                soldeTypeAFinal = 'primaire';
            } else if (req.body.solde_secondaire && parseFloat(req.body.solde_secondaire) > 0) {
                soldeTypeAFinal = 'secondaire';
            }
        }

        // Créer l'opération de trésorerie
        // IMPORTANT: Ne traiter que le solde_type spécifié, pas solde_primaire ou solde_secondaire
        // pour éviter de créer des entrées d'historique pour les deux types de solde
        // Déterminer depuis_avoir automatiquement si document_id est fourni mais depuis_avoir n'est pas explicitement défini
        let depuisAvoirFinal = depuis_avoir === true || depuis_avoir === 1 || depuis_avoir === '1' || depuis_avoir === 'true';
        
        // Si document_id est fourni et depuis_avoir n'est pas explicitement défini, 
        // on peut inférer depuis_avoir en fonction du contexte (par défaut false = depuis document)
        // L'utilisateur doit explicitement passer depuis_avoir=true pour indiquer que c'est depuis un avoir
        
        console.log(`📝 [${requestId}] Création de l'opération de trésorerie - Montant: ${montant}, Solde_type: ${soldeTypeAFinal}, Client_id: ${client_id || 'non fourni'}, Depuis_avoir: ${depuisAvoirFinal}`);
        const tresorerie = await Tresorerie.create({
            date_operation: date_operation || new Date(),
            type_operation,
            type_paiement,
            montant: parseFloat(montant),
            montant_ttc: montant_ttc ? parseFloat(montant_ttc) : null,
            categorie_id,
            methode_paiement,
            document_id,
            document_reference,
            document_type,
            solde_type: soldeTypeAFinal, // Utiliser uniquement solde_type déterminé, pas solde_primaire ou solde_secondaire
            numero_cheque,
            numero_traite,
            date_echeance,
            porteur,
            banque_id,
            compte_bancaire_id,
            informations_virement,
            remise_banque_id,
            numero_remise,
            date_banque,
            note,
            description,
            user_id,
            station_id,
            client_id: client_id ? parseInt(client_id) : null, // Inclure client_id si fourni
            fournisseur_id: fournisseur_id ? parseInt(fournisseur_id) : null, // Inclure fournisseur_id si fourni
            depuis_avoir: depuisAvoirFinal ? 1 : 0, // Indique si le paiement provient d'un avoir (1) ou document (0)
            statut
        }, { transaction });

        // Mettre à jour le solde de trésorerie UNIQUEMENT pour le solde_type spécifié
        // Ne JAMAIS créer d'entrées pour les deux types de solde
        if (soldeTypeAFinal && (soldeTypeAFinal === 'primaire' || soldeTypeAFinal === 'secondaire')) {
            // Vérifier qu'aucun historique n'existe déjà pour cette opération (peu importe le type)
            // Cela évite les doublons si la fonction est appelée plusieurs fois
            const historiquesExistants = await HistoriqueSolde.findAll({
                where: {
                    tresorerie_id: tresorerie.id
                },
                transaction
            });

            // Si des historiques existent déjà pour cette opération, les supprimer pour éviter les doublons
            if (historiquesExistants.length > 0) {
                console.warn(`⚠️ ${historiquesExistants.length} historique(s) déjà existant(s) pour tresorerie_id=${tresorerie.id}. Suppression avant création du nouveau.`);
                await HistoriqueSolde.destroy({
                    where: {
                        tresorerie_id: tresorerie.id
                    },
                    transaction
                });
            }

            // PROTECTION CRITIQUE: S'assurer qu'aucun historique n'existe pour cette opération avant de créer
            // Supprimer tous les historiques existants pour cette opération (peu importe le type)
            // IMPORTANT: Cette suppression se fait dans updateSoldeTresorerie, mais on la fait aussi ici pour être sûr
            await HistoriqueSolde.destroy({
                where: {
                    tresorerie_id: tresorerie.id
                },
                transaction
            });

            // Créer UNIQUEMENT l'historique pour le solde_type spécifié et pour cette opération uniquement
            // IMPORTANT: Ne pas créer d'historiques pour d'autres opérations de trésorerie
            // updateSoldeTresorerie va supprimer tous les historiques pour cette opération avant de créer le nouveau
            console.log(`💰 [${requestId}] Mise à jour du solde pour tresorerie_id=${tresorerie.id}, solde_type=${soldeTypeAFinal}, montant=${montant}`);
            await updateSoldeTresorerie(tresorerie.id, soldeTypeAFinal, type_paiement, parseFloat(montant), station_id, user_id, transaction);
            
            // Vérification finale : s'assurer qu'un seul historique a été créé pour cette opération
            // IMPORTANT: Ne PAS créer d'historique supplémentaire ici, seulement vérifier et nettoyer
            const historiquesCreesPourCetteOperation = await HistoriqueSolde.findAll({
                where: {
                    tresorerie_id: tresorerie.id
                },
                transaction
            });

            if (historiquesCreesPourCetteOperation.length > 1) {
                console.error(`❌ ERREUR CRITIQUE: ${historiquesCreesPourCetteOperation.length} historiques créés pour tresorerie_id=${tresorerie.id}. Suppression des doublons.`);
                // Garder seulement le dernier historique créé (le plus récent) avec le bon solde_type
                const historiquesCorrects = historiquesCreesPourCetteOperation.filter(h => h.type_solde === soldeTypeAFinal);
                const historiqueAConserver = historiquesCorrects.length > 0 
                    ? historiquesCorrects.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
                    : historiquesCreesPourCetteOperation.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
                
                await HistoriqueSolde.destroy({
                    where: {
                        tresorerie_id: tresorerie.id,
                        id: { [Op.ne]: historiqueAConserver.id }
                    },
                    transaction
                });
            } else if (historiquesCreesPourCetteOperation.length === 0) {
                console.error(`❌ ERREUR CRITIQUE: Aucun historique créé pour tresorerie_id=${tresorerie.id}. Cela ne devrait pas arriver.`);
            } else {
                // Vérifier que l'historique créé a le bon solde_type
                const historiqueCree = historiquesCreesPourCetteOperation[0];
                if (historiqueCree.type_solde !== soldeTypeAFinal) {
                    console.error(`❌ ERREUR CRITIQUE: Historique créé avec mauvais solde_type. Attendu: ${soldeTypeAFinal}, Obtenu: ${historiqueCree.type_solde}. Suppression.`);
                    // Supprimer l'historique incorrect mais NE PAS en créer un nouveau ici
                    // updateSoldeTresorerie devrait avoir créé le bon historique
                    await HistoriqueSolde.destroy({
                        where: {
                            id: historiqueCree.id
                        },
                        transaction
                    });
                    // Ne pas recréer ici pour éviter les doublons
                }
            }
        }

        // Mettre à jour solde_client dans erp_client.clients si client_id est présent
        // et si c'est un paiement avoir (debit, depuis_avoir=1) ou paiement facture (credit, depuis_avoir=0)
        if (client_id && tresorerie.client_id) {
            // Vérifier les valeurs réelles après création
            const tresorerieAfterCreate = await Tresorerie.findByPk(tresorerie.id, { transaction });
            const typePaiementReel = tresorerieAfterCreate.type_paiement;
            // Convertir depuis_avoir en nombre pour comparaison (1 = true, 0 = false)
            const depuisAvoirReel = tresorerieAfterCreate.depuis_avoir === true || tresorerieAfterCreate.depuis_avoir === 1 || tresorerieAfterCreate.depuis_avoir === '1' ? 1 : 0;
            
            const isPaiementAvoir = typePaiementReel === 'debit' && depuisAvoirReel === 1;
            const isPaiementFacture = typePaiementReel === 'credit' && depuisAvoirReel === 0;
            
            console.log(`🔍 [${requestId}] Vérification solde_client - client_id: ${client_id}, type_paiement: ${typePaiementReel}, depuis_avoir: ${depuisAvoirReel} (${typeof depuisAvoirReel}), isPaiementAvoir: ${isPaiementAvoir}, isPaiementFacture: ${isPaiementFacture}`);
            
            if (isPaiementAvoir || isPaiementFacture) {
                console.log(`💰 [${requestId}] Mise à jour solde_client déclenchée - Type: ${isPaiementAvoir ? 'AVOIR' : 'FACTURE'}`);
                await updateSoldeClient(client_id, transaction, requestId);
            } else {
                console.log(`⚠️ [${requestId}] Mise à jour solde_client NON déclenchée - Conditions non remplies`);
            }
        } else {
            console.log(`⚠️ [${requestId}] Mise à jour solde_client NON déclenchée - client_id manquant (client_id: ${client_id}, tresorerie.client_id: ${tresorerie.client_id})`);
        }

        await transaction.commit();

        console.log(`✅ [${requestId}] Transaction commitée avec succès - tresorerie_id=${tresorerie.id}, client_id=${tresorerie.client_id || 'null'}, fournisseur_id=${tresorerie.fournisseur_id || 'null'}`);

        // Récupérer l'opération avec ses relations
        const tresorerieComplete = await Tresorerie.findByPk(tresorerie.id, {
            include: [
                { model: CategorieTresorerie, as: 'categorie', required: false },
                { model: RemiseBanque, as: 'remise_banque', required: false }
            ]
        });

        // Vérifier que client_id est bien présent dans la réponse
        if (client_id && !tresorerieComplete.client_id) {
            console.warn(`⚠️ [${requestId}] ATTENTION: client_id fourni (${client_id}) mais non présent dans la réponse (${tresorerieComplete.client_id})`);
        }

        res.status(201).json({
            success: true,
            message: 'Opération de trésorerie créée avec succès',
            data: { 
                tresorerie: tresorerieComplete,
                request_id: requestId
            }
        });
    } catch (error) {
        await transaction.rollback();
        console.error(`❌ [${requestId}] Erreur création trésorerie:`, error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création de l\'opération de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Fonction utilitaire pour recalculer et mettre à jour solde_client dans erp_client.clients
 * Utilise la fonction du module client pour garantir la cohérence
 * @param {number} clientId - ID du client
 * @param {object} transaction - Transaction Sequelize
 * @param {string} requestId - ID de la requête pour les logs
 */
const updateSoldeClient = async (clientId, transaction, requestId = '') => {
    if (!clientId) {
        console.warn(`⚠️ ${requestId ? '[' + requestId + '] ' : ''}updateSoldeClient appelé sans clientId`);
        return;
    }
    
    try {
        if (requestId) {
            console.log(`🔍 [${requestId}] Appel updateSoldeClientForClient pour client ${clientId}`);
        }
        
        // Utiliser la fonction du module client
        const nouveauSolde = await updateSoldeClientForClient(sequelize, clientId, transaction);
        
        if (requestId) {
            console.log(`✅ [${requestId}] Solde_client mis à jour via updateSoldeClientForClient - Client: ${clientId}, Nouveau solde: ${nouveauSolde}`);
        }
        
        return nouveauSolde;
    } catch (error) {
        console.error(`❌ ${requestId ? '[' + requestId + '] ' : ''}Erreur lors de la mise à jour de solde_client pour client ${clientId}:`, error);
        console.error(`❌ ${requestId ? '[' + requestId + '] ' : ''}Stack trace:`, error.stack);
        // Ne pas faire échouer la transaction si la mise à jour de solde_client échoue
        // L'erreur est loggée mais ne bloque pas la création de l'opération de trésorerie
        return null;
    }
};

/**
 * Fonction utilitaire pour mettre à jour le solde de trésorerie
 * IMPORTANT: Cette fonction ne doit être appelée qu'une seule fois par opération de trésorerie et par type de solde
 */
const updateSoldeTresorerie = async (tresorerieId, soldeType, typePaiement, montant, stationId, userId, transaction) => {
    try {
        // PROTECTION CRITIQUE: S'assurer que le montant est bien un nombre positif
        const montantNum = parseFloat(montant);
        if (isNaN(montantNum) || montantNum <= 0) {
            console.error(`❌ Montant invalide: ${montant} pour tresorerie_id=${tresorerieId}`);
            return;
        }

        console.log(`🔄 updateSoldeTresorerie appelé pour tresorerie_id=${tresorerieId}, soldeType=${soldeType}, montant=${montantNum}`);

        // PROTECTION CRITIQUE: Vérifier que cette opération de trésorerie a bien le solde_type spécifié
        // Si l'opération a un solde_type différent, NE JAMAIS créer d'historique
        const tresorerieOperation = await Tresorerie.findByPk(tresorerieId, { transaction });
        if (!tresorerieOperation) {
            console.error(`❌ Opération de trésorerie ${tresorerieId} non trouvée`);
            return;
        }

        // PROTECTION CRITIQUE: Vérifier que le montant de l'opération correspond au montant passé
        // Cela évite d'utiliser le mauvais montant
        const montantOperation = parseFloat(tresorerieOperation.montant);
        // Utiliser le montant de l'opération pour garantir la cohérence avec ce qui est stocké
        // Si les montants diffèrent, utiliser celui de l'opération car c'est la source de vérité
        const montantUtilise = (Math.abs(montantNum - montantOperation) > 0.01) ? montantOperation : montantNum;
        
        if (Math.abs(montantNum - montantOperation) > 0.01) {
            console.warn(`⚠️ Montant passé (${montantNum}) différent du montant de l'opération (${montantOperation}). Utilisation du montant de l'opération (${montantUtilise}).`);
        }

        // PROTECTION CRITIQUE: Si l'opération a un solde_type différent de celui demandé, NE JAMAIS créer d'historique
        // Cela évite de créer des historiques pour les opérations précédentes
        if (tresorerieOperation.solde_type && tresorerieOperation.solde_type !== soldeType) {
            console.error(`❌ ERREUR CRITIQUE: L'opération tresorerie_id=${tresorerieId} a solde_type=${tresorerieOperation.solde_type} mais on essaie de créer un historique pour solde_type=${soldeType}. BLOQUÉ.`);
            return;
        }

        // PROTECTION CRITIQUE: Vérifier qu'aucun historique n'existe déjà pour cette opération et ce type de solde
        // Si un historique existe déjà, NE PAS en créer un nouveau
        const historiqueExistant = await HistoriqueSolde.findOne({
            where: {
                tresorerie_id: tresorerieId,
                type_solde: soldeType
            },
            transaction
        });

        if (historiqueExistant) {
            console.warn(`⚠️ Historique déjà existant pour tresorerie_id=${tresorerieId} et type_solde=${soldeType}. Mise à jour du solde uniquement.`);
            // Mettre à jour quand même le solde
            let solde = await SoldeTresorerie.findOne({
                where: { station_id: stationId, type_solde: soldeType },
                transaction
            });

            if (solde) {
                const soldeAvant = parseFloat(solde.montant_total);
                let soldeApres = soldeAvant;

                if (typePaiement === 'credit') {
                    soldeApres += montantUtilise;
                } else {
                    soldeApres -= montantUtilise;
                }

                const methodePaiement = tresorerieOperation.methode_paiement;

                // CORRECTION: S'assurer que les valeurs existantes ne sont pas null avant de les utiliser
                const montantTraitesActuel = solde.montant_traites != null ? parseFloat(solde.montant_traites) : 0;
                const montantChequesActuel = solde.montant_cheques != null ? parseFloat(solde.montant_cheques) : 0;
                const montantEspeceActuel = solde.montant_espece != null ? parseFloat(solde.montant_espece) : 0;

                const updates = {
                    montant_total: soldeApres,
                    dernier_mouvement_id: tresorerieId,
                    date_derniere_maj: new Date()
                };

                if (typePaiement === 'credit') {
                    if (methodePaiement === 'traite') {
                        updates.montant_traites = montantTraitesActuel + montantUtilise;
                    } else if (methodePaiement === 'cheque') {
                        updates.montant_cheques = montantChequesActuel + montantUtilise;
                    } else if (methodePaiement === 'espece') {
                        updates.montant_espece = montantEspeceActuel + montantUtilise;
                    }
                } else {
                    // Pour les débits, on soustrait le montant (peut être négatif si dépense > solde disponible)
                    if (methodePaiement === 'traite') {
                        updates.montant_traites = montantTraitesActuel - montantUtilise;
                    } else if (methodePaiement === 'cheque') {
                        updates.montant_cheques = montantChequesActuel - montantUtilise;
                    } else if (methodePaiement === 'espece') {
                        updates.montant_espece = montantEspeceActuel - montantUtilise;
                    }
                }

                await solde.update(updates, { transaction });
            }
            return; // Ne pas créer de nouvel historique
        }

        // PROTECTION CRITIQUE: Supprimer TOUS les historiques existants pour CETTE opération AVANT de faire quoi que ce soit
        // IMPORTANT: Ne supprimer QUE les historiques pour cette opération spécifique (tresorerieId)
        // Ne JAMAIS supprimer les historiques d'autres opérations même si elles partagent le même solde_tresorerie_id
        await HistoriqueSolde.destroy({
            where: {
                tresorerie_id: tresorerieId  // UNIQUEMENT pour cette opération spécifique
            },
            transaction
        });

        // Récupérer ou créer le solde
        // IMPORTANT: Utiliser lock: true pour éviter les lectures concurrentes
        let solde = await SoldeTresorerie.findOne({
            where: { station_id: stationId, type_solde: soldeType },
            transaction,
            lock: transaction.LOCK.UPDATE // Verrouiller la ligne pour éviter les lectures concurrentes
        });

        // PROTECTION CRITIQUE: Lire le solde AVANT de le mettre à jour
        // S'assurer qu'on lit le solde actuel depuis la base de données, pas depuis le cache
        const soldeAvant = solde ? parseFloat(solde.montant_total) : 0;
        
        // Calculer le nouveau solde en utilisant le montant de CETTE transaction
        // IMPORTANT: Utiliser montantUtilise qui a été validé et vérifié plus haut
        let soldeApres = soldeAvant;
        
        console.log(`📊 Calcul solde pour tresorerie_id=${tresorerieId}: soldeAvant=${soldeAvant}, montant=${montantUtilise}, typePaiement=${typePaiement}`);

        if (typePaiement === 'credit') {
            soldeApres = soldeAvant + montantUtilise;
        } else {
            soldeApres = soldeAvant - montantUtilise;
        }
        
        console.log(`📊 Résultat calcul: soldeApres=${soldeApres}`);

        // Récupérer la méthode de paiement depuis la trésorerie (déjà récupérée plus haut)
        const methodePaiement = tresorerieOperation.methode_paiement;

        if (!solde) {
            // CORRECTION: Initialiser les montants par méthode de paiement avec le montant de la première transaction
            // IMPORTANT: Pour les crédits, on ajoute le montant. Pour les débits, on soustrait (valeur négative)
            const montantsInitiaux = {
                montant_retenue: 0,
                montant_traites: 0,
                montant_cheques: 0,
                montant_espece: 0
            };

            // Mettre à jour le montant correspondant à la méthode de paiement de la première transaction
            // Pour crédit: valeur positive, pour débit: valeur négative
            if (methodePaiement === 'traite') {
                montantsInitiaux.montant_traites = typePaiement === 'credit' ? montantUtilise : -montantUtilise;
            } else if (methodePaiement === 'cheque') {
                montantsInitiaux.montant_cheques = typePaiement === 'credit' ? montantUtilise : -montantUtilise;
            } else if (methodePaiement === 'espece') {
                montantsInitiaux.montant_espece = typePaiement === 'credit' ? montantUtilise : -montantUtilise;
            }

            console.log(`💰 Création nouveau solde avec montants initiaux: traites=${montantsInitiaux.montant_traites}, cheques=${montantsInitiaux.montant_cheques}, espece=${montantsInitiaux.montant_espece}, methode=${methodePaiement}, type=${typePaiement}`);

            solde = await SoldeTresorerie.create({
                type_solde: soldeType,
                montant_total: soldeApres,
                montant_retenue: montantsInitiaux.montant_retenue,
                montant_traites: montantsInitiaux.montant_traites,
                montant_cheques: montantsInitiaux.montant_cheques,
                montant_espece: montantsInitiaux.montant_espece,
                station_id: stationId,
                user_id: userId,
                dernier_mouvement_id: tresorerieId,
                date_derniere_maj: new Date()
            }, { transaction });
        } else {
            // Mettre à jour les montants par méthode de paiement
            const updates = {
                montant_total: soldeApres,
                dernier_mouvement_id: tresorerieId,
                date_derniere_maj: new Date()
            };

            // CORRECTION: S'assurer que les valeurs existantes ne sont pas null avant de les utiliser
            const montantTraitesActuel = solde.montant_traites != null ? parseFloat(solde.montant_traites) : 0;
            const montantChequesActuel = solde.montant_cheques != null ? parseFloat(solde.montant_cheques) : 0;
            const montantEspeceActuel = solde.montant_espece != null ? parseFloat(solde.montant_espece) : 0;

            if (typePaiement === 'credit') {
                if (methodePaiement === 'traite') {
                    updates.montant_traites = montantTraitesActuel + montantUtilise;
                } else if (methodePaiement === 'cheque') {
                    updates.montant_cheques = montantChequesActuel + montantUtilise;
                } else if (methodePaiement === 'espece') {
                    updates.montant_espece = montantEspeceActuel + montantUtilise;
                }
            } else {
                // Pour les débits, on soustrait le montant (peut être négatif si dépense > solde disponible)
                if (methodePaiement === 'traite') {
                    updates.montant_traites = montantTraitesActuel - montantUtilise;
                } else if (methodePaiement === 'cheque') {
                    updates.montant_cheques = montantChequesActuel - montantUtilise;
                } else if (methodePaiement === 'espece') {
                    updates.montant_espece = montantEspeceActuel - montantUtilise;
                }
            }

            console.log(`💰 Mise à jour solde existant - methode=${methodePaiement}, montant=${montantUtilise}, traites=${updates.montant_traites || montantTraitesActuel}, cheques=${updates.montant_cheques || montantChequesActuel}, espece=${updates.montant_espece || montantEspeceActuel}`);

            await solde.update(updates, { transaction });
        }

        // PROTECTION CRITIQUE FINALE: Vérifier qu'aucun historique n'existe pour cette opération avant de créer
        // Cette vérification est nécessaire car la suppression au début pourrait ne pas avoir fonctionné
        const historiqueExistantPourCetteOperation = await HistoriqueSolde.findOne({
            where: {
                tresorerie_id: tresorerieId,
                type_solde: soldeType
            },
            transaction
        });

        if (historiqueExistantPourCetteOperation) {
            console.warn(`⚠️ Historique déjà existant pour tresorerie_id=${tresorerieId} et type_solde=${soldeType}. Suppression avant création.`);
            await HistoriqueSolde.destroy({
                where: {
                    tresorerie_id: tresorerieId,
                    type_solde: soldeType
                },
                transaction
            });
        }

        // Créer UNIQUEMENT l'entrée d'historique pour cette opération spécifique avec ce solde_type spécifique
        // IMPORTANT: Ne créer qu'UN SEUL historique pour cette opération (tresorerieId) spécifique
        // Ne JAMAIS créer d'historiques pour d'autres opérations même si elles partagent le même solde_tresorerie_id
        try {
            await HistoriqueSolde.create({
                tresorerie_id: tresorerieId,  // UNIQUEMENT pour cette opération spécifique
                solde_tresorerie_id: solde.id,
                type_solde: soldeType,
                solde_avant: soldeAvant,
                solde_apres: soldeApres,
                montant_mouvement: montantUtilise,
                type_mouvement: typePaiement
            }, { transaction });
            console.log(`✅ Historique créé UNIQUEMENT pour tresorerie_id=${tresorerieId}, type_solde=${soldeType}, montant=${montantUtilise}, solde_avant=${soldeAvant}, solde_apres=${soldeApres}`);
            
            // Vérification finale: s'assurer qu'un seul historique a été créé pour cette opération
            const historiquesCrees = await HistoriqueSolde.findAll({
                where: {
                    tresorerie_id: tresorerieId
                },
                transaction
            });

            if (historiquesCrees.length > 1) {
                console.error(`❌ ERREUR CRITIQUE: ${historiquesCrees.length} historiques créés pour tresorerie_id=${tresorerieId}. Suppression des doublons.`);
                // Garder seulement le dernier créé
                const historiqueAConserver = historiquesCrees.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
                await HistoriqueSolde.destroy({
                    where: {
                        tresorerie_id: tresorerieId,
                        id: { [Op.ne]: historiqueAConserver.id }
                    },
                    transaction
                });
            }
        } catch (error) {
            // Si une erreur de contrainte unique se produit, c'est qu'un historique existe déjà
            // Dans ce cas, supprimer l'ancien et créer le nouveau
            if (error.name === 'SequelizeUniqueConstraintError' || (error.name === 'SequelizeDatabaseError' && error.message && error.message.includes('Duplicate'))) {
                console.warn(`⚠️ Historique déjà existant pour tresorerie_id=${tresorerieId} et type_solde=${soldeType} (contrainte unique). Suppression et recréation.`);
                await HistoriqueSolde.destroy({
                    where: {
                        tresorerie_id: tresorerieId,
                        type_solde: soldeType
                    },
                    transaction
                });
                // Recréer l'historique UNIQUEMENT pour cette opération
                await HistoriqueSolde.create({
                    tresorerie_id: tresorerieId,  // UNIQUEMENT pour cette opération spécifique
                    solde_tresorerie_id: solde.id,
                    type_solde: soldeType,
                    solde_avant: soldeAvant,
                    solde_apres: soldeApres,
                    montant_mouvement: montantUtilise,
                    type_mouvement: typePaiement
                }, { transaction });
                console.log(`✅ Historique recréé UNIQUEMENT pour tresorerie_id=${tresorerieId}, type_solde=${soldeType}, montant=${montantUtilise}`);
            } else {
                console.error(`❌ Erreur lors de la création de l'historique:`, error);
                throw error;
            }
        }
    } catch (error) {
        console.error('Erreur mise à jour solde:', error);
        throw error;
    }
};

/**
 * Récupérer toutes les opérations de trésorerie avec pagination
 * Query obligatoire : station_id, user_id (filtrage par station et utilisateur)
 */
const getTresoreries = async (req, res) => {
    try {
        console.log('📥 getTresoreries appelé');

        const qStation = req.query.station_id;
        const qUser = req.query.user_id;
        if (
            qStation === undefined ||
            qStation === null ||
            String(qStation).trim() === '' ||
            qUser === undefined ||
            qUser === null ||
            String(qUser).trim() === ''
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'Les paramètres station_id et user_id sont obligatoires en query string (ex. ?station_id=1&user_id=2&page=1&limit=10).'
            });
        }

        const stationNum = parseInt(qStation, 10);
        const userNum = parseInt(qUser, 10);
        if (!Number.isInteger(stationNum) || stationNum <= 0 || !Number.isInteger(userNum) || userNum <= 0) {
            return res.status(400).json({
                success: false,
                message: 'station_id et user_id doivent être des entiers positifs.'
            });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const where = {
            station_id: stationNum,
            user_id: userNum
        };

        if (req.query.solde_type) {
            const st = String(req.query.solde_type).trim();
            if (st !== 'primaire' && st !== 'secondaire') {
                return res.status(400).json({
                    success: false,
                    message: 'solde_type invalide (primaire ou secondaire)'
                });
            }
            where.solde_type = st;
        }
        if (req.query.type_operation) where.type_operation = req.query.type_operation;
        if (req.query.type_paiement) where.type_paiement = req.query.type_paiement;
        if (req.query.statut) where.statut = req.query.statut;
        if (req.query.client_id) where.client_id = parseInt(req.query.client_id);
        if (req.query.fournisseur_id) where.fournisseur_id = parseInt(req.query.fournisseur_id);
        if (req.query.date_from) where.date_operation = { [Op.gte]: new Date(req.query.date_from) };
        if (req.query.date_to) {
            where.date_operation = {
                ...where.date_operation,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        console.log('🔍 Recherche avec where:', where);

        const { count, rows } = await Tresorerie.findAndCountAll({
            where,
            include: [
                { model: CategorieTresorerie, as: 'categorie', required: false },
                { model: RemiseBanque, as: 'remise_banque', required: false }
            ],
            order: [['date_operation', 'DESC']],
            limit,
            offset
        });

        console.log(`✅ Trouvé ${count} opérations`);

        res.json({
            success: true,
            data: {
                tresoreries: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('❌ Erreur récupération trésoreries:', error);
        console.error('Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des opérations de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les opérations de trésorerie par compte_bancaire_id
 */
const getTresoreriesByCompteBancaire = async (req, res) => {
    try {
        const { compte_bancaire_id } = req.params;
        
        if (!compte_bancaire_id) {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre compte_bancaire_id est obligatoire'
            });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const where = {
            compte_bancaire_id: parseInt(compte_bancaire_id)
        };
        
        // Filtrer par type_operation : par défaut inclure depense, recette et remise_banque
        // Si type_operation est spécifié dans la requête, utiliser cette valeur
        if (req.query.type_operation) {
            where.type_operation = req.query.type_operation;
        } else {
            // Par défaut, inclure depense, recette et remise_banque
            where.type_operation = {
                [Op.in]: ['depense', 'recette', 'remise_banque']
            };
        }
        
        // Filtrer par methode_paiement : par défaut inclure virement, cheque et traite
        // Si methode_paiement est spécifié dans la requête, utiliser cette valeur
        if (req.query.methode_paiement) {
            where.methode_paiement = req.query.methode_paiement;
        } else {
            // Par défaut, inclure virement, cheque et traite
            where.methode_paiement = {
                [Op.in]: ['virement', 'cheque', 'traite']
            };
        }
        
        // Filtres optionnels supplémentaires
        if (req.query.station_id) where.station_id = parseInt(req.query.station_id);
        if (req.query.type_paiement) where.type_paiement = req.query.type_paiement;
        if (req.query.statut) where.statut = req.query.statut;
        if (req.query.date_from) where.date_operation = { [Op.gte]: new Date(req.query.date_from) };
        if (req.query.date_to) {
            where.date_operation = {
                ...where.date_operation,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        console.log(`🔍 Recherche trésoreries par compte_bancaire_id=${compte_bancaire_id} avec where:`, JSON.stringify(where, null, 2));

        const { count, rows } = await Tresorerie.findAndCountAll({
            where,
            include: [
                { model: CategorieTresorerie, as: 'categorie', required: false },
                { model: RemiseBanque, as: 'remise_banque', required: false }
            ],
            order: [['date_operation', 'DESC']],
            limit,
            offset,
            logging: console.log // Activer le logging SQL pour debug
        });

        console.log(`✅ Trouvé ${count} opérations pour compte_bancaire_id=${compte_bancaire_id}`);
        console.log(`📊 Types d'opérations trouvés:`, rows.map(r => r.type_operation));
        console.log(`💳 Méthodes de paiement trouvées:`, rows.map(r => r.methode_paiement));

        res.json({
            success: true,
            data: {
                compte_bancaire_id: parseInt(compte_bancaire_id),
                tresoreries: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('❌ Erreur récupération trésoreries par compte_bancaire_id:', error);
        console.error('Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des opérations de trésorerie par compte bancaire',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer une opération de trésorerie par ID
 */
/**
 * Récupérer les opérations de trésorerie par client_id
 * GET /api/tresorerie/client/:client_id
 */
const getTresoreriesByClientId = async (req, res) => {
    try {
        const { client_id } = req.params;
        
        if (!client_id) {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre client_id est obligatoire'
            });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const where = {
            client_id: parseInt(client_id)
        };

        // Filtres optionnels
        if (req.query.station_id) where.station_id = parseInt(req.query.station_id);
        if (req.query.type_operation) where.type_operation = req.query.type_operation;
        if (req.query.type_paiement) where.type_paiement = req.query.type_paiement;
        if (req.query.statut) where.statut = req.query.statut;
        if (req.query.date_from) {
            where.date_operation = {
                ...where.date_operation,
                [Op.gte]: new Date(req.query.date_from)
            };
        }
        if (req.query.date_to) {
            where.date_operation = {
                ...where.date_operation,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        console.log(`🔍 Recherche trésorerie par client_id: ${client_id}, where:`, where);

        const { count, rows } = await Tresorerie.findAndCountAll({
            where,
            include: [
                { model: CategorieTresorerie, as: 'categorie', required: false },
                { model: RemiseBanque, as: 'remise_banque', required: false }
            ],
            order: [['date_operation', 'DESC']],
            limit,
            offset,
            distinct: true
        });

        const totalPages = Math.ceil(count / limit) || 1;

        res.json({
            success: true,
            data: {
                tresoreries: rows,
                pagination: {
                    page,
                    limit,
                    total: count,
                    pages: totalPages,
                    nb_total_pages: totalPages
                }
            }
        });
    } catch (error) {
        console.error('Erreur récupération trésorerie par client_id:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des opérations de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

const getTresoreriesByFournisseurId = async (req, res) => {
    try {
        const { fournisseur_id } = req.params;
        
        if (!fournisseur_id) {
            return res.status(400).json({
                success: false,
                message: 'Le paramètre fournisseur_id est obligatoire'
            });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const where = {
            fournisseur_id: parseInt(fournisseur_id)
        };

        // Filtres optionnels
        if (req.query.station_id) where.station_id = parseInt(req.query.station_id);
        if (req.query.type_operation) where.type_operation = req.query.type_operation;
        if (req.query.type_paiement) where.type_paiement = req.query.type_paiement;
        if (req.query.statut) where.statut = req.query.statut;
        if (req.query.date_from) {
            where.date_operation = {
                ...where.date_operation,
                [Op.gte]: new Date(req.query.date_from)
            };
        }
        if (req.query.date_to) {
            where.date_operation = {
                ...where.date_operation,
                [Op.lte]: new Date(req.query.date_to)
            };
        }

        console.log(`🔍 Recherche trésorerie par fournisseur_id: ${fournisseur_id}, where:`, where);

        const { count, rows } = await Tresorerie.findAndCountAll({
            where,
            include: [
                { model: CategorieTresorerie, as: 'categorie', required: false },
                { model: RemiseBanque, as: 'remise_banque', required: false }
            ],
            order: [['date_operation', 'DESC']],
            limit,
            offset,
            distinct: true
        });

        const totalPages = Math.ceil(count / limit) || 1;

        res.json({
            success: true,
            data: {
                tresoreries: rows,
                pagination: {
                    page,
                    limit,
                    total: count,
                    pages: totalPages,
                    nb_total_pages: totalPages
                }
            }
        });
    } catch (error) {
        console.error('Erreur récupération trésorerie par fournisseur_id:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des opérations de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

const getTresorerieById = async (req, res) => {
    try {
        const { id } = req.params;
        const tresorerie = await Tresorerie.findByPk(id, {
            include: [
                { model: CategorieTresorerie, as: 'categorie', required: false },
                { model: RemiseBanque, as: 'remise_banque', required: false }
            ]
        });

        if (!tresorerie) {
            return res.status(404).json({
                success: false,
                message: 'Opération de trésorerie non trouvée'
            });
        }

        res.json({
            success: true,
            data: { tresorerie }
        });
    } catch (error) {
        console.error('Erreur récupération trésorerie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de l\'opération de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Mettre à jour une opération de trésorerie
 */
const updateTresorerie = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { id } = req.params;
        const tresorerie = await Tresorerie.findByPk(id, { transaction });

        if (!tresorerie) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Opération de trésorerie non trouvée'
            });
        }

        // Récupérer les anciennes valeurs pour mettre à jour le solde
        const ancienMontant = parseFloat(tresorerie.montant);
        const ancienTypePaiement = tresorerie.type_paiement;
        const ancienSoldeType = tresorerie.solde_type;
        const ancienDepuisAvoir = tresorerie.depuis_avoir;
        const ancienClientId = tresorerie.client_id;

        await tresorerie.update(req.body, { transaction });

        // Déclarer les nouvelles valeurs en dehors du bloc if pour les utiliser plus bas
        const nouveauMontant = req.body.montant ? parseFloat(req.body.montant) : ancienMontant;
        const nouveauTypePaiement = req.body.type_paiement || ancienTypePaiement;
        const nouveauSoldeType = req.body.solde_type || ancienSoldeType;
        const nouveauDepuisAvoir = req.body.depuis_avoir !== undefined ? req.body.depuis_avoir : ancienDepuisAvoir;
        const nouveauClientId = req.body.client_id !== undefined ? req.body.client_id : ancienClientId;

        // Si le montant ou le type de paiement a changé, mettre à jour le solde
        if (req.body.montant || req.body.type_paiement || req.body.solde_type) {

            // Vérifier si quelque chose a vraiment changé pour éviter les appels inutiles
            const montantChange = nouveauMontant !== ancienMontant;
            const typePaiementChange = nouveauTypePaiement !== ancienTypePaiement;
            const soldeTypeChange = nouveauSoldeType !== ancienSoldeType;

            // Si rien n'a changé, ne pas mettre à jour les soldes
            if (!montantChange && !typePaiementChange && !soldeTypeChange && ancienSoldeType === nouveauSoldeType) {
                // Rien à faire
            } else {
                // Supprimer les anciens historiques pour cette opération avant de créer les nouveaux
                // Cela évite les doublons si on met à jour plusieurs fois
                if (ancienSoldeType) {
                    await HistoriqueSolde.destroy({
                        where: {
                            tresorerie_id: id,
                            type_solde: ancienSoldeType
                        },
                        transaction
                    });
                }
                if (nouveauSoldeType && nouveauSoldeType !== ancienSoldeType) {
                    await HistoriqueSolde.destroy({
                        where: {
                            tresorerie_id: id,
                            type_solde: nouveauSoldeType
                        },
                        transaction
                    });
                }

                // Annuler l'ancien mouvement seulement si le solde type a changé ou si le montant/type a changé
                if (ancienSoldeType && (soldeTypeChange || montantChange || typePaiementChange)) {
                    await updateSoldeTresorerie(
                        id,
                        ancienSoldeType,
                        ancienTypePaiement === 'credit' ? 'debit' : 'credit',
                        ancienMontant,
                        tresorerie.station_id,
                        tresorerie.user_id,
                        transaction
                    );
                }

                // Appliquer le nouveau mouvement seulement si le solde type a changé ou si le montant/type a changé
                if (nouveauSoldeType && (soldeTypeChange || montantChange || typePaiementChange)) {
                    await updateSoldeTresorerie(
                        id,
                        nouveauSoldeType,
                        nouveauTypePaiement,
                        nouveauMontant,
                        tresorerie.station_id,
                        tresorerie.user_id,
                        transaction
                    );
                }
            }
        }

        // Mettre à jour solde_client si client_id est présent et si c'est un paiement avoir ou facture
        // Utiliser les variables déjà déclarées plus haut
        
        // Vérifier si c'est un paiement avoir ou facture (ancien ou nouveau)
        const ancienIsPaiementAvoir = ancienTypePaiement === 'debit' && ancienDepuisAvoir === true;
        const ancienIsPaiementFacture = ancienTypePaiement === 'credit' && ancienDepuisAvoir === false;
        const nouveauIsPaiementAvoir = nouveauTypePaiement === 'debit' && nouveauDepuisAvoir === true;
        const nouveauIsPaiementFacture = nouveauTypePaiement === 'credit' && nouveauDepuisAvoir === false;
        
        // Mettre à jour solde_client pour l'ancien client_id si nécessaire
        if (ancienClientId && (ancienIsPaiementAvoir || ancienIsPaiementFacture)) {
            await updateSoldeClient(ancienClientId, transaction, `UPDATE-${id}`);
        }
        
        // Mettre à jour solde_client pour le nouveau client_id si différent ou si c'est un paiement avoir/facture
        if (nouveauClientId && (nouveauIsPaiementAvoir || nouveauIsPaiementFacture)) {
            if (nouveauClientId !== ancienClientId || nouveauTypePaiement !== ancienTypePaiement || nouveauDepuisAvoir !== ancienDepuisAvoir) {
                await updateSoldeClient(nouveauClientId, transaction, `UPDATE-${id}`);
            }
        }

        await transaction.commit();

        const tresorerieUpdated = await Tresorerie.findByPk(id, {
            include: [
                { model: CategorieTresorerie, as: 'categorie', required: false },
                { model: RemiseBanque, as: 'remise_banque', required: false }
            ]
        });

        res.json({
            success: true,
            message: 'Opération de trésorerie mise à jour avec succès',
            data: { tresorerie: tresorerieUpdated }
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur mise à jour trésorerie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour de l\'opération de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Supprimer une opération de trésorerie
 */
const deleteTresorerie = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { id } = req.params;
        const tresorerie = await Tresorerie.findByPk(id, { transaction });

        if (!tresorerie) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Opération de trésorerie non trouvée'
            });
        }

        // Annuler le mouvement dans le solde
        if (tresorerie.solde_type) {
            await updateSoldeTresorerie(
                id,
                tresorerie.solde_type,
                tresorerie.type_paiement === 'credit' ? 'debit' : 'credit',
                parseFloat(tresorerie.montant),
                tresorerie.station_id,
                tresorerie.user_id,
                transaction
            );
        }

        // Marquer comme annulé plutôt que supprimer
        await tresorerie.update({ statut: 'annule' }, { transaction });

        // Mettre à jour solde_client si c'était un paiement avoir ou facture
        if (tresorerie.client_id) {
            const isPaiementAvoir = tresorerie.type_paiement === 'debit' && tresorerie.depuis_avoir === true;
            const isPaiementFacture = tresorerie.type_paiement === 'credit' && tresorerie.depuis_avoir === false;
            
            if (isPaiementAvoir || isPaiementFacture) {
                await updateSoldeClient(tresorerie.client_id, transaction, `DELETE-${id}`);
            }
        }

        await transaction.commit();

        res.json({
            success: true,
            message: 'Opération de trésorerie annulée avec succès'
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur suppression trésorerie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression de l\'opération de trésorerie',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

module.exports = {
    createTresorerie,
    getTresoreries,
    getTresoreriesByCompteBancaire,
    getTresoreriesByClientId,
    getTresoreriesByFournisseurId,
    getTresorerieById,
    updateTresorerie,
    deleteTresorerie
};

