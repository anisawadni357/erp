const { Client, TelephoneClient, AddressClient, InformationSuplimentaire, EmailClient, SoldeAvanceClient, sequelize } = require('../models');
const { updateSoldeClientForClient: recalculateSoldeClientInDb } = require('../../shared/soldeClientService');
const information_suplimentaires = require('../models/information_suplimentaires');
const { sendClientNotification } = require('../utils/email');

const CLIENT_TYPES = ['Individuel', 'Professionnel', 'Négoce'];

/**
 * Vérifie si une colonne existe dans une table (via information_schema).
 * @param {string} schema - Nom de la base
 * @param {string} table - Nom de la table
 * @param {string} column - Nom de la colonne
 * @returns {Promise<boolean>}
 */
async function hasColumnInTable(schema, table, column) {
    const [rows] = await sequelize.query(
        `SELECT 1 FROM information_schema.COLUMNS 
         WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table AND COLUMN_NAME = :column LIMIT 1`,
        { replacements: { schema, table, column }, type: sequelize.QueryTypes.SELECT }
    );
    return Array.isArray(rows) && rows.length > 0;
}

/**
 * Fonction helper pour enrichir un client avec son solde_avance depuis erp_tresorerie
 * @param {Object|Array} clients - Client(s) à enrichir
 * @param {Number} station_id - ID de la station pour récupérer le solde
 * @returns {Promise<Object|Array>} Client(s) enrichi(s) avec solde_avance
 */
async function enrichClientsWithSoldeAvance(clients, station_id) {
    try {
        // Si c'est un tableau de clients
        if (Array.isArray(clients)) {
            const clientIds = clients.map(c => {
                const clientData = c.toJSON ? c.toJSON() : c;
                return clientData.id;
            }).filter(id => id != null);

            if (clientIds.length === 0) {
                return clients;
            }

            // Somme des avances par client pour cette station (plusieurs lignes = traçabilité)
            const [soldes] = await sequelize.query(`
                SELECT client_id, SUM(solde_avance) AS solde_avance
                FROM solde_avance_client
                WHERE client_id IN (:clientIds) AND station_id = :station_id
                GROUP BY client_id
            `, {
                replacements: { clientIds, station_id: parseInt(station_id) },
                type: sequelize.QueryTypes.SELECT
            });

            const soldeMap = {};
            (soldes || []).forEach(solde => {
                soldeMap[solde.client_id] = {
                    solde_avance: parseFloat(solde.solde_avance) || 0,
                    note_avance: null,
                    date_derniere_maj_avance: null
                };
            });

            // Enrichir chaque client
            return clients.map(client => {
                const clientData = client.toJSON ? client.toJSON() : client;
                const soldeInfo = soldeMap[clientData.id] || {
                    solde_avance: 0,
                    note_avance: null,
                    date_derniere_maj_avance: null
                };
                
                return {
                    ...clientData,
                    solde_avance: soldeInfo.solde_avance,
                    note_avance: soldeInfo.note_avance,
                    date_derniere_maj_avance: soldeInfo.date_derniere_maj_avance
                };
            });
        } else {
            // Si c'est un seul client
            const clientData = clients.toJSON ? clients.toJSON() : clients;
            const clientId = clientData.id;

            if (!clientId) {
                return clientData;
            }

            // Somme des avances pour ce client et cette station (plusieurs lignes = traçabilité)
            const [soldes] = await sequelize.query(`
                SELECT SUM(solde_avance) AS solde_avance
                FROM solde_avance_client
                WHERE client_id = :client_id AND station_id = :station_id
            `, {
                replacements: { 
                    client_id: parseInt(clientId), 
                    station_id: parseInt(station_id) 
                },
                type: sequelize.QueryTypes.SELECT
            });

            const soldeInfo = soldes && soldes.length > 0 && soldes[0].solde_avance != null ? {
                solde_avance: parseFloat(soldes[0].solde_avance) || 0,
                note_avance: null,
                date_derniere_maj_avance: null
            } : {
                solde_avance: 0,
                note_avance: null,
                date_derniere_maj_avance: null
            };

            return {
                ...clientData,
                solde_avance: soldeInfo.solde_avance,
                note_avance: soldeInfo.note_avance,
                date_derniere_maj_avance: soldeInfo.date_derniere_maj_avance
            };
        }
    } catch (error) {
        console.warn('⚠️ Erreur lors de l\'enrichissement avec solde_avance:', error.message);
        // En cas d'erreur, retourner les clients sans modification
        return Array.isArray(clients) ? clients.map(c => c.toJSON ? c.toJSON() : c) : (clients.toJSON ? clients.toJSON() : clients);
    }
}

function isEnum(value, allowed) {
    return allowed.includes(value);
}

function toNull(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

function validateClientPayloadBase(payload, { requireStationUser = true } = {}) {
    const errors = [];
    const { type, civilite, nom_prenom, identifiant_unique, nom_entreprise, numero_identification_fiscale, site_web } = payload;
    if (!isEnum(type, CLIENT_TYPES)) errors.push('type invalide');
    if (!isEnum(civilite, ['Homme', 'Femme'])) errors.push('civilite invalide');
    if (!nom_prenom || typeof nom_prenom !== 'string' || nom_prenom.length < 1 || nom_prenom.length > 255) errors.push('nom_prenom invalide');
    if (identifiant_unique != null && (typeof identifiant_unique !== 'string' || identifiant_unique.length > 300)) errors.push('identifiant_unique invalide');
    if (nom_entreprise != null && (typeof nom_entreprise !== 'string' || nom_entreprise.length > 255)) errors.push('nom_entreprise invalide');
    if (numero_identification_fiscale != null && (typeof numero_identification_fiscale !== 'string' || numero_identification_fiscale.length > 50)) errors.push('numero_identification_fiscale invalide');
    if (site_web != null && (typeof site_web !== 'string' || site_web.length > 255)) errors.push('site_web invalide');
    if (requireStationUser) {
        if (payload.station_id == null) errors.push('station_id requis');
        if (payload.user_id == null) errors.push('user_id requis');
    }
    return errors;
}

function validateTelephones(telephones) {
    const errors = [];
    for (const t of telephones) {
        if (!isEnum(t.type, ['fixe', 'mobile', 'whatsapp'])) errors.push('telephone.type invalide');
        if (!t.num_tel || typeof t.num_tel !== 'string' || t.num_tel.length < 1 || t.num_tel.length > 30) errors.push('telephone.num_tel invalide');
        if (t.code_pays != null && (typeof t.code_pays !== 'string' || t.code_pays.length > 10)) errors.push('telephone.code_pays invalide');
    }
    return errors;
}

function validateAdresses(adresses) {
    const errors = [];
    for (const a of adresses) {
        if (!isEnum(a.type, ['adresse_fac', 'adresse_li'])) errors.push('adresse.type invalide');
        if (a.pays != null && (typeof a.pays !== 'string' || a.pays.length > 100)) errors.push('adresse.pays invalide');
        if (a.region != null && (typeof a.region !== 'string' || a.region.length > 100)) errors.push('adresse.region invalide');
        if (a.code_postal != null && (typeof a.code_postal !== 'string' || a.code_postal.length > 20)) errors.push('adresse.code_postal invalide');
        if (a.adresse == null || typeof a.adresse !== 'string') errors.push('adresse.adresse invalide');
    }
    return errors;
}

function validateInformation(info) {
    const errors = [];
    if (!info) return errors;
    // Accepter un tableau (prendre le premier élément)
    const obj = Array.isArray(info) ? info[0] : info;
    if (!obj || typeof obj !== 'object') return errors;
    // Chaque attribut est indépendant : valider uniquement si une valeur non vide est fournie
    if (obj.encours_atorise != null && String(obj.encours_atorise).trim() !== '') {
        const s = String(obj.encours_atorise);
        if (s.length > 255) errors.push('information.encours_atorise invalide (max 255 caractères)');
    }
    if (obj.prix_id != null && String(obj.prix_id).trim() !== '' && isNaN(Number(obj.prix_id))) errors.push('information.prix_id invalide');
    if (obj.type_date != null && String(obj.type_date).trim() !== '' && !isEnum(obj.type_date, ['jours', 'mois', 'annee'])) errors.push('information.type_date invalide (jours, mois, annee)');
    if (obj.nb_date != null && String(obj.nb_date).trim() !== '' && isNaN(Number(obj.nb_date))) errors.push('information.nb_date invalide');
    return errors;
}

function validateEmails(emails) {
    const errors = [];
    if (!Array.isArray(emails)) return errors;
    
    for (let i = 0; i < emails.length; i++) {
        const email = emails[i];
        if (!email || typeof email !== 'string' || email.trim() === '') {
            errors.push(`email[${i}] ne peut pas être vide`);
            continue;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            errors.push(`email[${i}] format invalide`);
        }
        
        if (email.length > 255) {
            errors.push(`email[${i}] trop long (max 255 caractères)`);
        }
    }
    
    return errors;
}

// POST /api/clients
async function create(req, res) {
    try {
        const {
            type,
            civilite,
            nom_prenom,
            station_id,
            user_id,
            identifiant_unique,
            nom_entreprise,
            numero_identification_fiscale,
            site_web,
            emails,
            telephones,
            adresses,
            information,
            informations
        } = req.body;

        let informationPayload = information || informations;
        if (Array.isArray(informationPayload) && informationPayload.length > 0) informationPayload = informationPayload[0];
        if (informationPayload && typeof informationPayload !== 'object') informationPayload = null;

        const baseErrors = validateClientPayloadBase({ type, civilite, nom_prenom, station_id, user_id, identifiant_unique, nom_entreprise, numero_identification_fiscale, site_web });
        if (Array.isArray(telephones)) baseErrors.push(...validateTelephones(telephones));
        if (Array.isArray(adresses)) baseErrors.push(...validateAdresses(adresses));
        if (informationPayload) baseErrors.push(...validateInformation(informationPayload));
        if (Array.isArray(emails)) baseErrors.push(...validateEmails(emails));
        if (baseErrors.length) return res.status(400).json({ message: 'Validation échouée', errors: baseErrors });

        const createdClient = await Client.create({
            type,
            civilite,
            nom_prenom,
            station_id,
            user_id,
            identifiant_unique: toNull(identifiant_unique),
            nom_entreprise: toNull(nom_entreprise),
            numero_identification_fiscale: toNull(numero_identification_fiscale),
            site_web: toNull(site_web)
        });

        const createdRelations = {};

        if (Array.isArray(telephones) && telephones.length > 0) {
            const telPayload = telephones.map(t => ({
                station_id,
                user_id,
                client_id: createdClient.id,
                type: t.type,
                num_tel: t.num_tel,
                code_pays: toNull(t.code_pays)
            }));
            createdRelations.telephones = await TelephoneClient.bulkCreate(telPayload);
        }

        if (Array.isArray(adresses) && adresses.length > 0) {
            const addrPayload = adresses.map(a => ({
                station_id,
                user_id,
                client_id: createdClient.id,
                type: a.type,
                pays: toNull(a.pays),
                region: toNull(a.region),
                code_postal: toNull(a.code_postal),
                adresse: a.adresse
            }));
            createdRelations.adresses = await AddressClient.bulkCreate(addrPayload);
        }

        const hasVal = (v) => v != null && String(v).trim() !== '';
        const hasInfo = informationPayload && typeof informationPayload === 'object' &&
            (hasVal(informationPayload.encours_atorise) || hasVal(informationPayload.prix_id) ||
             hasVal(informationPayload.type_date) || hasVal(informationPayload.nb_date));
        if (hasInfo) {
            createdRelations.information = await InformationSuplimentaire.create({
                encours_atorise: hasVal(informationPayload.encours_atorise) ? String(informationPayload.encours_atorise).trim() : null,
                prix_id: hasVal(informationPayload.prix_id) ? Number(informationPayload.prix_id) : null,
                type_date: hasVal(informationPayload.type_date) ? informationPayload.type_date : null,
                nb_date: hasVal(informationPayload.nb_date) ? Number(informationPayload.nb_date) : null,
                client_id: createdClient.id,
                station_id,
                user_id
            });
        }

        if (Array.isArray(emails) && emails.length > 0) {
            const emailPayload = emails.map(email => ({
                station_id,
                user_id,
                client_id: createdClient.id,
                email: email.trim()
            }));
            createdRelations.emails = await EmailClient.bulkCreate(emailPayload);
        }

        return res.status(201).json({
            message: 'Client créé avec succès',
            client: createdClient,
            ...createdRelations
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/clients (active only)
async function listActive(req, res) {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        const { rows, count } = await Client.findAndCountAll({
            where: { is_archive: false },
            include: [
                { model: TelephoneClient, as: 'telephones', attributes: ['id', 'type', 'num_tel', 'code_pays'] },
                { model: EmailClient, as: 'emails', attributes: ['id', 'email'] }
            ],
            order: [
                ['created_at', 'DESC']
            ],
            limit,
            offset
        });

        const totalPages = Math.ceil(count / limit) || 1;
        
        // Enrichir les clients avec solde_avance depuis erp_tresorerie
        // Note: Pour listActive, on utilise le station_id du premier client ou une valeur par défaut
        const stationId = rows.length > 0 ? (rows[0].station_id || req.query.station_id) : req.query.station_id;
        const enrichedClients = stationId 
            ? await enrichClientsWithSoldeAvance(rows, stationId)
            : rows.map(c => c.toJSON ? c.toJSON() : c);
        
        return res.status(200).json({
            data: enrichedClients,
            meta: { page, limit, total: count, pages: totalPages, nb_total_pages: totalPages }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/clients/station/:station_id/archive?page=1&limit=10 (archived only)
async function getArchivedByStation(req, res) {
    try {
        const { station_id } = req.params;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        if (!station_id) {
            return res.status(400).json({ message: 'station_id manquant.' });
        }

        const { rows, count } = await Client.findAndCountAll({
            where: { station_id: Number(station_id), is_archive: true },
            include: [
                { model: TelephoneClient, as: 'telephones', attributes: ['id', 'type', 'num_tel', 'code_pays'], required: false },
                { model: EmailClient, as: 'emails', attributes: ['id', 'email'], required: false }
            ],
            distinct: true,
            order: [
                ['created_at', 'DESC']
            ],
            limit,
            offset
        });

        const total = Number(count);
        const totalPages = total > 0 ? Math.ceil(total / limit) : 0;
        
        // Enrichir les clients avec solde_avance depuis erp_tresorerie
        const enrichedClients = await enrichClientsWithSoldeAvance(rows, station_id);
        
        return res.status(200).json({
            data: enrichedClients,
            meta: { 
                page, 
                limit, 
                total: total, 
                pages: totalPages, 
                nb_total_pages: totalPages 
            }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/clients/station/:station_id?page=1&limit=10
async function getByStation(req, res) {
    try {
        const { station_id } = req.params;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        if (!station_id) {
            return res.status(400).json({ message: 'station_id manquant.' });
        }

        const { rows, count } = await Client.findAndCountAll({
            where: { station_id: Number(station_id), is_archive: false },
            include: [
                { model: TelephoneClient, as: 'telephones', attributes: ['id', 'type', 'num_tel', 'code_pays'], required: false },
                { model: EmailClient, as: 'emails', attributes: ['id', 'email'], required: false }
            ],
            distinct: true,
            order: [
                ['created_at', 'DESC']
            ],
            limit,
            offset
        });

        const total = Number(count);
        const totalPages = total > 0 ? Math.ceil(total / limit) : 0;
        
        // Enrichir les clients avec solde_avance depuis erp_tresorerie
        const enrichedClients = await enrichClientsWithSoldeAvance(rows, station_id);
        
        return res.status(200).json({
            data: enrichedClients,
            meta: { 
                page, 
                limit, 
                total: total, 
                pages: totalPages, 
                nb_total_pages: totalPages 
            }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/clients/:id
async function getById(req, res) {
    try {
        const { id } = req.params;
        const client = await Client.findByPk(Number(id), {
            include: [
                { model: TelephoneClient, as: 'telephones' },
                { model: AddressClient, as: 'adresses' },
                { model: InformationSuplimentaire, as: 'informations' },
                { model: EmailClient, as: 'emails' }
            ]
        });
        if (!client) {
            return res.status(404).json({ message: 'Client introuvable' });
        }
        
        // Enrichir le client avec solde_avance depuis erp_tresorerie
        // Utiliser le station_id du client ou celui fourni en paramètre de requête
        const stationId = client.station_id || req.query.station_id;
        const enrichedClient = stationId 
            ? await enrichClientsWithSoldeAvance(client, stationId)
            : (client.toJSON ? client.toJSON() : client);
        
        return res.status(200).json(enrichedClient);
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PATCH /api/clients/:id/archive
async function updateArchive(req, res) {
    try {
        const { id } = req.params;
        const { is_archive } = req.body;
        if (typeof is_archive !== 'boolean') return res.status(400).json({ message: 'is_archive doit être un booléen' });

        const client = await Client.findByPk(Number(id));
        if (!client) return res.status(404).json({ message: 'Client introuvable' });

        await Client.update({ is_archive }, { where: { id: client.id } });
        const updated = await Client.findByPk(Number(id), {
            include: [
                { model: TelephoneClient, as: 'telephones' },
                { model: AddressClient, as: 'adresses' },
                { model: EmailClient, as: 'emails' }
            ]
        });
        return res.status(200).json({ message: 'Statut archive mis à jour', client: updated });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PUT /api/clients/:id
async function update(req, res) {
    try {
        const { id } = req.params;
        const { type, civilite, nom_prenom, emails, identifiant_unique, nom_entreprise, numero_identification_fiscale, site_web, telephones, adresses } = req.body;

        const baseErrors = validateClientPayloadBase({ type, civilite, nom_prenom, identifiant_unique, nom_entreprise, numero_identification_fiscale, site_web }, { requireStationUser: false });
        if (Array.isArray(telephones)) baseErrors.push(...validateTelephones(telephones));
        if (Array.isArray(adresses)) baseErrors.push(...validateAdresses(adresses));
        if (Array.isArray(emails)) baseErrors.push(...validateEmails(emails));
        if (baseErrors.length) return res.status(400).json({ message: 'Validation échouée', errors: baseErrors });

        const client = await Client.findByPk(Number(id));
        if (!client) return res.status(404).json({ message: 'Client introuvable' });

        await sequelize.transaction(async(t) => {
            const payload = { 
                type, 
                civilite, 
                nom_prenom, 
                identifiant_unique: toNull(identifiant_unique),
                nom_entreprise: toNull(nom_entreprise),
                numero_identification_fiscale: toNull(numero_identification_fiscale),
                site_web: toNull(site_web)
            };
            delete payload.user_id;
            delete payload.station_id;
            await Client.update(payload, { where: { id: client.id }, transaction: t });

            if (Array.isArray(telephones)) {
                await TelephoneClient.destroy({ where: { client_id: client.id }, transaction: t });
                if (telephones.length > 0) {
                    const telPayload = telephones.map(tel => ({
                        station_id: client.station_id,
                        user_id: client.user_id,
                        client_id: client.id,
                        type: tel.type,
                        num_tel: tel.num_tel,
                        code_pays: toNull(tel.code_pays)
                    }));
                    await TelephoneClient.bulkCreate(telPayload, { transaction: t });
                }
            }

            if (Array.isArray(adresses)) {
                await AddressClient.destroy({ where: { client_id: client.id }, transaction: t });
                if (adresses.length > 0) {
                    const addrPayload = adresses.map(a => ({
                        station_id: client.station_id,
                        user_id: client.user_id,
                        client_id: client.id,
                        type: a.type,
                        pays: toNull(a.pays),
                        region: toNull(a.region),
                        code_postal: toNull(a.code_postal),
                        adresse: a.adresse
                    }));
                    await AddressClient.bulkCreate(addrPayload, { transaction: t });
                }
            }

            if (Array.isArray(emails)) {
                await EmailClient.destroy({ where: { client_id: client.id }, transaction: t });
                if (emails.length > 0) {
                    const emailPayload = emails.map(email => ({
                        station_id: client.station_id,
                        user_id: client.user_id,
                        client_id: client.id,
                        email: email.trim()
                    }));
                    await EmailClient.bulkCreate(emailPayload, { transaction: t });
                }
            }
        });

        const updated = await Client.findByPk(Number(id), {
            include: [
                { model: TelephoneClient, as: 'telephones' },
                { model: AddressClient, as: 'adresses' },
                { model: EmailClient, as: 'emails' }
            ]
        });
        return res.status(200).json({ message: 'Client mis à jour', client: updated });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

/**
 * @route POST /api/clients/:id/send-email
 * @desc Envoyer les informations d'un client par email
 * @access Public
 * 
 * Body parameters:
 * - to: Email(s) du destinataire (obligatoire)
 * - cc: Email(s) en copie (optionnel)
 * - bcc: Email(s) en copie cachée (optionnel)
 * - subject: Sujet de l'email (optionnel)
 * - message: Message personnalisé (optionnel)
 * - user_id: ID de l'utilisateur expéditeur (obligatoire)
 */
const sendClientByEmail = async (req, res) => {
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
                message: 'L\'ID du client est obligatoire'
            });
        }

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: 'Le champ "user_id" est obligatoire pour déterminer l\'adresse email de l\'expéditeur'
            });
        }

        // Récupérer l'email de l'utilisateur depuis erp_user.users
        let senderEmail = null;
        
        if (user_id) {
            try {
                let usersDb = 'erp_user';
                let userResults = null;

                console.log(`🔍 Recherche de l'email de l'utilisateur ${user_id} dans la base ${usersDb}`);

                try {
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
                        } else {
                            throw new Error(`Base de données users introuvable`);
                        }
                    } catch (infoSchemaError) {
                        console.error(`❌ Erreur lors de la recherche dans information_schema:`, infoSchemaError.message);
                        throw dbError;
                    }
                }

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
                    
                    if (userName) {
                        senderEmail = `"${userName}" <${senderEmail}>`;
                    }
                    
                    console.log(`✅ Email de l'expéditeur récupéré depuis ${usersDb}: ${senderEmail}`);
                } else {
                    return res.status(404).json({
                        success: false,
                        message: `Utilisateur avec l'ID ${user_id} introuvable dans la base de données erp_user.users`
                    });
                }
            } catch (userError) {
                console.error('❌ Erreur lors de la récupération de l\'utilisateur:', userError);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération de l\'email de l\'utilisateur',
                    error: userError.message
                });
            }
        }

        if (!senderEmail && user_id) {
            return res.status(404).json({
                success: false,
                message: `Impossible de récupérer l'email de l'utilisateur avec l'ID ${user_id}`
            });
        }
        
        if (!senderEmail && !user_id) {
            if (from) {
                senderEmail = from;
            } else {
                senderEmail = process.env.SMTP_FROM || process.env.EMAIL_USER || process.env.SMTP_USER;
            }
        }
        
        console.log(`📧 Email de l'expéditeur final utilisé: ${senderEmail}`);

        // Récupérer le client avec toutes ses relations
        const client = await Client.findByPk(id, {
            include: [
                { model: TelephoneClient, as: 'telephones' },
                { model: AddressClient, as: 'adresses' },
                { model: EmailClient, as: 'emails' }
            ]
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: `Client avec l'ID ${id} introuvable`
            });
        }

        // Convertir le client en objet simple
        const clientData = client.toJSON ? client.toJSON() : client;

        // Vérifier que senderEmail est défini avant l'envoi
        if (!senderEmail) {
            return res.status(400).json({
                success: false,
                message: 'L\'adresse email de l\'expéditeur n\'a pas pu être déterminée. Veuillez fournir un user_id valide.'
            });
        }

        console.log(`📧 Envoi de l'email avec senderEmail: ${senderEmail}`);

        // Envoyer l'email
        const emailResult = await sendClientNotification(clientData, to, {
            cc,
            bcc,
            subject,
            message,
            from: senderEmail
        });

        console.log(`✅ Email envoyé pour le client ${id} à ${to}`);

        // Extraire l'email pur de senderEmail pour la réponse
        const extractEmail = (emailString) => {
            if (!emailString) return null;
            const emailMatch = emailString.match(/<([^>]+)>/) || emailString.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
            return emailMatch ? emailMatch[1] : emailString.trim();
        };
        
        const userEmail = extractEmail(senderEmail);
        const authEmail = process.env.SMTP_USER || process.env.EMAIL_USER;
        const isDifferentFromAuth = userEmail && userEmail !== authEmail;
        const actualSender = userEmail;

        return res.status(200).json({
            success: true,
            message: 'Email envoyé avec succès',
            data: {
                client_id: id,
                client_name: clientData.nom_prenom || clientData.nom_entreprise,
                recipient: to,
                messageId: emailResult.messageId,
                accepted: emailResult.accepted,
                rejected: emailResult.rejected,
                sender_info: {
                    intended_sender: userEmail,
                    actual_sender: actualSender,
                    reply_to: userEmail,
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
 * Recalcule et persiste solde_client (délègue à shared/soldeClientService).
 * @param {number} clientId
 * @param {object} [transaction]
 * @returns {Promise<number>}
 */
async function updateSoldeClientForClient(clientId, transaction = null) {
    return recalculateSoldeClientInDb(sequelize, clientId, transaction);
}

/**
 * API POST pour créer ou mettre à jour un enregistrement solde_avance_client
 * POST /api/clients/solde-avance-client
 * Body: { client_id, station_id, solde_avance, note_avance? }
 * La table solde_avance_client est dans erp_client (module client).
 */
const createSoldeAvanceClient = async (req, res) => {
    try {
        const { client_id, station_id, solde_avance, note_avance } = req.body;

        if (client_id === undefined || client_id === null) {
            return res.status(400).json({
                success: false,
                message: 'client_id est requis'
            });
        }
        if (station_id === undefined || station_id === null) {
            return res.status(400).json({
                success: false,
                message: 'station_id est requis'
            });
        }
        if (solde_avance === undefined || solde_avance === null) {
            return res.status(400).json({
                success: false,
                message: 'solde_avance est requis'
            });
        }

        const cid = parseInt(client_id, 10);
        const sid = parseInt(station_id, 10);
        const solde = parseFloat(solde_avance);
        if (isNaN(cid) || isNaN(sid)) {
            return res.status(400).json({
                success: false,
                message: 'client_id et station_id doivent être des entiers valides'
            });
        }
        if (isNaN(solde)) {
            return res.status(400).json({
                success: false,
                message: 'solde_avance doit être un nombre valide'
            });
        }

        const note = note_avance != null ? String(note_avance) : null;

        // Traçabilité : chaque POST ajoute une nouvelle ligne (historique des avances)
        const record = await SoldeAvanceClient.create({
            client_id: cid,
            station_id: sid,
            solde_avance: solde,
            note_avance: note
        });

        const data = record.toJSON();

        // Recalculer solde_avance dans clients = somme des solde_avance pour ce client_id (toutes stations)
        const client = await Client.findByPk(cid);
        if (client) {
            const [result] = await sequelize.query(
                `SELECT COALESCE(SUM(solde_avance), 0) AS total FROM solde_avance_client WHERE client_id = :client_id`,
                { replacements: { client_id: cid }, type: sequelize.QueryTypes.SELECT }
            );
            const somme = result && result.total != null ? parseFloat(result.total) : 0;
            await client.update({ solde_avance: somme });
            data.solde_avance_client_total = somme;
        }

        return res.status(201).json({
            success: true,
            message: 'Solde avance client enregistré avec succès',
            data
        });
    } catch (error) {
        console.error('Erreur lors de la création/mise à jour du solde avance client:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'enregistrement du solde avance client',
            error: error.message
        });
    }
};

/**
 * API GET pour récupérer les avances d'un client selon client_id et station_id
 * GET /api/clients/avances/client/:client_id/station/:station_id
 * Query: ?page=1&limit=20 (optionnel)
 */
const getAvancesClient = async (req, res) => {
    try {
        const { client_id, station_id } = req.params;
        const { page = 1, limit = 20 } = req.query;

        if (!client_id || !station_id) {
            return res.status(400).json({
                success: false,
                message: 'client_id et station_id sont requis'
            });
        }

        const cid = parseInt(client_id, 10);
        const sid = parseInt(station_id, 10);
        if (isNaN(cid) || isNaN(sid)) {
            return res.status(400).json({
                success: false,
                message: 'client_id et station_id doivent être des entiers valides'
            });
        }

        const offset = (Math.max(1, parseInt(page, 10)) - 1) * Math.max(1, Math.min(100, parseInt(limit, 10)));
        const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));

        const { count, rows } = await SoldeAvanceClient.findAndCountAll({
            where: { client_id: cid, station_id: sid },
            order: [['created_at', 'DESC']],
            offset,
            limit: limitNum,
            attributes: ['id', 'client_id', 'station_id', 'solde_avance', 'note_avance', 'created_at', 'updated_at']
        });

        const totalSomme = await SoldeAvanceClient.sum('solde_avance', {
            where: { client_id: cid, station_id: sid }
        });

        return res.status(200).json({
            success: true,
            data: {
                client_id: cid,
                station_id: sid,
                avances: rows.map(r => r.toJSON()),
                total_count: count,
                total_somme: parseFloat(totalSomme) || 0,
                page: parseInt(page, 10) || 1,
                limit: limitNum
            }
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des avances client:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des avances',
            error: error.message
        });
    }
};

/**
 * API PUT pour mettre à jour solde_client d'un client
 * PUT /api/clients/:id/solde-client
 */
const updateSoldeClient = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'ID du client est requis'
            });
        }

        const nouveauSolde = await updateSoldeClientForClient(id);
        
        // Récupérer le client mis à jour
        const client = await Client.findByPk(id);
        
        if (!client) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Solde_client mis à jour avec succès',
            data: {
                client_id: parseInt(id),
                solde_client: nouveauSolde,
                client: client.toJSON()
            }
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour de solde_client:', error);
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour de solde_client',
            error: error.message
        });
    }
};

module.exports = { create, listActive, getArchivedByStation, getByStation, getById, updateArchive, update, sendClientByEmail, updateSoldeClient, updateSoldeClientForClient, createSoldeAvanceClient, getAvancesClient };