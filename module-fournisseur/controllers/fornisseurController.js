const { Fornisseur, TelephoneFornisseur, AddressFornisseur, EmailFornisseur, sequelize } = require('../models');
const { sendFornisseurNotification } = require('../utils/email');

function isEnum(value, allowed) {
    return allowed.includes(value);
}

function toNull(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
}

function validateFornisseurPayloadBase(payload, { requireStationUser = true } = {}) {
    const errors = [];
    const { civilite, nom_entreprise, numero_identification_fiscale, site_web, identifiant_unique } = payload;
    if (!isEnum(civilite, ['Homme', 'Femme'])) errors.push('civilite invalide');
    if (!nom_entreprise || typeof nom_entreprise !== 'string' || nom_entreprise.length < 1 || nom_entreprise.length > 255) errors.push('nom_entreprise invalide');
    if (numero_identification_fiscale != null && (typeof numero_identification_fiscale !== 'string' || numero_identification_fiscale.length > 50)) errors.push('numero_identification_fiscale invalide');
    if (site_web != null && (typeof site_web !== 'string' || site_web.length > 255)) errors.push('site_web invalide');
    if (identifiant_unique != null && (typeof identifiant_unique !== 'string' || identifiant_unique.length > 300)) errors.push('identifiant_unique invalide');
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

// POST /api/fornisseurs
async function create(req, res) {
    try {
        const {
            civilite,
            nom_entreprise,
            numero_identification_fiscale,
            site_web,
            station_id,
            user_id,
            identifiant_unique,
            emails,
            telephones,
            adresses
        } = req.body;

        const baseErrors = validateFornisseurPayloadBase({ civilite, nom_entreprise, numero_identification_fiscale, site_web, station_id, user_id, identifiant_unique });
        if (Array.isArray(telephones)) baseErrors.push(...validateTelephones(telephones));
        if (Array.isArray(adresses)) baseErrors.push(...validateAdresses(adresses));
        if (Array.isArray(emails)) baseErrors.push(...validateEmails(emails));
        if (baseErrors.length) return res.status(400).json({ message: 'Validation échouée', errors: baseErrors });

        const createdFornisseur = await Fornisseur.create({
            civilite,
            nom_entreprise,
            numero_identification_fiscale: toNull(numero_identification_fiscale),
            site_web: toNull(site_web),
            station_id,
            user_id,
            identifiant_unique: toNull(identifiant_unique)
        });

        const createdRelations = {};

        if (Array.isArray(telephones) && telephones.length > 0) {
            const telPayload = telephones.map(t => ({
                station_id,
                user_id,
                fornisseur_id: createdFornisseur.id,
                type: t.type,
                num_tel: t.num_tel,
                code_pays: toNull(t.code_pays)
            }));
            createdRelations.telephones = await TelephoneFornisseur.bulkCreate(telPayload);
        }

        if (Array.isArray(adresses) && adresses.length > 0) {
            const addrPayload = adresses.map(a => ({
                station_id,
                user_id,
                fornisseur_id: createdFornisseur.id,
                type: a.type,
                pays: toNull(a.pays),
                region: toNull(a.region),
                code_postal: toNull(a.code_postal),
                adresse: a.adresse
            }));
            createdRelations.adresses = await AddressFornisseur.bulkCreate(addrPayload);
        }

        if (Array.isArray(emails) && emails.length > 0) {
            const emailPayload = emails.map(email => ({
                station_id,
                user_id,
                fornisseur_id: createdFornisseur.id,
                email: email.trim()
            }));
            createdRelations.emails = await EmailFornisseur.bulkCreate(emailPayload);
        }

        return res.status(201).json({
            message: 'Fournisseur créé avec succès',
            fornisseur: createdFornisseur,
            ...createdRelations
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/fornisseurs (active only)
async function listActive(req, res) {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        const { rows, count } = await Fornisseur.findAndCountAll({
            where: { is_archive: false },
            include: [
                { model: TelephoneFornisseur, as: 'telephones', attributes: ['id', 'type', 'num_tel', 'code_pays'] },
                { model: EmailFornisseur, as: 'emails', attributes: ['id', 'email'] }
            ],
            order: [
                ['created_at', 'DESC']
            ],
            limit,
            offset
        });

        const totalPages = Math.ceil(count / limit) || 1;
        return res.status(200).json({
            data: rows,
            meta: { page, limit, total: count, pages: totalPages, nb_total_pages: totalPages }
        });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// GET /api/fornisseurs/station/:station_id/archive?page=1&limit=10 (archived only)
async function getArchivedByStation(req, res) {
    try {
        const { station_id } = req.params;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        if (!station_id) {
            return res.status(400).json({ message: 'station_id manquant.' });
        }

        const { rows, count } = await Fornisseur.findAndCountAll({
            where: { station_id: Number(station_id), is_archive: true },
            include: [
                { model: TelephoneFornisseur, as: 'telephones', attributes: ['id', 'type', 'num_tel', 'code_pays'], required: false },
                { model: EmailFornisseur, as: 'emails', attributes: ['id', 'email'], required: false }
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
        return res.status(200).json({
            data: rows,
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

// GET /api/fornisseurs/station/:station_id?page=1&limit=10
async function getByStation(req, res) {
    try {
        const { station_id } = req.params;
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const offset = (page - 1) * limit;

        if (!station_id) {
            return res.status(400).json({ message: 'station_id manquant.' });
        }

        const { rows, count } = await Fornisseur.findAndCountAll({
            where: { station_id: Number(station_id), is_archive: false },
            include: [
                { model: TelephoneFornisseur, as: 'telephones', attributes: ['id', 'type', 'num_tel', 'code_pays'], required: false },
                { model: EmailFornisseur, as: 'emails', attributes: ['id', 'email'], required: false }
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
        return res.status(200).json({
            data: rows,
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

// GET /api/fornisseurs/:id
async function getById(req, res) {
    try {
        const { id } = req.params;
        const fornisseur = await Fornisseur.findByPk(Number(id), {
            include: [
                { model: TelephoneFornisseur, as: 'telephones' },
                { model: AddressFornisseur, as: 'adresses' },
                { model: EmailFornisseur, as: 'emails' }
            ]
        });
        if (!fornisseur) {
            return res.status(404).json({ message: 'Fournisseur introuvable' });
        }
        return res.status(200).json(fornisseur);
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PATCH /api/fornisseurs/:id/archive
async function updateArchive(req, res) {
    try {
        const { id } = req.params;
        const { is_archive } = req.body;
        if (typeof is_archive !== 'boolean') return res.status(400).json({ message: 'is_archive doit être un booléen' });

        const fornisseur = await Fornisseur.findByPk(Number(id));
        if (!fornisseur) return res.status(404).json({ message: 'Fournisseur introuvable' });

        await Fornisseur.update({ is_archive }, { where: { id: fornisseur.id } });
        const updated = await Fornisseur.findByPk(Number(id), {
            include: [
                { model: TelephoneFornisseur, as: 'telephones' },
                { model: AddressFornisseur, as: 'adresses' },
                { model: EmailFornisseur, as: 'emails' }
            ]
        });
        return res.status(200).json({ message: 'Statut archive mis à jour', fornisseur: updated });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

// PUT /api/fornisseurs/:id
async function update(req, res) {
    try {
        const { id } = req.params;
        const { civilite, nom_entreprise, numero_identification_fiscale, site_web, emails, identifiant_unique, telephones, adresses } = req.body;

        const baseErrors = validateFornisseurPayloadBase({ civilite, nom_entreprise, numero_identification_fiscale, site_web, identifiant_unique }, { requireStationUser: false });
        if (Array.isArray(telephones)) baseErrors.push(...validateTelephones(telephones));
        if (Array.isArray(adresses)) baseErrors.push(...validateAdresses(adresses));
        if (Array.isArray(emails)) baseErrors.push(...validateEmails(emails));
        if (baseErrors.length) return res.status(400).json({ message: 'Validation échouée', errors: baseErrors });

        const fornisseur = await Fornisseur.findByPk(Number(id));
        if (!fornisseur) return res.status(404).json({ message: 'Fournisseur introuvable' });

        await sequelize.transaction(async(t) => {
            const payload = {
                civilite,
                nom_entreprise,
                numero_identification_fiscale: toNull(numero_identification_fiscale),
                site_web: toNull(site_web),
                identifiant_unique: toNull(identifiant_unique)
            };
            delete payload.user_id;
            delete payload.station_id;
            await Fornisseur.update(payload, { where: { id: fornisseur.id }, transaction: t });

            if (Array.isArray(telephones)) {
                await TelephoneFornisseur.destroy({ where: { fornisseur_id: fornisseur.id }, transaction: t });
                if (telephones.length > 0) {
                    const telPayload = telephones.map(tel => ({
                        station_id: fornisseur.station_id,
                        user_id: fornisseur.user_id,
                        fornisseur_id: fornisseur.id,
                        type: tel.type,
                        num_tel: tel.num_tel,
                        code_pays: toNull(tel.code_pays)
                    }));
                    await TelephoneFornisseur.bulkCreate(telPayload, { transaction: t });
                }
            }

            if (Array.isArray(adresses)) {
                await AddressFornisseur.destroy({ where: { fornisseur_id: fornisseur.id }, transaction: t });
                if (adresses.length > 0) {
                    const addrPayload = adresses.map(a => ({
                        station_id: fornisseur.station_id,
                        user_id: fornisseur.user_id,
                        fornisseur_id: fornisseur.id,
                        type: a.type,
                        pays: toNull(a.pays),
                        region: toNull(a.region),
                        code_postal: toNull(a.code_postal),
                        adresse: a.adresse
                    }));
                    await AddressFornisseur.bulkCreate(addrPayload, { transaction: t });
                }
            }

            if (Array.isArray(emails)) {
                await EmailFornisseur.destroy({ where: { fornisseur_id: fornisseur.id }, transaction: t });
                if (emails.length > 0) {
                    const emailPayload = emails.map(email => ({
                        station_id: fornisseur.station_id,
                        user_id: fornisseur.user_id,
                        fornisseur_id: fornisseur.id,
                        email: email.trim()
                    }));
                    await EmailFornisseur.bulkCreate(emailPayload, { transaction: t });
                }
            }
        });

        const updated = await Fornisseur.findByPk(Number(id), {
            include: [
                { model: TelephoneFornisseur, as: 'telephones' },
                { model: AddressFornisseur, as: 'adresses' },
                { model: EmailFornisseur, as: 'emails' }
            ]
        });
        return res.status(200).json({ message: 'Fournisseur mis à jour', fornisseur: updated });
    } catch (error) {
        return res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
}

/**
 * @route POST /api/fornisseurs/:id/send-email
 * @desc Envoyer les informations d'un fournisseur par email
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
const sendFornisseurByEmail = async (req, res) => {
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
                message: 'L\'ID du fournisseur est obligatoire'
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

        // Récupérer le fournisseur avec toutes ses relations
        const fornisseur = await Fornisseur.findByPk(id, {
            include: [
                { model: TelephoneFornisseur, as: 'telephones' },
                { model: AddressFornisseur, as: 'adresses' },
                { model: EmailFornisseur, as: 'emails' }
            ]
        });

        if (!fornisseur) {
            return res.status(404).json({
                success: false,
                message: `Fournisseur avec l'ID ${id} introuvable`
            });
        }

        // Convertir le fournisseur en objet simple
        const fornisseurData = fornisseur.toJSON ? fornisseur.toJSON() : fornisseur;

        // Vérifier que senderEmail est défini avant l'envoi
        if (!senderEmail) {
            return res.status(400).json({
                success: false,
                message: 'L\'adresse email de l\'expéditeur n\'a pas pu être déterminée. Veuillez fournir un user_id valide.'
            });
        }

        console.log(`📧 Envoi de l'email avec senderEmail: ${senderEmail}`);

        // Envoyer l'email
        const emailResult = await sendFornisseurNotification(fornisseurData, to, {
            cc,
            bcc,
            subject,
            message,
            from: senderEmail
        });

        console.log(`✅ Email envoyé pour le fournisseur ${id} à ${to}`);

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
                fornisseur_id: id,
                fornisseur_name: fornisseurData.nom_entreprise,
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

module.exports = { create, listActive, getArchivedByStation, getByStation, getById, updateArchive, update, sendFornisseurByEmail };