// app.js
const express = require('express');
const dotenv = require('dotenv');
const { sequelize } = require('./models');
const fornisseurRoutes = require('./routes/fornisseurRoutes');

dotenv.config();

const app = express();
const PORT = 3005;

app.use(express.json());


app.use('/api/fornisseurs', fornisseurRoutes);

app.get('/', (req, res) => {
    res.send('🎉 API Fournisseurs démarrée avec succès !');
});

const HOST = process.env.HOST || '0.0.0.0';

sequelize.authenticate()
    .then(() => {
        return sequelize.sync();
    })
    .then(() => {
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur Fournisseurs lancé sur http://${HOST}:${PORT}`);
        });
    })
    .catch((err) => {
        console.log(err);
    });
