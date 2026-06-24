 const { randomBytes } = require('crypto');
 const bcrypt = require('bcrypt');
 const { sendEmail } = require('../utils/email');
 const { Prix } = require('../models');
 exports.getPrixById = async(req, res) => {
    try {
        const { id } = req.params;
        const { id_station } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID du prix est obligatoire'
            });
        }

        const prix = await Prix.findOne({
            where: { 
                id: id,
                station_id: id_station 
            }
        });

        if (!prix) {
            return res.json({
                success: false,
                message: 'Prix introuvable'
            });
        }

        res.json({
            success: true,
            prix
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du prix :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

exports.getPrix = async(req, res) => {
     const id_station = req.params.id_station;

     try {
         const prixListe = await Prix.findAll({
             where: { station_id: id_station },
             order: [
                 ['id', 'DESC']
             ]
         });


         if (!prixListe) {
             return res.json({ success: false, message: 'Station introuvable.' });
         }

         return res.json({ success: true, prixListe });

     } catch (error) {
         console.error('Erreur lors de la récupération de liste des prix :', error);
         return res.json({ success: false, message: 'Erreur serveur', error: error.message });
     }
 };

 exports.updatePrix = async(req, res) => {
     const id_station = req.params.id_station;
     const id_prix = req.params.id;
     const updateFields = {};

     if (req.body.statut !== undefined) {
         updateFields.statut = req.body.statut;
     }

     if (req.body.libelle !== undefined) {
         updateFields.libelle = req.body.libelle;
     }

     try {
         const [updatedCount] = await Prix.update(updateFields, {
             where: { station_id: id_station, id: id_prix }
         });

         if (updatedCount === 0) {
             return res.json({ success: false, message: 'Aucun prix mis à jour (station introuvable ou déjà à jour).' });
         }

         const prixListe = await Prix.findAll({
             where: { station_id: id_station }
         });

         return res.json({ success: true, prixListe });
     } catch (error) {
         console.error('Erreur lors de la mise à jour des prix :', error);
         return res.json({ success: false, message: 'Erreur serveur', error: error.message });
     }
 };

 exports.createPrix = async(req, res) => {
     const id_station = req.params.id_station;
     const { statut, libelle, client_id } = req.body;

     try {
         const nouveauPrix = await Prix.create({
             station_id: id_station,
             statut: statut,
             libelle: libelle,
             client_id: client_id
         });

         const prixListe = await Prix.findAll({
             where: { station_id: id_station }
         });

         return res.json({ success: true, prixListe });
     } catch (error) {
         console.error('Erreur lors de la création du prix :', error);
         return res.json({ success: false, message: 'Erreur serveur', error: error.message });
     }
 };