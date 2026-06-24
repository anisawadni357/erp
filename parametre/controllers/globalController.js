const { listeBanque } = require('../models');


// get liste disponible globallement 

exports.getBanquesListes = async(req, res) => {


    try {
        const banques = await listeBanque.findAll({

            order: [
                ['id', 'DESC']
            ]
        });

        if (!banques || banques.length === 0) {
            return res.json({ success: false, message: 'Aucune banque trouvée.' });
        }

        return res.json({ success: true, banques });
    } catch (error) {
        console.error('Erreur lors de la récupération des banques :', error);
        return res.json({ success: false, message: 'Erreur serveur', error: error.message });
    }
};