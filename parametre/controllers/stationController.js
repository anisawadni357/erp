const { randomBytes } = require('crypto');
const bcrypt = require('bcrypt');
const { sendEmail } = require('../utils/email');
const { Station, AdresseStation, TelephoneStation, CoordonneesStation, sequelize } = require('../models');
exports.getStationById = async(req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID de la station est obligatoire'
            });
        }

        const station = await Station.findByPk(id, {
            include: [
                { model: AdresseStation, as: 'adresses' },
                { model: TelephoneStation, as: 'telephones' },
                { 
                    model: CoordonneesStation, 
                    as: 'coordonnees',
                    include: [
                { model: TelephoneStation, as: 'telephones' }
                    ]
                }
            ]
        });

        if (!station) {
            return res.json({
                success: false,
                message: 'Station introuvable'
            });
        }

        res.json({
            success: true,
            station
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la station :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

exports.getStations = async(req, res) => {
    const id_station = req.params.station_id;

    try {
        const station = await Station.findOne({
            where: { station_id: id_station },
            include: [
                { model: AdresseStation, as: 'adresses' },
                { model: TelephoneStation, as: 'telephones' },
                { 
                    model: CoordonneesStation, 
                    as: 'coordonnees',
                    include: [
                { model: TelephoneStation, as: 'telephones' }
                    ]
                }
            ]
        });

        if (!station) {
            return res.json({ success: false, message: 'Station introuvable.' });
        }

        return res.json({ success: true, station });

    } catch (error) {
        console.error('Erreur lors de la récupération de la station :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};


exports.createStation = async(req, res) => {
    let transaction;
    try {
        transaction = await sequelize.transaction();
        const {
            label,
            client_id,
            station_id,
            logo,
            nom_entreprise,
            matricule_fiscale,
            site_web,
            adresses,
            coordonnees
        } = req.body;

        // 🧪 Validation des champs principaux
        const isLabelValid = typeof label === 'string' && label.trim().length > 0;
        const isClientIdValid = Number.isInteger(client_id);
        const isStationIdValid = Number.isInteger(station_id);
        const isAdressesValid = Array.isArray(adresses) && adresses.length > 0;
        const isCoordonneesValid = Array.isArray(coordonnees) && coordonnees.length > 0;

        if (!isLabelValid || !isClientIdValid || !isStationIdValid || !isAdressesValid || !isCoordonneesValid) {
            await transaction.rollback();
            return res.json({ success: false, message: 'Données invalides ou manquantes. Label, client_id, station_id, adresses et coordonnees sont obligatoires.' });
        }

        // Préparer les données nettoyées
        const constLabel = label.trim();
        const constClientId = client_id;
        const constStationId = station_id;
        const constLogo = (logo && logo.trim()) ? logo.trim() : null;
        const constNomEntreprise = (nom_entreprise && nom_entreprise.trim()) ? nom_entreprise.trim() : null;
        const constMatriculeFiscale = (matricule_fiscale && matricule_fiscale.trim()) ? matricule_fiscale.trim() : null;
        const constSiteWeb = (site_web && site_web.trim()) ? site_web.trim() : null;

        // Créer la station (toujours créer une nouvelle, permettre n'importe quel station_id et user_id)
        console.log(`📝 Création de la station - label: ${constLabel}, client_id: ${constClientId}, station_id: ${constStationId}`);
        
        // Construire l'objet de données pour la création
        const stationData = {
                label: constLabel,
                client_id: constClientId,
                station_id: constStationId,
                logo: constLogo,
            matricule_fiscale: constMatriculeFiscale
        };
        
        // Ajouter nom_entreprise et site_web seulement s'ils sont définis dans le modèle
        // (pour éviter les erreurs si les colonnes n'existent pas encore)
        if (constNomEntreprise !== null && constNomEntreprise !== undefined) {
            stationData.nom_entreprise = constNomEntreprise;
        }
        if (constSiteWeb !== null && constSiteWeb !== undefined) {
            stationData.site_web = constSiteWeb;
        }
        
        const station = await Station.create(stationData, { transaction });

        const currentStationId = station.id;
        console.log(`✅ Station créée dans la transaction - ID: ${currentStationId}`);

        // ➕ Ajouter les adresses
        console.log(`📝 Ajout de ${adresses.length} adresse(s)`);
        for (const adr of adresses) {
            const constPays = adr.pays ? adr.pays.trim() : null;
            const constRegion = adr.region ? adr.region.trim() : null;
            const constCodePostal = adr.code_postal ? adr.code_postal.trim() : null;
            const constAdresse = adr.adresse ? adr.adresse.trim() : null;

            if (!constAdresse) {
                await transaction.rollback();
                return res.json({ success: false, message: 'Adresse obligatoire dans chaque adresse.' });
            }

            const adresseCreee = await AdresseStation.create({
                pays: constPays,
                region: constRegion,
                code_postal: constCodePostal,
                adresse: constAdresse,
                station_id: currentStationId,
            }, { transaction });
            console.log(`✅ Adresse créée - ID: ${adresseCreee.id}`);
        }

        // ➕ Ajouter les coordonnées avec leurs téléphones
        console.log(`📝 Ajout de ${coordonnees.length} coordonnée(s)`);
        for (const coord of coordonnees) {
            const constPrenom = coord.prenom ? coord.prenom.trim() : null;
            const constNom = coord.nom ? coord.nom.trim() : null;
            const constEmail = coord.email ? coord.email.trim() : null;
            const constTelephones = Array.isArray(coord.telephone) ? coord.telephone : [];

            // Créer les coordonnées
            const coordonneesStation = await CoordonneesStation.create({
                prenom: constPrenom,
                nom: constNom,
                email: constEmail,
                station_id: currentStationId,
            }, { transaction });
            console.log(`✅ Coordonnées créées - ID: ${coordonneesStation.id}`);

            // Ajouter les téléphones pour ces coordonnées
            console.log(`📝 Ajout de ${constTelephones.length} téléphone(s) pour les coordonnées ${coordonneesStation.id}`);
            for (const tel of constTelephones) {
            const constNumero = tel.numero ? tel.numero.trim() : null;
            const constType = tel.type ? tel.type.trim() : null;

            if (!constNumero) {
                    await transaction.rollback();
                return res.json({ success: false, message: 'Numéro obligatoire dans chaque téléphone.' });
            }

                const telephoneCree = await TelephoneStation.create({
                numero: constNumero,
                type: constType,
                    station_id: currentStationId, // Garder pour compatibilité
                    coordonnees_station_id: coordonneesStation.id, // Nouvelle référence
                }, { transaction });
                console.log(`✅ Téléphone créé - ID: ${telephoneCree.id}`);
            }
        }

        // Valider la transaction
        await transaction.commit();
        console.log(`✅ Station créée avec succès - ID: ${currentStationId}, station_id: ${constStationId}, client_id: ${constClientId}`);

        // Récupérer la station complète avec toutes les relations
        let stationreturn;
        try {
            stationreturn = await Station.findOne({
                where: { id: currentStationId },
                include: [
                    { model: AdresseStation, as: 'adresses' },
                    { model: TelephoneStation, as: 'telephones' },
                    { 
                        model: CoordonneesStation, 
                        as: 'coordonnees',
                        include: [
                            { model: TelephoneStation, as: 'telephones' }
                        ]
                    }
                ]
            });
        } catch (findError) {
            console.error('⚠️ Erreur lors de la récupération de la station après création:', findError);
            // Même si la récupération échoue, retourner la station créée
            stationreturn = station;
        }

        return res.json({ 
            success: true, 
            message: 'Station créée avec succès.', 
            station: stationreturn 
        });

    } catch (error) {
        // Rollback de la transaction en cas d'erreur
        if (transaction && !transaction.finished) {
            await transaction.rollback();
        }
        console.error('Erreur create station :', error);
        // Afficher plus de détails sur l'erreur de validation
        if (error.name === 'SequelizeValidationError') {
            const validationErrors = error.errors.map(err => ({
                field: err.path,
                message: err.message,
                value: err.value
            }));
            return res.json({ 
                success: false, 
                message: 'Erreur de validation', 
                errors: validationErrors,
                error: error.message 
            });
        }
        if (error.name === 'SequelizeDatabaseError') {
            return res.json({ 
                success: false, 
                message: 'Erreur de base de données', 
                error: error.message,
                sql: error.sql 
            });
        }
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};

exports.updateStation = async(req, res) => {
    let transaction;
    try {
        // 📥 Afficher la requête complète dans la console
        console.log('═══════════════════════════════════════════════════════════');
        console.log('📥 PUT /api/settings/station/:station_id');
        console.log('📍 Chemin:', req.path);
        console.log('🔍 Méthode:', req.method);
        console.log('📋 Paramètres URL:', JSON.stringify(req.params, null, 2));
        console.log('📦 Corps de la requête (req.body):', JSON.stringify(req.body, null, 2));
        console.log('📦 Type de req.body:', typeof req.body);
        console.log('📦 req.body est un tableau?', Array.isArray(req.body));
        console.log('═══════════════════════════════════════════════════════════');
        
        transaction = await sequelize.transaction();
        const { station_id } = req.params;
        const {
            id: body_id,  // ID primaire de la station
            label,
            client_id,
            station_id: body_station_id,
            logo,
            nom_entreprise,
            matricule_fiscale,
            site_web,
            adresses,
            coordonnees,
            telephones  // Ajouter telephones pour compatibilité avec l'ancien format
        } = req.body;

        // 🔄 Convertir l'ancien format (telephones) vers le nouveau format (coordonnees)
        let finalCoordonnees = coordonnees;
        if (!finalCoordonnees && Array.isArray(telephones) && telephones.length > 0) {
            console.log('🔄 Conversion de l\'ancien format (telephones) vers le nouveau format (coordonnees)');
            // Créer une coordonnée par défaut avec les téléphones
            finalCoordonnees = [{
                prenom: null,
                nom: null,
                email: null,
                telephone: telephones.map(tel => ({
                    numero: tel.numero || tel.numero,
                    type: tel.type || null
                }))
            }];
        }

        // 📝 Afficher les valeurs extraites
        console.log('🔍 Valeurs extraites:');
        console.log('  - station_id (param):', station_id);
        console.log('  - body_id (ID primaire):', body_id);
        console.log('  - label:', label);
        console.log('  - client_id:', client_id);
        console.log('  - body_station_id:', body_station_id);
        console.log('  - logo:', logo);
        console.log('  - nom_entreprise:', nom_entreprise);
        console.log('  - matricule_fiscale:', matricule_fiscale);
        console.log('  - site_web:', site_web);
        console.log('  - adresses:', JSON.stringify(adresses, null, 2));
        console.log('  - coordonnees (original):', JSON.stringify(coordonnees, null, 2));
        console.log('  - telephones (original):', JSON.stringify(telephones, null, 2));
        console.log('  - finalCoordonnees (après conversion):', JSON.stringify(finalCoordonnees, null, 2));
        console.log('═══════════════════════════════════════════════════════════');

        // Déterminer l'ID primaire à utiliser pour chercher la station
        // Priorité: 1) body_id (ID primaire dans le corps), 2) station_id du paramètre URL (traité comme ID primaire), 3) station_id du paramètre URL (traité comme station_id)
        let primaryKeyToSearch = null;
        if (body_id) {
            primaryKeyToSearch = body_id;
            console.log(`🔍 Recherche de la station par ID primaire (body_id): ${primaryKeyToSearch}`);
        } else if (station_id) {
            // Essayer d'abord comme ID primaire
            primaryKeyToSearch = parseInt(station_id);
            console.log(`🔍 Recherche de la station par ID primaire (param): ${primaryKeyToSearch}`);
        }

        if (!primaryKeyToSearch) {
            await transaction.rollback();
            return res.json({ success: false, message: 'ID de la station est obligatoire (id dans le corps ou station_id dans l\'URL).' });
        }

        // Vérifier que la station existe par ID primaire
        let existingStation = await Station.findByPk(primaryKeyToSearch, { transaction });
        
        // Si pas trouvé par ID primaire et qu'on a un station_id dans le paramètre, essayer par station_id
        if (!existingStation && station_id && !body_id) {
            console.log(`🔍 Station non trouvée par ID primaire, recherche par station_id: ${station_id}`);
            existingStation = await Station.findOne({
                where: { station_id: parseInt(station_id) },
                transaction
            });
        }
        
        if (!existingStation) {
            await transaction.rollback();
            return res.json({ success: false, message: 'Station introuvable.' });
        }
        
        console.log(`✅ Station trouvée - ID primaire: ${existingStation.id}, station_id: ${existingStation.station_id}`);

        // 🧪 Validation des champs principaux (rendre optionnels pour permettre les mises à jour partielles)
        const isLabelValid = !label || (typeof label === 'string' && label.trim().length > 0);
        const isClientIdValid = !client_id || Number.isInteger(client_id);
        const isStationIdValid = !body_station_id || Number.isInteger(body_station_id);
        const isAdressesValid = !adresses || (Array.isArray(adresses) && adresses.length > 0);
        // Rendre coordonnees optionnel si telephones est fourni
        const isCoordonneesValid = Array.isArray(finalCoordonnees) && finalCoordonnees.length > 0;

        // Pour une mise à jour, on accepte les mises à jour partielles
        // Seulement valider que les champs fournis sont valides
        if (label !== undefined && !isLabelValid) {
            await transaction.rollback();
            return res.json({ success: false, message: 'Label invalide.' });
        }
        if (client_id !== undefined && !isClientIdValid) {
            await transaction.rollback();
            return res.json({ success: false, message: 'client_id invalide.' });
        }
        if (body_station_id !== undefined && !isStationIdValid) {
            await transaction.rollback();
            return res.json({ success: false, message: 'station_id invalide.' });
        }
        if (adresses !== undefined && !isAdressesValid) {
            await transaction.rollback();
            return res.json({ success: false, message: 'Adresses invalides.' });
        }

        // Avertir si ni coordonnees ni telephones ne sont fournis
        if (!isCoordonneesValid && (!Array.isArray(telephones) || telephones.length === 0)) {
            console.log('⚠️ Aucune coordonnée ni téléphone fourni, mais on continue quand même');
        }

        // Préparer les données nettoyées (seulement les champs fournis)
        const stationData = {};
        
        if (label !== undefined && label !== null) {
            stationData.label = label.trim();
        }
        if (client_id !== undefined && client_id !== null) {
            stationData.client_id = client_id;
        }
        if (body_station_id !== undefined && body_station_id !== null) {
            stationData.station_id = body_station_id;
        }
        if (logo !== undefined && logo !== null && logo.trim()) {
            stationData.logo = logo.trim();
        }
        if (matricule_fiscale !== undefined && matricule_fiscale !== null && matricule_fiscale.trim()) {
            stationData.matricule_fiscale = matricule_fiscale.trim();
        }
        if (nom_entreprise !== undefined && nom_entreprise !== null && nom_entreprise.trim()) {
            stationData.nom_entreprise = nom_entreprise.trim();
        }
        if (site_web !== undefined && site_web !== null && site_web.trim()) {
            stationData.site_web = site_web.trim();
        }

        // Mettre à jour la station seulement si des données sont fournies
        if (Object.keys(stationData).length > 0) {
            console.log(`📝 Mise à jour de la station - ID primaire: ${existingStation.id}, données:`, stationData);
            await existingStation.update(stationData, { transaction });
            console.log(`✅ Station mise à jour - ID primaire: ${existingStation.id}`);
        } else {
            console.log(`ℹ️ Aucune donnée de station à mettre à jour, on continue avec les données associées`);
        }

        const currentStationId = existingStation.id;

        // ❌ Supprimer les anciennes adresses, coordonnées et téléphones (seulement si de nouvelles données sont fournies)
        if (Array.isArray(adresses) && adresses.length > 0) {
            console.log(`🗑️ Suppression des anciennes adresses`);
            await AdresseStation.destroy({ where: { station_id: currentStationId }, transaction });
        }
        
        if (isCoordonneesValid || (Array.isArray(telephones) && telephones.length > 0)) {
            console.log(`🗑️ Suppression des anciennes coordonnées et téléphones`);
            await CoordonneesStation.destroy({ where: { station_id: currentStationId }, transaction });
            // Supprimer les téléphones liés à cette station (ceux qui n'ont pas de coordonnees_station_id)
            await TelephoneStation.destroy({ 
                where: { 
                    station_id: currentStationId,
                    coordonnees_station_id: null
                }, 
                transaction 
            });
        }

        // ➕ Ajouter les nouvelles adresses (si fournies)
        if (Array.isArray(adresses) && adresses.length > 0) {
            console.log(`📝 Ajout de ${adresses.length} adresse(s)`);
            for (const adr of adresses) {
                const constPays = adr.pays ? adr.pays.trim() : null;
                const constRegion = adr.region ? adr.region.trim() : null;
                const constCodePostal = adr.code_postal ? adr.code_postal.trim() : null;
                const constAdresse = adr.adresse ? adr.adresse.trim() : null;

                if (!constAdresse) {
                    await transaction.rollback();
                    return res.json({ success: false, message: 'Adresse obligatoire dans chaque adresse.' });
                }

                const adresseCreee = await AdresseStation.create({
                    pays: constPays,
                    region: constRegion,
                    code_postal: constCodePostal,
                    adresse: constAdresse,
                    station_id: currentStationId,
                }, { transaction });
                console.log(`✅ Adresse créée - ID: ${adresseCreee.id}`);
            }
        } else {
            console.log(`ℹ️ Aucune adresse fournie, on continue`);
        }

        // ➕ Ajouter les nouvelles coordonnées avec leurs téléphones (seulement si finalCoordonnees existe)
        if (isCoordonneesValid) {
            console.log(`📝 Ajout de ${finalCoordonnees.length} coordonnée(s)`);
            for (const coord of finalCoordonnees) {
                const constPrenom = coord.prenom ? coord.prenom.trim() : null;
                const constNom = coord.nom ? coord.nom.trim() : null;
                const constEmail = coord.email ? coord.email.trim() : null;
                // Gérer les téléphones : soit dans coord.telephones (nouveau format), soit dans coord.telephone (ancien format)
                const constTelephones = Array.isArray(coord.telephones) ? coord.telephones : 
                                      (Array.isArray(coord.telephone) ? coord.telephone : []);

                // Créer les coordonnées
                const coordonneesStation = await CoordonneesStation.create({
                    prenom: constPrenom,
                    nom: constNom,
                    email: constEmail,
                    station_id: currentStationId,
                }, { transaction });
                console.log(`✅ Coordonnées créées - ID: ${coordonneesStation.id}`);

                // Ajouter les téléphones pour ces coordonnées
                console.log(`📝 Ajout de ${constTelephones.length} téléphone(s) pour les coordonnées ${coordonneesStation.id}`);
                for (const tel of constTelephones) {
                    const constNumero = tel.numero ? tel.numero.trim() : null;
                    const constType = tel.type ? tel.type.trim() : null;

                    if (!constNumero) {
                        await transaction.rollback();
                        return res.json({ success: false, message: 'Numéro obligatoire dans chaque téléphone.' });
                    }

                    const telephoneCree = await TelephoneStation.create({
                        numero: constNumero,
                        type: constType,
                        station_id: currentStationId, // Garder pour compatibilité
                        coordonnees_station_id: coordonneesStation.id, // Nouvelle référence
                    }, { transaction });
                    console.log(`✅ Téléphone créé - ID: ${telephoneCree.id}`);
                }
            }
        } else {
            console.log('⚠️ Aucune coordonnée à ajouter');
        }

        // Valider la transaction
        await transaction.commit();
        console.log(`✅ Station mise à jour avec succès - ID: ${currentStationId}`);

        // Récupérer la station complète avec toutes les relations
        let stationreturn;
        try {
            stationreturn = await Station.findOne({
                where: { id: currentStationId },
                include: [
                    { model: AdresseStation, as: 'adresses' },
                    { model: TelephoneStation, as: 'telephones' },
                    { 
                        model: CoordonneesStation, 
                        as: 'coordonnees',
                        include: [
                            { model: TelephoneStation, as: 'telephones' }
                        ]
                    }
                ]
            });
        } catch (findError) {
            console.error('⚠️ Erreur lors de la récupération de la station après mise à jour:', findError);
            // Même si la récupération échoue, retourner la station mise à jour
            stationreturn = existingStation;
        }

        return res.json({ 
            success: true, 
            message: 'Station mise à jour avec succès.', 
            station: stationreturn 
        });

    } catch (error) {
        // Rollback de la transaction en cas d'erreur
        if (transaction && !transaction.finished) {
            await transaction.rollback();
        }
        console.error('Erreur update station :', error);
        // Afficher plus de détails sur l'erreur de validation
        if (error.name === 'SequelizeValidationError') {
            const validationErrors = error.errors.map(err => ({
                field: err.path,
                message: err.message,
                value: err.value
            }));
            return res.json({ 
                success: false, 
                message: 'Erreur de validation', 
                errors: validationErrors,
                error: error.message 
            });
        }
        if (error.name === 'SequelizeDatabaseError') {
            return res.json({ 
                success: false, 
                message: 'Erreur de base de données', 
                error: error.message,
                sql: error.sql 
            });
        }
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};