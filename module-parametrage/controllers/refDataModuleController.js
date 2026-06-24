const { RefDataModule } = require('../models');

async function listDataModules(req, res) {
    try {
        const rows = await RefDataModule.findAll({
            order: [['ordre', 'ASC'], ['code', 'ASC']]
        });
        return res.json(rows);
    } catch (err) {
        console.error('listDataModules', err);
        return res.status(500).json({ error: 'Erreur lors de la lecture', details: err.message });
    }
}

module.exports = { listDataModules };
