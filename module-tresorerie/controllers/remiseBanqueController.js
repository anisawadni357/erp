const { RemiseBanque, RemiseBanqueLigne, Tresorerie, SoldeTresorerie, HistoriqueSolde, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Créer une nouvelle remise en banque
 */
const createRemiseBanque = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        console.log('📥 POST /remises-banque - Requête reçue');
        console.log('📦 Body complet:', JSON.stringify(req.body, null, 2));
        console.log('📦 Clés disponibles dans req.body:', Object.keys(req.body));
        
        // Vérifier si les lignes sont envoyées sous un autre nom
        const lignesPossibleNames = ['lignes', 'lignes_remise', 'items', 'lignes_banque', 'remise_lignes'];
        let lignes = req.body.lignes;
        
        // Chercher les lignes sous différents noms possibles
        if (!lignes || !Array.isArray(lignes) || lignes.length === 0) {
            for (const name of lignesPossibleNames) {
                if (req.body[name] && Array.isArray(req.body[name]) && req.body[name].length > 0) {
                    console.warn(`⚠️ Lignes trouvées sous le nom '${name}' au lieu de 'lignes'`);
                    lignes = req.body[name];
                    break;
                }
            }
        }
        
        const {
            numero_remise,
            date_remise,
            date_banque,
            montant_total,
            montant_ttc,
            type_remise,
            methode_paiement,
            compte_bancaire_id,
            banque_id,
            nom_compte,
            nom_banque,
            code_bancaire,
            iban,
            statut = 'en_attente',
            note,
            station_id,
            user_id,
            solde_type,
            tresorerie_id // ID de l'opération de trésorerie associée (optionnel)
        } = req.body;
        
        // S'assurer que lignes est toujours un tableau
        if (!lignes) {
            lignes = [];
        }
        
        // Si type_remise n'est pas fourni, essayer de le dériver de methode_paiement
        let typeRemiseFinal = type_remise;
        if (!typeRemiseFinal && methode_paiement) {
            // Mapper methode_paiement vers type_remise
            const methodeToTypeRemise = {
                'espece': 'espece',
                'cheque': 'cheque',
                'traite': 'traites',
                'virement': 'virement',
                'carte': 'carte'
            };
            typeRemiseFinal = methodeToTypeRemise[methode_paiement.toLowerCase()] || methode_paiement;
        }
        
        console.log('📋 Lignes extraites:', JSON.stringify(lignes, null, 2));
        console.log('📋 Type de lignes:', typeof lignes);
        console.log('📋 Est un tableau?:', Array.isArray(lignes));
        console.log('📋 Nombre de lignes:', lignes.length);
        console.log('📋 type_remise fourni:', type_remise);
        console.log('📋 methode_paiement fourni:', methode_paiement);
        console.log('📋 type_remise final:', typeRemiseFinal);

        if (!numero_remise || !date_banque || !typeRemiseFinal || !banque_id || !station_id || !user_id) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Les champs numero_remise, date_banque, type_remise (ou methode_paiement), banque_id, station_id et user_id sont obligatoires'
            });
        }

        // Vérifier si remise_banque_id est fourni (mise à jour) ou si une remise avec ce numero_remise existe déjà
        let remiseBanque;
        const remiseBanqueId = req.body.remise_banque_id || req.body.id;
        
        if (remiseBanqueId) {
            // Mise à jour d'une remise existante
            remiseBanque = await RemiseBanque.findByPk(remiseBanqueId, { transaction });
            if (!remiseBanque) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: `Remise banque avec ID ${remiseBanqueId} introuvable`
                });
            }
            
            // Vérifier si le numero_remise change et s'il existe déjà
            if (remiseBanque.numero_remise !== numero_remise) {
                const remiseExistante = await RemiseBanque.findOne({
                    where: { numero_remise },
                    transaction
                });
                if (remiseExistante && remiseExistante.id !== remiseBanqueId) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: `Une remise banque avec le numéro "${numero_remise}" existe déjà (ID: ${remiseExistante.id})`
                    });
                }
            }
            
            // Mettre à jour la remise existante
            await remiseBanque.update({
                numero_remise,
                date_remise: date_remise || remiseBanque.date_remise,
                date_banque,
                montant_total: montant_total || remiseBanque.montant_total,
                type_remise: typeRemiseFinal,
                compte_bancaire_id: compte_bancaire_id || remiseBanque.compte_bancaire_id,
                banque_id: banque_id || remiseBanque.banque_id,
                nom_compte: nom_compte !== undefined ? nom_compte : remiseBanque.nom_compte,
                nom_banque: nom_banque !== undefined ? nom_banque : remiseBanque.nom_banque,
                code_bancaire: code_bancaire !== undefined ? code_bancaire : remiseBanque.code_bancaire,
                iban: iban !== undefined ? iban : remiseBanque.iban,
                statut: statut || remiseBanque.statut,
                note: note !== undefined ? note : remiseBanque.note,
                station_id: station_id || remiseBanque.station_id,
                user_id: user_id || remiseBanque.user_id
            }, { transaction });
            
            console.log(`📝 Remise banque mise à jour avec ID: ${remiseBanque.id}`);
        } else {
            // Création d'une nouvelle remise - vérifier si numero_remise existe déjà
            const remiseExistante = await RemiseBanque.findOne({
                where: { numero_remise },
                transaction
            });
            
            if (remiseExistante) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Une remise banque avec le numéro "${numero_remise}" existe déjà (ID: ${remiseExistante.id})`,
                    existing_remise_id: remiseExistante.id
                });
            }
            
            // Créer une nouvelle remise
            remiseBanque = await RemiseBanque.create({
                numero_remise,
                date_remise: date_remise || new Date(),
                date_banque,
                montant_total: montant_total || 0,
                type_remise: typeRemiseFinal,
                compte_bancaire_id,
                banque_id,
                nom_compte,
                nom_banque,
                code_bancaire,
                iban,
                statut,
                note,
                station_id,
                user_id
            }, { transaction });
            
            console.log(`📋 Remise banque créée avec ID: ${remiseBanque.id}`);
        }

        console.log(`📦 Nombre de lignes reçues: ${lignes ? lignes.length : 0}`);
        console.log(`📦 Type de lignes: ${Array.isArray(lignes) ? 'Array' : typeof lignes}`);
        console.log(`📦 Contenu des lignes:`, JSON.stringify(lignes, null, 2));

        // Créer les lignes de remise
        let lignesCreees = [];
        let erreursLignes = [];
        let lignesAData = []; // Initialiser ici pour qu'il soit accessible partout
        
        if (lignes && Array.isArray(lignes) && lignes.length > 0) {
            console.log(`✅ Début création de ${lignes.length} ligne(s) de remise`);
            
            // Fonction pour mapper type_remise vers type_ligne
            const mapTypeLigne = (type) => {
                if (!type) return null;
                // type_remise peut être 'traites' (pluriel) mais type_ligne attend 'traite' (singulier)
                if (type === 'traites') return 'traite';
                if (type === 'cheque') return 'cheque';
                if (type === 'espece') return 'espece';
                return type; // Si déjà au bon format
            };

            // Préparer les données des lignes à créer (déjà initialisé plus haut)
            
            for (let i = 0; i < lignes.length; i++) {
                const ligne = lignes[i];
                console.log(`📝 Traitement ligne ${i + 1}/${lignes.length}:`, JSON.stringify(ligne, null, 2));

                try {
                    // Déterminer le type_ligne
                    const typeLigne = ligne.type_ligne ? mapTypeLigne(ligne.type_ligne) : mapTypeLigne(typeRemiseFinal);
                    
                    // Vérifier que le montant est présent et valide
                    const montantLigne = parseFloat(ligne.montant);
                    if (isNaN(montantLigne) || montantLigne <= 0) {
                        const erreur = `Ligne ${i + 1}: Montant invalide ou manquant: ${ligne.montant}`;
                        console.error(`❌ ${erreur}`);
                        erreursLignes.push(erreur);
                        continue; // Passer à la ligne suivante
                    }

                    if (!typeLigne) {
                        const erreur = `Ligne ${i + 1}: Type de ligne invalide (type_remise: ${typeRemiseFinal}, type_ligne: ${ligne.type_ligne})`;
                        console.error(`❌ ${erreur}`);
                        erreursLignes.push(erreur);
                        continue;
                    }

                    // Préparer les données de la ligne avec TOUS les champs nécessaires
                    const ligneData = {
                        remise_banque_id: remiseBanque.id, // OBLIGATOIRE - ID de la remise banque créée
                        tresorerie_id: ligne.tresorerie_id || null, // Optionnel - ID de l'opération de trésorerie
                        type_ligne: typeLigne, // OBLIGATOIRE - Type de ligne (cheque, traite, espece)
                        numero: ligne.numero || null, // Optionnel - Numéro du chèque/traite
                        montant: montantLigne, // OBLIGATOIRE - Montant de la ligne
                        date_echeance: ligne.date_echeance ? new Date(ligne.date_echeance) : null, // Optionnel - Date d'échéance
                        porteur: ligne.porteur || null, // Optionnel - Nom du porteur
                        statut: ligne.statut || 'en_attente' // Par défaut 'en_attente'
                    };
                    
                    // Validation stricte des champs obligatoires
                    if (!ligneData.remise_banque_id) {
                        throw new Error(`remise_banque_id est obligatoire`);
                    }
                    if (!ligneData.type_ligne) {
                        throw new Error(`type_ligne est obligatoire`);
                    }
                    if (!ligneData.montant || ligneData.montant <= 0) {
                        throw new Error(`montant est obligatoire et doit être > 0`);
                    }
                    
                    lignesAData.push(ligneData);
                    console.log(`✅ Ligne ${i + 1} préparée avec tous les champs:`, JSON.stringify(ligneData, null, 2));
                } catch (error) {
                    const erreur = `Ligne ${i + 1}: Erreur lors de la préparation - ${error.message}`;
                    console.error(`❌ ${erreur}`);
                    console.error(`❌ Détails de l'erreur:`, error);
                    erreursLignes.push(erreur);
                }
            }
            
            // Créer les lignes une par une pour garantir qu'elles sont toutes créées
            // Note: bulkCreate avec MySQL peut avoir des problèmes avec les transactions
            if (lignesAData.length > 0) {
                try {
                    console.log(`📦 Création de ${lignesAData.length} ligne(s) une par une...`);
                    console.log(`📦 Données à créer:`, JSON.stringify(lignesAData, null, 2));
                    
                    // Créer chaque ligne individuellement pour garantir la création
                    for (let i = 0; i < lignesAData.length; i++) {
                        const ligneData = lignesAData[i];
                        console.log(`📝 Création ligne ${i + 1}/${lignesAData.length}:`, JSON.stringify(ligneData, null, 2));
                        
                        try {
                            // Créer la ligne avec validation stricte
                            console.log(`🔄 Tentative de création ligne ${i + 1} avec données:`, JSON.stringify(ligneData, null, 2));
                            
                            const ligneCreee = await RemiseBanqueLigne.create(ligneData, { 
                                transaction,
                                validate: true,
                                returning: true // S'assurer que l'instance créée est retournée
                            });
                            
                            // Vérifier que la ligne a bien été créée avec un ID
                            if (!ligneCreee || !ligneCreee.id) {
                                throw new Error(`La ligne a été créée mais n'a pas d'ID`);
                            }
                            
                            lignesCreees.push(ligneCreee);
                            console.log(`✅✅✅ Ligne ${i + 1} créée avec SUCCÈS dans la DB:`);
                            console.log(`   - ID: ${ligneCreee.id}`);
                            console.log(`   - remise_banque_id: ${ligneCreee.remise_banque_id}`);
                            console.log(`   - tresorerie_id: ${ligneCreee.tresorerie_id || 'NULL'}`);
                            console.log(`   - type_ligne: ${ligneCreee.type_ligne}`);
                            console.log(`   - montant: ${ligneCreee.montant}`);
                            console.log(`   - numero: ${ligneCreee.numero || 'NULL'}`);
                            console.log(`   - porteur: ${ligneCreee.porteur || 'NULL'}`);
                            console.log(`   - statut: ${ligneCreee.statut}`);
                            
                            // Vérification immédiate dans la DB
                            const ligneVerifiee = await RemiseBanqueLigne.findByPk(ligneCreee.id, { transaction });
                            if (ligneVerifiee) {
                                console.log(`   ✅ Vérification DB: Ligne trouvée avec ID=${ligneVerifiee.id}`);
                            } else {
                                console.error(`   ❌ PROBLÈME: Ligne créée mais non trouvée dans la DB avec ID=${ligneCreee.id}`);
                            }
                        } catch (ligneError) {
                            const erreur = `Ligne ${i + 1}: Erreur lors de la création - ${ligneError.message}`;
                            console.error(`❌❌❌ ${erreur}`);
                            console.error(`❌ Nom de l'erreur:`, ligneError.name);
                            console.error(`❌ Message complet:`, ligneError.message);
                            console.error(`❌ Données qui ont causé l'erreur:`, JSON.stringify(ligneData, null, 2));
                            if (ligneError.errors) {
                                console.error(`❌ Erreurs de validation Sequelize:`, ligneError.errors);
                            }
                            console.error(`❌ Stack:`, ligneError.stack);
                            erreursLignes.push(erreur);
                            // Ne pas arrêter, continuer avec les autres lignes
                        }
                    }
                    
                    console.log(`✅ ${lignesCreees.length}/${lignesAData.length} ligne(s) créée(s) avec succès`);
                    
                    // Vérifier dans la base de données que les lignes existent vraiment
                    if (lignesCreees.length > 0) {
                        const lignesVerifiees = await RemiseBanqueLigne.findAll({
                            where: { remise_banque_id: remiseBanque.id },
                            transaction
                        });
                        console.log(`🔍 Vérification DB: ${lignesVerifiees.length} ligne(s) trouvée(s) dans la base pour remise_banque_id=${remiseBanque.id}`);
                        
                        if (lignesVerifiees.length !== lignesCreees.length) {
                            console.error(`❌ INCOHÉRENCE: ${lignesCreees.length} ligne(s) créée(s) mais ${lignesVerifiees.length} trouvée(s) dans la DB`);
                        }
                    }
                } catch (error) {
                    console.error(`❌ Erreur lors de la création des lignes:`, error);
                    console.error(`❌ Message:`, error.message);
                    console.error(`❌ Name:`, error.name);
                    console.error(`❌ Stack:`, error.stack);
                    throw error; // Propager l'erreur pour annuler la transaction
                }
            } else {
                console.warn(`⚠️ Aucune ligne valide à créer après validation`);
                if (erreursLignes.length > 0) {
                    console.warn(`⚠️ Erreurs rencontrées:`, erreursLignes);
                }
            }
            
            // Avertir si certaines lignes n'ont pas pu être créées
            if (erreursLignes.length > 0) {
                console.warn(`⚠️ ${erreursLignes.length} ligne(s) n'a/ont pas pu être créée(s):`, erreursLignes);
            }
        } else {
            console.warn(`⚠️ Aucune ligne fournie dans la requête. Création automatique d'une ligne basée sur les données de la remise banque...`);
            
            // Si aucune ligne n'est fournie, créer automatiquement une ligne basée sur les données de la remise banque
            if (montant_total && parseFloat(montant_total) > 0) {
                console.log(`📝 Création automatique d'une ligne pour remise_banque_id=${remiseBanque.id}`);
                
                // Fonction pour mapper type_remise vers type_ligne
                const mapTypeLigne = (type) => {
                    if (!type) return null;
                    if (type === 'traites') return 'traite';
                    if (type === 'cheque') return 'cheque';
                    if (type === 'espece') return 'espece';
                    return type;
                };
                
                // Déterminer le tresorerie_id
                let tresorerieIdFinal = tresorerie_id || null;
                
                // Si tresorerie_id n'est pas fourni, chercher une opération de trésorerie existante liée à cette remise
                if (!tresorerieIdFinal) {
                    console.log(`🔍 Recherche d'une opération de trésorerie existante pour remise_banque_id=${remiseBanque.id}...`);
                    const tresorerieExistante = await Tresorerie.findOne({
                        where: { remise_banque_id: remiseBanque.id },
                        order: [['created_at', 'DESC']],
                        transaction
                    });
                    
                    if (tresorerieExistante) {
                        tresorerieIdFinal = tresorerieExistante.id;
                        console.log(`✅ Opération de trésorerie trouvée: tresorerie_id=${tresorerieIdFinal}`);
                    } else {
                        console.log(`⚠️ Aucune opération de trésorerie trouvée. Création automatique d'une opération de trésorerie...`);
                        
                        // Créer automatiquement une opération de trésorerie de type "remise_banque"
                        try {
                            // Mapper type_remise vers methode_paiement
                            const mapMethodePaiement = (type) => {
                                if (type === 'traites') return 'traite';
                                if (type === 'cheque') return 'cheque';
                                if (type === 'espece') return 'espece';
                                return type || 'espece';
                            };
                            
                            const methodePaiement = mapMethodePaiement(typeRemiseFinal);
                            const montantTresorerie = parseFloat(montant_total);
                            // Si montant_ttc n'est pas fourni, utiliser la même valeur que montant
                            const montantTtcValue = montant_ttc ? parseFloat(montant_ttc) : montantTresorerie;
                            
                            // Déterminer solde_type si non fourni
                            let soldeTypeFinal = solde_type;
                            if (!soldeTypeFinal) {
                                // Par défaut, utiliser 'primaire' pour les remises banque
                                soldeTypeFinal = 'primaire';
                            }
                            
                            const tresorerieCreee = await Tresorerie.create({
                                date_operation: date_banque ? new Date(date_banque) : new Date(),
                                type_operation: 'remise_banque',
                                type_paiement: 'credit', // Une remise banque est généralement un crédit
                                montant: montantTresorerie,
                                montant_ttc: montantTtcValue,
                                methode_paiement: methodePaiement,
                                remise_banque_id: remiseBanque.id,
                                numero_remise: numero_remise,
                                date_banque: date_banque ? new Date(date_banque) : null,
                                banque_id: banque_id,
                                compte_bancaire_id: compte_bancaire_id,
                                solde_type: soldeTypeFinal,
                                note: note,
                                user_id: user_id,
                                station_id: station_id,
                                statut: 'actif'
                            }, { transaction });
                            
                            tresorerieIdFinal = tresorerieCreee.id;
                            console.log(`✅ Opération de trésorerie créée automatiquement: tresorerie_id=${tresorerieIdFinal}`);
                            
                            // Mettre à jour le solde de trésorerie (une remise banque retire de la caisse)
                            try {
                                await updateSoldeTresorerieForRemise(
                                    tresorerieCreee.id,
                                    soldeTypeFinal,
                                    methodePaiement,
                                    montantTresorerie,
                                    station_id,
                                    user_id,
                                    transaction
                                );
                            } catch (errorSolde) {
                                console.error(`❌ Erreur lors de la mise à jour du solde de trésorerie:`, errorSolde);
                                // Ne pas faire échouer la transaction, juste logger l'erreur
                            }
                        } catch (errorTresorerie) {
                            console.error(`❌ Erreur lors de la création automatique de l'opération de trésorerie:`, errorTresorerie);
                            console.error(`❌ La ligne sera créée sans tresorerie_id`);
                        }
                    }
                } else {
                    console.log(`✅ tresorerie_id fourni dans la requête: ${tresorerieIdFinal}`);
                }
                
                const typeLigne = mapTypeLigne(typeRemiseFinal);
                const montantLigne = parseFloat(montant_total);
                
                if (typeLigne && montantLigne > 0) {
                    const ligneDataAuto = {
                        remise_banque_id: remiseBanque.id,
                        tresorerie_id: tresorerieIdFinal, // Utiliser le tresorerie_id trouvé ou créé
                        type_ligne: typeLigne,
                        numero: numero_remise || null, // Utiliser le numéro de remise comme numéro de ligne
                        montant: montantLigne,
                        date_echeance: date_banque ? new Date(date_banque) : null,
                        porteur: null,
                        statut: 'en_attente'
                    };
                    
                    lignesAData.push(ligneDataAuto);
                    console.log(`✅ Ligne automatique préparée:`, JSON.stringify(ligneDataAuto, null, 2));
                    
                    // Créer la ligne automatique
                    try {
                        console.log(`🔄 Création de la ligne automatique...`);
                        const ligneCreeeAuto = await RemiseBanqueLigne.create(ligneDataAuto, { 
                            transaction,
                            validate: true,
                            returning: true
                        });
                        
                        lignesCreees.push(ligneCreeeAuto);
                        console.log(`✅✅✅ Ligne automatique créée avec SUCCÈS:`);
                        console.log(`   - ID: ${ligneCreeeAuto.id}`);
                        console.log(`   - remise_banque_id: ${ligneCreeeAuto.remise_banque_id}`);
                        console.log(`   - tresorerie_id: ${ligneCreeeAuto.tresorerie_id || 'NULL'}`);
                        console.log(`   - type_ligne: ${ligneCreeeAuto.type_ligne}`);
                        console.log(`   - montant: ${ligneCreeeAuto.montant}`);
                        console.log(`   - numero: ${ligneCreeeAuto.numero || 'NULL'}`);
                    } catch (errorAuto) {
                        const erreur = `Erreur lors de la création de la ligne automatique - ${errorAuto.message}`;
                        console.error(`❌ ${erreur}`);
                        console.error(`❌ Détails:`, errorAuto);
                        erreursLignes.push(erreur);
                    }
                } else {
                    console.error(`❌ Impossible de créer une ligne automatique: type_ligne=${typeLigne}, montant=${montantLigne}`);
                }
            } else {
                console.warn(`⚠️ Impossible de créer une ligne automatique: montant_total invalide ou manquant`);
            }
        }

        // Vérification finale avant commit
        console.log(`🔍🔍🔍 RÉSUMÉ AVANT COMMIT:`);
        console.log(`   - Nombre de lignes reçues dans la requête: ${lignes ? lignes.length : 0}`);
        console.log(`   - Nombre de lignes préparées: ${lignesAData ? lignesAData.length : 0}`);
        console.log(`   - Nombre de lignes créées avec succès: ${lignesCreees.length}`);
        console.log(`   - Nombre d'erreurs: ${erreursLignes.length}`);
        
        if (lignesCreees.length > 0) {
            console.log(`🔍 Vérification finale avant commit: ${lignesCreees.length} ligne(s) créée(s)`);
            const lignesAvantCommit = await RemiseBanqueLigne.findAll({
                where: { remise_banque_id: remiseBanque.id },
                transaction
            });
            console.log(`🔍 Lignes trouvées dans la transaction avant commit: ${lignesAvantCommit.length}`);
            
            if (lignesAvantCommit.length !== lignesCreees.length) {
                console.error(`❌❌❌ INCOHÉRENCE CRITIQUE: ${lignesCreees.length} ligne(s) créée(s) mais ${lignesAvantCommit.length} trouvée(s) dans la transaction`);
            }
        } else {
            // Avertir si aucune ligne n'a été créée alors qu'il y en avait dans la requête
            if (lignes && Array.isArray(lignes) && lignes.length > 0) {
                console.error(`❌❌❌ ATTENTION: Aucune ligne créée alors que ${lignes.length} ligne(s) était/sont dans la requête`);
                console.error(`❌ Erreurs rencontrées:`, erreursLignes);
            } else {
                console.warn(`⚠️ Aucune ligne à créer (lignes vide ou non fournie)`);
            }
        }

        await transaction.commit();
        console.log(`✅ Transaction commitée avec succès`);

        // Vérification après commit pour s'assurer que les lignes sont persistées
        const lignesApresCommit = await RemiseBanqueLigne.findAll({
            where: { remise_banque_id: remiseBanque.id }
        });
        console.log(`🔍 Lignes trouvées dans la DB après commit: ${lignesApresCommit.length}`);

        // Récupérer la remise complète avec ses lignes
        const remiseComplete = await RemiseBanque.findByPk(remiseBanque.id, {
            include: [
                { model: RemiseBanqueLigne, as: 'lignes', required: false }
            ]
        });

        console.log(`📊 Remise complète récupérée:`, {
            id: remiseComplete.id,
            numero_remise: remiseComplete.numero_remise,
            nombre_lignes: remiseComplete.lignes ? remiseComplete.lignes.length : 0
        });

        if (remiseComplete.lignes && remiseComplete.lignes.length > 0) {
            remiseComplete.lignes.forEach((ligne, index) => {
                console.log(`   📋 Ligne ${index + 1}: ID=${ligne.id}, montant=${ligne.montant}, type=${ligne.type_ligne}`);
            });
        } else {
            console.error(`❌ PROBLÈME: Aucune ligne trouvée dans remiseComplete.lignes malgré ${lignesCreees.length} ligne(s) créée(s)`);
        }

        // Vérification finale après commit
        const lignesFinales = await RemiseBanqueLigne.findAll({
            where: { remise_banque_id: remiseBanque.id }
        });
        
        console.log(`🔍🔍🔍 RÉSUMÉ FINAL APRÈS COMMIT:`);
        console.log(`   - Remise banque ID: ${remiseBanque.id}`);
        console.log(`   - Lignes créées dans la transaction: ${lignesCreees.length}`);
        console.log(`   - Lignes trouvées dans la DB après commit: ${lignesFinales.length}`);
        
        if (lignesFinales.length === 0 && lignes && Array.isArray(lignes) && lignes.length > 0) {
            console.error(`❌❌❌ PROBLÈME CRITIQUE: Aucune ligne trouvée dans la DB après commit alors que ${lignes.length} ligne(s) était/sont dans la requête`);
            console.error(`❌ Cela signifie que les lignes n'ont pas été persistées en base de données`);
        }

        res.status(201).json({
            success: true,
            message: 'Remise en banque créée avec succès',
            data: { 
                remise_banque: remiseComplete,
                lignes_creees: lignesCreees.length,
                lignes_trouvees_db: lignesFinales.length,
                lignes_total: lignes ? lignes.length : 0,
                erreurs: erreursLignes.length > 0 ? erreursLignes : undefined,
                warning: (lignes && Array.isArray(lignes) && lignes.length > 0 && lignesFinales.length === 0) 
                    ? 'Aucune ligne n\'a été créée en base de données malgré la présence de lignes dans la requête' 
                    : undefined
            }
        });
    } catch (error) {
        await transaction.rollback();
        console.error('❌ Erreur création remise banque:', error);
        console.error('❌ Stack trace:', error.stack);
        console.error('❌ Body de la requête:', JSON.stringify(req.body, null, 2));
        
        // Gérer spécifiquement l'erreur de contrainte d'unicité
        if (error.name === 'SequelizeUniqueConstraintError') {
            const field = error.errors && error.errors[0] ? error.errors[0].path : 'numero_remise';
            const value = error.errors && error.errors[0] ? error.errors[0].value : req.body.numero_remise;
            
            return res.status(400).json({
                success: false,
                message: `Une remise banque avec le ${field} "${value}" existe déjà`,
                error: 'Contrainte d\'unicité violée',
                field: field,
                value: value
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création de la remise en banque',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur',
            details: process.env.NODE_ENV === 'development' ? {
                message: error.message,
                name: error.name,
                stack: error.stack
            } : undefined
        });
    }
};

/**
 * Récupérer toutes les remises en banque
 */
const getRemisesBanque = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const where = {};
        if (req.query.station_id) where.station_id = req.query.station_id;
        if (req.query.statut) where.statut = req.query.statut;
        if (req.query.type_remise) where.type_remise = req.query.type_remise;

        const { count, rows } = await RemiseBanque.findAndCountAll({
            where,
            include: [
                { model: RemiseBanqueLigne, as: 'lignes', required: false }
            ],
            order: [['date_remise', 'DESC']],
            limit,
            offset
        });

        res.json({
            success: true,
            data: {
                remises_banque: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('Erreur récupération remises banque:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des remises en banque',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer les remises en banque par compte_bancaire_id
 */
const getRemisesBanqueByCompteBancaire = async (req, res) => {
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
        
        // Filtres optionnels supplémentaires
        if (req.query.station_id) where.station_id = req.query.station_id;
        if (req.query.statut) where.statut = req.query.statut;
        if (req.query.type_remise) where.type_remise = req.query.type_remise;

        console.log(`🔍 Recherche remises banque par compte_bancaire_id=${compte_bancaire_id} avec where:`, where);

        const { count, rows } = await RemiseBanque.findAndCountAll({
            where,
            include: [
                { model: RemiseBanqueLigne, as: 'lignes', required: false }
            ],
            order: [['date_remise', 'DESC']],
            limit,
            offset
        });

        console.log(`✅ Trouvé ${count} remises pour compte_bancaire_id=${compte_bancaire_id}`);

        res.json({
            success: true,
            data: {
                compte_bancaire_id: parseInt(compte_bancaire_id),
                remises_banque: rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    pages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error('❌ Erreur récupération remises banque par compte_bancaire_id:', error);
        console.error('Stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des remises en banque par compte bancaire',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Récupérer une remise en banque par ID
 */
const getRemiseBanqueById = async (req, res) => {
    try {
        const { id } = req.params;
        const remiseBanque = await RemiseBanque.findByPk(id, {
            include: [
                { model: RemiseBanqueLigne, as: 'lignes', required: false }
            ]
        });

        if (!remiseBanque) {
            return res.status(404).json({
                success: false,
                message: 'Remise en banque non trouvée'
            });
        }

        res.json({
            success: true,
            data: { remise_banque: remiseBanque }
        });
    } catch (error) {
        console.error('Erreur récupération remise banque:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de la remise en banque',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Mettre à jour une remise en banque
 */
const updateRemiseBanque = async (req, res) => {
    try {
        const { id } = req.params;
        const remiseBanque = await RemiseBanque.findByPk(id);

        if (!remiseBanque) {
            return res.status(404).json({
                success: false,
                message: 'Remise en banque non trouvée'
            });
        }

        await remiseBanque.update(req.body);

        const remiseUpdated = await RemiseBanque.findByPk(id, {
            include: [
                { model: RemiseBanqueLigne, as: 'lignes', required: false }
            ]
        });

        res.json({
            success: true,
            message: 'Remise en banque mise à jour avec succès',
            data: { remise_banque: remiseUpdated }
        });
    } catch (error) {
        console.error('Erreur mise à jour remise banque:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour de la remise en banque',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Rejeter une ligne de remise
 */
const rejeterLigneRemise = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { ligne_id } = req.params;
        const { motif_rejet } = req.body;

        const ligne = await RemiseBanqueLigne.findByPk(ligne_id, { transaction });

        if (!ligne) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Ligne de remise non trouvée'
            });
        }

        await ligne.update({
            statut: 'rejete',
            date_rejet: new Date(),
            motif_rejet
        }, { transaction });

        await transaction.commit();

        res.json({
            success: true,
            message: 'Ligne de remise rejetée avec succès',
            data: { ligne }
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Erreur rejet ligne remise:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du rejet de la ligne de remise',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne du serveur'
        });
    }
};

/**
 * Fonction utilitaire pour mettre à jour le solde de trésorerie lors d'une remise banque
 * Une remise banque retire de l'argent de la caisse pour le déposer à la banque
 */
const updateSoldeTresorerieForRemise = async (tresorerieId, soldeType, methodePaiement, montant, stationId, userId, transaction) => {
    try {
        const montantNum = parseFloat(montant);
        if (isNaN(montantNum) || montantNum <= 0) {
            console.error(`❌ Montant invalide: ${montant} pour tresorerie_id=${tresorerieId}`);
            return;
        }

        console.log(`🔄 Mise à jour solde trésorerie pour remise banque - tresorerie_id=${tresorerieId}, soldeType=${soldeType}, methode=${methodePaiement}, montant=${montantNum}`);

        // Récupérer ou créer le solde de trésorerie avec verrouillage
        let solde = await SoldeTresorerie.findOne({
            where: {
                station_id: parseInt(stationId),
                type_solde: soldeType
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const soldeAvant = solde ? parseFloat(solde.montant_total) : 0;
        const montantEspeceAvant = solde && solde.montant_espece != null ? parseFloat(solde.montant_espece) : 0;
        const montantChequesAvant = solde && solde.montant_cheques != null ? parseFloat(solde.montant_cheques) : 0;
        const montantTraitesAvant = solde && solde.montant_traites != null ? parseFloat(solde.montant_traites) : 0;

        // Calculer les nouveaux montants (décrémenter car on retire de la caisse)
        let montantEspeceApres = montantEspeceAvant;
        let montantChequesApres = montantChequesAvant;
        let montantTraitesApres = montantTraitesAvant;
        let soldeApres = soldeAvant - montantNum;

        // Décrémenter selon la méthode de paiement
        if (methodePaiement === 'espece') {
            montantEspeceApres = montantEspeceAvant - montantNum;
        } else if (methodePaiement === 'cheque') {
            montantChequesApres = montantChequesAvant - montantNum;
        } else if (methodePaiement === 'traite') {
            montantTraitesApres = montantTraitesAvant - montantNum;
        }

        if (!solde) {
            // Créer un nouveau solde (cas rare où le solde n'existe pas encore)
            solde = await SoldeTresorerie.create({
                type_solde: soldeType,
                montant_total: -montantNum, // Négatif car on retire
                montant_espece: methodePaiement === 'espece' ? -montantNum : 0,
                montant_cheques: methodePaiement === 'cheque' ? -montantNum : 0,
                montant_traites: methodePaiement === 'traite' ? -montantNum : 0,
                montant_retenue: 0,
                station_id: parseInt(stationId),
                user_id: userId,
                date_derniere_maj: new Date(),
                dernier_mouvement_id: tresorerieId
            }, { transaction });
            console.log(`✅ Nouveau solde créé pour remise banque - station ${stationId}, type ${soldeType}`);
        } else {
            // Mettre à jour le solde existant
            await solde.update({
                montant_total: soldeApres,
                montant_espece: montantEspeceApres,
                montant_cheques: montantChequesApres,
                montant_traites: montantTraitesApres,
                date_derniere_maj: new Date(),
                dernier_mouvement_id: tresorerieId
            }, { transaction });
            console.log(`✅ Solde mis à jour pour remise banque - Avant: ${soldeAvant}, Après: ${soldeApres}`);
        }

        // Supprimer les historiques existants pour cette opération (protection contre les doublons)
        await HistoriqueSolde.destroy({
            where: {
                tresorerie_id: tresorerieId,
                type_solde: soldeType
            },
            transaction
        });

        // Créer l'entrée d'historique
        await HistoriqueSolde.create({
            tresorerie_id: tresorerieId,
            solde_tresorerie_id: solde.id,
            type_solde: soldeType,
            solde_avant: soldeAvant,
            solde_apres: soldeApres,
            montant_mouvement: montantNum,
            type_mouvement: 'debit' // Une remise banque est un débit de la caisse
        }, { transaction });

        console.log(`✅ Historique solde créé pour remise banque - tresorerie_id=${tresorerieId}`);

    } catch (error) {
        console.error(`❌ Erreur lors de la mise à jour du solde de trésorerie pour remise banque:`, error);
        throw error; // Propager l'erreur pour que la transaction soit annulée
    }
};

module.exports = {
    createRemiseBanque,
    getRemisesBanque,
    getRemisesBanqueByCompteBancaire,
    getRemiseBanqueById,
    updateRemiseBanque,
    rejeterLigneRemise
};

