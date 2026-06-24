// app.js
const express = require('express');
const dotenv = require('dotenv');
const { sequelize } = require('./models');
const stationRoutes = require('./routes/stationRoutes');
const prixRoutes = require('./routes/prixRoutes');
const banqueRoutes = require('./routes/banqueRoutes');
const globalRoutes = require('./routes/globalRoutes');
const projectsRoutes = require('./routes/projetcsRoutes');
const tvaRoutes = require('./routes/tvaRoutes');
const taxeRoutes = require('./routes/taxeRoutes');
const uniteRoutes = require('./routes/uniteRoutes');
const categorieRoutes = require('./routes/categorieRoutes');
const marqueRoutes = require('./routes/marqueRoutes');
const parametreDocumentRoutes = require('./routes/parametreDocumentRoutes');
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

app.use('/api/settings/station', stationRoutes);
app.use('/api/settings/prix', prixRoutes);
app.use('/api/settings/banque', banqueRoutes);
app.use('/api/settings/projects', projectsRoutes);
app.use('/api/settings/tva', tvaRoutes);
app.use('/api/settings/taxe', taxeRoutes);
app.use('/api/settings/unite', uniteRoutes);
app.use('/api/settings/marque', marqueRoutes);
app.use('/api/settings/global', globalRoutes);
app.use('/api/settings/categorie', categorieRoutes);
app.use('/api/settings/parametre-document', parametreDocumentRoutes);

app.get('/', (req, res) => {
    res.send('🎉 API démarrée avec succès !');
});

const HOST = process.env.HOST || '0.0.0.0';

sequelize.authenticate()
    .then(() => {
        return sequelize.sync();
    })
    .then(() => {
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur lancé sur http://${HOST}:${PORT}`);
        });
    })
    .catch((err) => {
        console.log(err);
    });
