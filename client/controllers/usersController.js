const { randomBytes } = require('crypto');
const { User, Station } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { sendEmail } = require('../utils/email');
require('dotenv').config();


exports.getUsers = async(req, res) => {
    try {
        const users = await User.findAll({
            include: { model: Station, as: 'stations' }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Erreur serveur : ' + error.message });
    }
};

exports.login = async(req, res) => {
    // Vérification que req.body existe
    if (!req.body) {
        return res.status(400).json({ error: 'Le corps de la requête est vide' });
    }
    
    const { email, password } = req.body;
    
    // Vérification des champs obligatoires
    if (!email || !password) {
        return res.status(400).json({ error: 'Email et mot de passe sont requis' });
    }
    
    console.log('Login attempt for:', email);
    try {
        const user = await User.findOne({
            where: { email },
            include: [{
                model: Station,
                as: 'stations'
            }]
        });

        if (!user) {
            return res.json({ message: 'Email incorrect' });
        }

        if (!password || !user.password) {
            return res.json({ message: 'Mot de passe manquant' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.json({ message: 'Mot de passe incorrect' });
        }

        // Génération du token JWT pour la sécurité
        const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
        const tokenPayload = {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name
        };
        
        // Token valide pendant 7 jours
        const _token = jwt.sign(tokenPayload, jwtSecret, {
            expiresIn: '7d'
        });

        const { password: _, ...userData } = user.toJSON();

        res.json({ 
            user: userData,
            _token: _token
        });
    } catch (error) {
        res.json({ error: 'Erreur serveur : ' + error.message });
    }
};

exports.createUser = async(req, res) => {
    // Vérification que req.body existe
    if (!req.body) {
        return res.status(400).json({ error: 'Le corps de la requête est vide' });
    }

    try {
        const { first_name, last_name, email, password } = req.body;
        
        // Vérification des champs obligatoires
        if (!first_name || !last_name || !email || !password) {
            return res.status(400).json({ error: 'Les champs first_name, last_name, email et password sont requis' });
        }
        const web_site = req.body.web_site || null;
        const phone = req.body.phone || null;
        const existingUser = await User.findOne({ where: { email } });

        if (existingUser) {
            return res.json({ message: 1 });
        }
        const token = Math.floor(Math.random() * (999999 - 111111 + 1)) + 111111;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            first_name,
            last_name,
            email,
            password: hashedPassword,
            web_site,
            phone,
            token
        });
        await sendEmail(
            req.body.email,
            'Bienvenue chez nous',
            'welcome', { firstName: req.body.first_name, code: token }
        );
        res.json({ id: newUser.id, user: newUser });
    } catch (error) {
        res.status(500).json({ error: 'Erreur serveur : ' + error.message });
    }
};

exports.email = async(req, res) => {
    // Vérification que req.body existe
    if (!req.body) {
        return res.status(400).json({ error: 'Le corps de la requête est vide' });
    }
    
    try {
        const { email, id } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: 'Email est requis' });
        }

        const existingUser = await User.findOne({
            where: { email },
            include: { model: Station, as: 'stations' }
        });


        if (!existingUser) {
            return res.status(400).json({ message: 1 });
        }

        const token = Math.floor(Math.random() * (999999 - 111111 + 1)) + 111111;

        await User.update({ token }, { where: { id: existingUser.id } });

        await sendEmail(
            email,
            'Bienvenue chez nous',
            'welcome', { firstName: existingUser.first_name, code: token }
        );

        res.json({ id: existingUser.id, user: existingUser });
    } catch (error) {
        res.status(500).json({ error: 'Erreur serveur : ' + error.message });
    }
};
exports.veriftoken = async(req, res) => {
    // Vérification que req.body existe
    if (!req.body) {
        return res.status(400).json({ error: 'Le corps de la requête est vide' });
    }

    try {
        const { email, token } = req.body;
        
        if (!email || !token) {
            return res.status(400).json({ error: 'Email et token sont requis' });
        }

        const existingUser = await User.findOne({
            where: { email, token },
            include: { model: Station, as: 'stations' }
        });

        if (!existingUser) {
            return res.status(400).json({ message: 1 });
        }
        await User.update({ is_active: true }, { where: { id: existingUser.id } });
        res.status(201).json({ id: existingUser.id, statut: true });
    } catch (error) {
        console.log(error.message)
        res.status(500).json({ error: 'Erreur serveur : ' + error.message });
    }
};

exports.createStation = async(req, res) => {
    // Vérification que req.body existe
    if (!req.body) {
        return res.status(400).json({ error: 'Le corps de la requête est vide' });
    }

    try {
        const titre = req.body.titre;
        const nb_employer = req.body.nb_employer;
        const user = req.body.user;
        
        if (!titre || !user) {
            return res.status(400).json({ error: 'Les champs titre et user sont requis' });
        }

        console.log(user)
        var existingUser = await User.findOne({
            where: { id: user },
            include: { model: Station, as: 'stations' }
        });

        if (!existingUser) {
            return res.json({ message: 1 });
        }
        await Station.create({ label: titre, nb_employer: nb_employer, id_user: user });
        existingUser = await User.findOne({
            where: { id: user },
            include: { model: Station, as: 'stations' }
        });
        res.json({ user: existingUser });
    } catch (error) {

        res.json({ error: 'Erreur serveur : ' + error.message });
    }
};