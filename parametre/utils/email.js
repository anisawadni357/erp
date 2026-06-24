const nodemailer = require('nodemailer');
const handlebars = require('express-handlebars');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT, 10),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const hbs = handlebars.create({
    extname: '.hbs',
    layoutsDir: path.join(__dirname, '../views/email/layouts'),
    partialsDir: path.join(__dirname, '../views/email/partials'),
});

async function sendEmail(to, subject, templateName, context) {
    const filePath = path.join(__dirname, `../views/email/${templateName}.hbs`);
    const source = fs.readFileSync(filePath, 'utf-8');

    const template = hbs.handlebars.compile(source);

    const html = template(context);

    const mailOptions = {
        from: `"${process.env.NOM_APP}" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email envoyé : %s', info.messageId);
    } catch (error) {
        console.error('Erreur envoi mail:', error);
    }
}

module.exports = { sendEmail };