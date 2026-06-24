const nodemailer = require('nodemailer');
const hbs = require('nodemailer-express-handlebars');
const path = require('path');
require('dotenv').config();

// Configuration du transporteur email
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, // true pour 465, false pour les autres ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Configuration Handlebars pour les templates
transporter.use('compile', hbs({
    viewEngine: {
        extName: '.hbs',
        partialsDir: path.join(__dirname, '../views/email'),
        layoutsDir: path.join(__dirname, '../views/email'),
        defaultLayout: false
    },
    viewPath: path.join(__dirname, '../views/email'),
    extName: '.hbs'
}));

/**
 * Envoyer un email
 * @param {Object} options - Options de l'email
 * @param {String} options.to - Destinataire
 * @param {String} options.subject - Sujet
 * @param {String} options.template - Nom du template (sans extension)
 * @param {Object} options.context - Contexte pour le template
 */
const sendEmail = async(options) => {
    try {
        const mailOptions = {
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: options.to,
            subject: options.subject,
            template: options.template,
            context: options.context
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email envoyé:', info.messageId);
        return info;
    } catch (error) {
        console.error('❌ Erreur envoi email:', error);
        throw error;
    }
};

module.exports = {
    sendEmail,
    transporter
};





