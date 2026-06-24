const nodemailer = require('nodemailer');

const expressHandlebars = require('express-handlebars');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configuration du transporteur email
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true' || process.env.EMAIL_SECURE === 'true' || false,
    auth: {
        user: process.env.SMTP_USER || process.env.EMAIL_USER,
        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS
    }
});

/**
 * Envoie un email avec template Handlebars
 * @param {Object} options - Options d'envoi
 * @param {string|Array} options.to - Destinataire(s)
 * @param {string} options.subject - Sujet
 * @param {string} options.template - Nom du template (sans extension .hbs)
 * @param {Object} options.context - Variables pour le template
 * @param {string} options.from - Expéditeur (optionnel)
 * @param {string} options.cc - Copie carbone (optionnel)
 * @param {string} options.bcc - Copie carbone cachée (optionnel)
 * @returns {Promise}
 */
const sendEmail = async (options) => {
    try {
        // Charger le template
        const templatePath = path.join(__dirname, `../views/email/${options.template}.hbs`);
        
        if (!fs.existsSync(templatePath)) {
            throw new Error(`Template ${options.template} introuvable à ${templatePath}`);
        }

        const source = fs.readFileSync(templatePath, 'utf-8');
        // Utiliser express-handlebars pour compiler le template
        const hbs = expressHandlebars.create({
            extname: '.hbs',
            defaultLayout: false
        });
        const template = hbs.handlebars.compile(source);
        const html = template(options.context || {});

        // Fonction pour extraire l'email pur d'une chaîne formatée comme "Nom <email@domain.com>"
        const extractEmail = (emailString) => {
            if (!emailString) return null;
            const emailMatch = emailString.match(/<([^>]+)>/) || emailString.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
            return emailMatch ? emailMatch[1] : emailString.trim();
        };
        
        // Fonction pour extraire le nom d'une chaîne formatée comme "Nom <email@domain.com>"
        const extractName = (emailString) => {
            if (!emailString) return null;
            const nameMatch = emailString.match(/^"([^"]+)"\s*</);
            return nameMatch ? nameMatch[1] : null;
        };
        
        // Utiliser options.from seulement s'il est défini et non vide
        let fromEmail = null;
        if (options.from && options.from.trim()) {
            fromEmail = options.from.trim();
        } else {
            fromEmail = process.env.SMTP_FROM || process.env.EMAIL_USER || process.env.SMTP_USER;
        }
        
        // Extraire l'email pur et le nom
        const fromEmailPure = extractEmail(fromEmail);
        const fromName = extractName(fromEmail);
        const authEmail = process.env.SMTP_USER || process.env.EMAIL_USER;
        
        console.log(`📧 Email expéditeur reçu: ${fromEmail}`);
        console.log(`📧 Email pur extrait: ${fromEmailPure}`);
        console.log(`📧 Nom extrait: ${fromName}`);
        console.log(`📧 Email d'authentification: ${authEmail}`);
        console.log(`📧 options.from reçu dans sendEmail: ${options.from}`);
        
        // Construire le champ 'from' : utiliser l'email de l'utilisateur comme from
        // Si le nom est disponible, l'inclure dans le format
        let finalFromEmail = fromEmailPure || fromEmail;
        if (fromName && fromEmailPure) {
            finalFromEmail = `"${fromName}" <${fromEmailPure}>`;
        } else if (fromEmailPure) {
            finalFromEmail = fromEmailPure;
        }
        
        // Préparer les destinataires
        const toEmail = Array.isArray(options.to) ? options.to.join(', ') : options.to;
        
        const mailOptions = {
            from: finalFromEmail, // Utiliser l'email de l'utilisateur comme expéditeur dans l'en-tête
            to: toEmail,
            subject: options.subject,
            html: html
        };
        
        // Ajouter l'option 'sender' pour indiquer l'expéditeur réel
        // Certains serveurs SMTP utilisent cette option pour définir le from
        if (fromEmailPure) {
            mailOptions.sender = fromEmailPure;
            console.log(`📧 sender défini à: ${fromEmailPure}`);
        }
        
        // Utiliser l'option 'envelope' pour forcer l'email de l'utilisateur comme expéditeur SMTP
        // Cela peut aider à contourner les restrictions du serveur SMTP
        if (fromEmailPure) {
            mailOptions.envelope = {
                from: fromEmailPure, // Email pur dans l'enveloppe SMTP
                to: Array.isArray(options.to) ? options.to : [options.to]
            };
            console.log(`📧 Enveloppe SMTP définie avec from: ${fromEmailPure}`);
        }
        
        // Ajouter des headers personnalisés pour indiquer l'expéditeur réel
        // Même si le serveur SMTP impose l'email d'authentification comme from,
        // ces headers peuvent être utilisés par certains clients email
        if (fromEmailPure && fromName) {
            mailOptions.headers = {
                'X-Original-From': finalFromEmail,
                'X-Sender': fromEmailPure,
                'X-Sender-Name': fromName
            };
            console.log(`📧 Headers personnalisés ajoutés pour l'expéditeur réel`);
        }
        
        // Définir replyTo avec l'email de l'utilisateur pour que les réponses aillent au bon endroit
        // Même si le serveur SMTP impose l'email d'authentification comme from,
        // le replyTo garantit que les réponses vont à l'utilisateur
        if (fromEmailPure) {
            mailOptions.replyTo = finalFromEmail; // Utiliser le format complet avec le nom si disponible
            console.log(`📧 replyTo défini à: ${mailOptions.replyTo}`);
        }
        
        console.log(`📧 mailOptions.from final: ${mailOptions.from}`);
        console.log(`📧 mailOptions.sender: ${mailOptions.sender}`);
        console.log(`📧 mailOptions.replyTo: ${mailOptions.replyTo}`);
        console.log(`📧 mailOptions.envelope.from: ${mailOptions.envelope?.from}`);

        if (options.cc) {
            mailOptions.cc = Array.isArray(options.cc) ? options.cc.join(', ') : options.cc;
        }

        if (options.bcc) {
            mailOptions.bcc = Array.isArray(options.bcc) ? options.bcc.join(', ') : options.bcc;
        }

        console.log('📧 mailOptions complet avant envoi:', JSON.stringify({
            from: mailOptions.from,
            to: mailOptions.to,
            subject: mailOptions.subject,
            cc: mailOptions.cc,
            bcc: mailOptions.bcc,
            replyTo: mailOptions.replyTo,
            envelope: mailOptions.envelope,
            sender: mailOptions.sender,
            headers: mailOptions.headers
        }, null, 2));

        // Si un email utilisateur personnalisé est fourni et différent de l'email d'authentification,
        // créer un transporteur dynamique avec l'email de l'utilisateur comme email d'authentification
        // Cela fonctionne si le serveur SMTP permet l'authentification avec n'importe quel email du domaine
        // ou si USE_USER_EMAIL_AS_AUTH est activé dans les variables d'environnement
        let emailTransporter = transporter;
        
        if (fromEmailPure && fromEmailPure !== authEmail) {
            // Vérifier si on doit utiliser l'email de l'utilisateur comme email d'authentification
            const useUserEmailAsAuth = process.env.USE_USER_EMAIL_AS_AUTH === 'true';
            
            if (useUserEmailAsAuth) {
                console.log(`📧 Création d'un transporteur avec l'email de l'utilisateur comme authentification: ${fromEmailPure}`);
                
                // Créer un transporteur avec l'email de l'utilisateur comme email d'authentification
                // Note: Cela nécessite que le serveur SMTP permette l'authentification avec cet email
                // et que le mot de passe SMTP soit le même pour tous les utilisateurs du domaine
                emailTransporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com',
                    port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10),
                    secure: process.env.SMTP_SECURE === 'true' || process.env.EMAIL_SECURE === 'true' || false,
                    auth: {
                        // Utiliser l'email de l'utilisateur comme email d'authentification
                        user: fromEmailPure,
                        // Utiliser le même mot de passe SMTP (nécessite que tous les utilisateurs aient le même mot de passe SMTP)
                        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS
                    },
                    from: finalFromEmail
                });
                
                console.log(`📧 Transporteur créé avec authentification utilisateur: ${fromEmailPure}`);
            } else {
                console.log(`📧 Création d'un transporteur dynamique avec l'email de l'utilisateur comme from: ${fromEmailPure}`);
                
                // Créer un transporteur avec l'email de l'utilisateur comme from dans la configuration
                // Note: Cela nécessite que le serveur SMTP permette l'envoi depuis cet email avec les mêmes credentials
                emailTransporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com',
                    port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10),
                    secure: process.env.SMTP_SECURE === 'true' || process.env.EMAIL_SECURE === 'true' || false,
                    auth: {
                        user: process.env.SMTP_USER || process.env.EMAIL_USER,
                        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS
                    },
                    // Essayer de définir le from dans la configuration du transporteur
                    // Certains serveurs SMTP peuvent utiliser cela
                    from: finalFromEmail
                });
                
                console.log(`📧 Transporteur dynamique créé avec from: ${finalFromEmail}`);
            }
        }
        
        // Envoyer l'email avec le transporteur approprié
        let result;
        try {
            result = await emailTransporter.sendMail(mailOptions);
        } catch (smtpError) {
            console.error(`❌ Erreur lors de l'envoi avec transporteur personnalisé:`, smtpError.message);
            // Si l'erreur indique que le from n'est pas autorisé, essayer avec le transporteur par défaut
            if (smtpError.code === 'EENVELOPE' || smtpError.message?.includes('from') || smtpError.message?.includes('sender')) {
                console.warn(`⚠️ Erreur SMTP avec from personnalisé, tentative avec transporteur par défaut...`);
                // Réessayer avec le transporteur par défaut
                result = await transporter.sendMail(mailOptions);
            } else {
                throw smtpError;
            }
        }
        console.log('✅ Email envoyé avec succès:', result.messageId);
        console.log('📧 Email envoyé depuis:', result.envelope?.from || 'non spécifié');
        return result;
    } catch (error) {
        console.error('❌ Erreur envoi email:', error);
        throw error;
    }
};

/**
 * Envoie un email de notification de document
 * @param {Object} document - Document à notifier
 * @param {string|Array} email - Email(s) du destinataire(s)
 * @param {Object} options - Options supplémentaires (cc, bcc, message personnalisé)
 * @returns {Promise}
 */
const sendDocumentNotification = async (document, email, options = {}) => {
    // Fonction helper pour formater les montants
    const formatMontant = (value) => {
        if (value === null || value === undefined || value === '') return '0.00';
        const numValue = typeof value === 'string' ? parseFloat(value) : value;
        return isNaN(numValue) ? '0.00' : parseFloat(numValue).toFixed(2);
    };

    // Extraire le nom du client (peut être dans client, clients[0], ou clients_document)
    let clientName = 'N/A';
    if (document.client?.nom_client) {
        clientName = document.client.nom_client;
    } else if (document.clients && Array.isArray(document.clients) && document.clients.length > 0) {
        clientName = document.clients[0].nom_client || 'N/A';
    } else if (document.clients_document && Array.isArray(document.clients_document) && document.clients_document.length > 0) {
        clientName = document.clients_document[0].nom_client || 'N/A';
    }

    // Extraire le nom du fournisseur
    let fournisseurName = null;
    if (document.fornisseur?.nom_entreprise) {
        fournisseurName = document.fornisseur.nom_entreprise;
    } else if (document.fornisseurs && Array.isArray(document.fornisseurs) && document.fornisseurs.length > 0) {
        fournisseurName = document.fornisseurs[0].nom_entreprise || null;
    }

    // Formater les montants
    const totalHT = formatMontant(document.total_ht);
    const totalTTC = formatMontant(document.total_ttc);
    const totalTVA = formatMontant(document.total_tva);
    const netPayer = formatMontant(document.net_payer || document.total_ttc);

    // Formater les lignes du document pour l'email
    const lignesFormatees = (document.lignesDocument || []).map(ligne => {
        const ligneData = ligne.toJSON ? ligne.toJSON() : ligne;
        return {
            libelle: ligneData.libelle || '',
            qnt: formatMontant(ligneData.qnt),
            prix_ht: formatMontant(ligneData.prix_ht),
            total_ht: formatMontant(ligneData.total_ht),
            tva: formatMontant(ligneData.tva),
            remise: formatMontant(ligneData.remise || 0)
        };
    });

    const context = {
        documentRef: document.ref_externe || 'N/A',
        documentDate: document.date ? new Date(document.date).toLocaleDateString('fr-FR') : 'N/A',
        clientName: clientName,
        fournisseurName: fournisseurName,
        totalHT: totalHT,
        totalTTC: totalTTC,
        totalTVA: totalTVA,
        netPayer: netPayer,
        statut: document.statut?.titre || document.statutDocument?.titre || 'N/A',
        typeDocument: document.typeDocument?.titre || 'N/A',
        note: document.note || '',
        message: options.message || '',
        lignesDocument: lignesFormatees
    };

    const subject = options.subject || `Document ${context.documentRef} - ${context.statut}`;

    console.log('📧 Préparation email avec contexte:', JSON.stringify(context, null, 2));
    console.log('📧 options.from reçu dans sendDocumentNotification:', options.from);

    return sendEmail({
        to: email,
        subject: subject,
        template: 'document-notification',
        context: context,
        cc: options.cc,
        bcc: options.bcc,
        from: options.from // Passer explicitement l'email de l'utilisateur
    });
};

module.exports = {
    sendEmail,
    sendDocumentNotification,
    transporter
};
