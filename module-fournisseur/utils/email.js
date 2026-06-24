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
        
        // Construire le champ 'from' : utiliser l'email de l'utilisateur comme from
        let finalFromEmail = fromEmailPure || fromEmail;
        if (fromName && fromEmailPure) {
            finalFromEmail = `"${fromName}" <${fromEmailPure}>`;
        } else if (fromEmailPure) {
            finalFromEmail = fromEmailPure;
        }
        
        // Préparer les destinataires
        const toEmail = Array.isArray(options.to) ? options.to.join(', ') : options.to;
        
        const mailOptions = {
            from: finalFromEmail,
            to: toEmail,
            subject: options.subject,
            html: html
        };
        
        // Ajouter l'option 'sender' pour indiquer l'expéditeur réel
        if (fromEmailPure) {
            mailOptions.sender = fromEmailPure;
        }
        
        // Utiliser l'option 'envelope' pour forcer l'email de l'utilisateur comme expéditeur SMTP
        if (fromEmailPure) {
            mailOptions.envelope = {
                from: fromEmailPure,
                to: Array.isArray(options.to) ? options.to : [options.to]
            };
        }
        
        // Ajouter des headers personnalisés pour indiquer l'expéditeur réel
        if (fromEmailPure && fromName) {
            mailOptions.headers = {
                'X-Original-From': finalFromEmail,
                'X-Sender': fromEmailPure,
                'X-Sender-Name': fromName
            };
        }
        
        // Définir replyTo avec l'email de l'utilisateur
        if (fromEmailPure) {
            mailOptions.replyTo = finalFromEmail;
        }

        if (options.cc) {
            mailOptions.cc = Array.isArray(options.cc) ? options.cc.join(', ') : options.cc;
        }

        if (options.bcc) {
            mailOptions.bcc = Array.isArray(options.bcc) ? options.bcc.join(', ') : options.bcc;
        }

        // Si un email utilisateur personnalisé est fourni et différent de l'email d'authentification,
        // créer un transporteur dynamique avec l'email de l'utilisateur comme email d'authentification
        let emailTransporter = transporter;
        
        if (fromEmailPure && fromEmailPure !== authEmail) {
            const useUserEmailAsAuth = process.env.USE_USER_EMAIL_AS_AUTH === 'true';
            
            if (useUserEmailAsAuth) {
                emailTransporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com',
                    port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10),
                    secure: process.env.SMTP_SECURE === 'true' || process.env.EMAIL_SECURE === 'true' || false,
                    auth: {
                        user: fromEmailPure,
                        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS
                    },
                    from: finalFromEmail
                });
            } else {
                emailTransporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com',
                    port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587', 10),
                    secure: process.env.SMTP_SECURE === 'true' || process.env.EMAIL_SECURE === 'true' || false,
                    auth: {
                        user: process.env.SMTP_USER || process.env.EMAIL_USER,
                        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS
                    },
                    from: finalFromEmail
                });
            }
        }
        
        // Envoyer l'email avec le transporteur approprié
        let result;
        try {
            result = await emailTransporter.sendMail(mailOptions);
        } catch (smtpError) {
            console.error(`❌ Erreur lors de l'envoi avec transporteur personnalisé:`, smtpError.message);
            if (smtpError.code === 'EENVELOPE' || smtpError.message?.includes('from') || smtpError.message?.includes('sender')) {
                console.warn(`⚠️ Erreur SMTP avec from personnalisé, tentative avec transporteur par défaut...`);
                result = await transporter.sendMail(mailOptions);
            } else {
                throw smtpError;
            }
        }
        console.log('✅ Email envoyé avec succès:', result.messageId);
        return result;
    } catch (error) {
        console.error('❌ Erreur envoi email:', error);
        throw error;
    }
};

/**
 * Envoie un email de notification de fournisseur
 * @param {Object} fornisseur - Fournisseur à notifier
 * @param {string|Array} email - Email(s) du destinataire(s)
 * @param {Object} options - Options supplémentaires (cc, bcc, message personnalisé)
 * @returns {Promise}
 */
const sendFornisseurNotification = async (fornisseur, email, options = {}) => {
    const context = {
        fornisseurName: fornisseur.nom_entreprise || 'N/A',
        identifiantUnique: fornisseur.identifiant_unique || 'N/A',
        numeroIdentificationFiscale: fornisseur.numero_identification_fiscale || 'N/A',
        siteWeb: fornisseur.site_web || 'N/A',
        telephones: (fornisseur.telephones || []).map(t => `${t.code_pays || ''} ${t.num_tel || ''}`).join(', ') || 'N/A',
        adresses: (fornisseur.adresses || []).map(a => `${a.adresse || ''}, ${a.code_postal || ''} ${a.region || ''}`).join(' | ') || 'N/A',
        emails: (fornisseur.emails || []).map(e => e.email || '').join(', ') || 'N/A',
        message: options.message || ''
    };

    const subject = options.subject || `Informations fournisseur - ${context.fornisseurName}`;

    return sendEmail({
        to: email,
        subject: subject,
        template: 'fornisseur-notification',
        context: context,
        cc: options.cc,
        bcc: options.bcc,
        from: options.from
    });
};

module.exports = {
    sendEmail,
    sendFornisseurNotification,
    transporter
};
