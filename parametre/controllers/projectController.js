 const { randomBytes } = require('crypto');
 const bcrypt = require('bcrypt');
 const { sendEmail } = require('../utils/email');
 const { Projects } = require('../models');
 exports.getProjectById = async(req, res) => {
    try {
        const { id } = req.params;
        const { id_station } = req.params;

        if (!id) {
            return res.json({
                success: false,
                message: 'ID du projet est obligatoire'
            });
        }

        const project = await Projects.findOne({
            where: { 
                id: id,
                station_id: id_station 
            }
        });

        if (!project) {
            return res.json({
                success: false,
                message: 'Projet introuvable'
            });
        }

        res.json({
            success: true,
            project
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du projet :', error);
        res.json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

exports.createProjects = async(req, res) => {
     const id_station = req.params.id_station;
     const { statut, libelle, client_id } = req.body;

     try {
         const nouveauProjet = await Projects.create({
             station_id: id_station,
             statut,
             libelle,
             client_id
         });

         const projectsListe = await Projects.findAll({
             where: { station_id: id_station },
             order: [
                 ['id', 'DESC']
             ]
         });

         return res.json({ success: true, projectsListe });
     } catch (error) {
         console.error('Erreur lors de la création du projet :', error);
         return res.json({
             success: false,
             message: 'Erreur serveur lors de la création du projet.',
             error: error.message
         });
     }
 };

 // ➤ Récupérer la liste des projets d'une station
 exports.getProjects = async(req, res) => {
     const id_station = req.params.id_station;

     try {
         const projectsListe = await Projects.findAll({
             where: { station_id: id_station },
             order: [
                 ['id', 'DESC']
             ]
         });

         if (!projectsListe || projectsListe.length === 0) {
             return res.json({ success: false, message: 'Aucun projet trouvé pour cette station.' });
         }

         return res.json({ success: true, projectsListe });
     } catch (error) {
         console.error('Erreur lors de la récupération des projets :', error);
         return res.json({ success: false, message: 'Erreur serveur', error: error.message });
     }
 };

 // ➤ Mettre à jour un projet
 exports.updateProject = async(req, res) => {
     const id_station = req.params.id_station;
     const id_project = req.params.id;
     const updateFields = {};

     if (req.body.statut !== undefined) {
         updateFields.statut = req.body.statut;
     }

     if (req.body.libelle !== undefined) {
         updateFields.libelle = req.body.libelle;
     }

     if (req.body.client_id !== undefined) {
         updateFields.client_id = req.body.client_id;
     }

     try {
         const [updatedCount] = await Projects.update(updateFields, {
             where: { station_id: id_station, id: id_project }
         });

         if (updatedCount === 0) {
             return res.json({ success: false, message: 'Aucun projet mis à jour.' });
         }

         const projectsListe = await Projects.findAll({
             where: { station_id: id_station },
             order: [
                 ['id', 'DESC']
             ]
         });

         return res.json({ success: true, projectsListe });
     } catch (error) {
         console.error('Erreur lors de la mise à jour du projet :', error);
         return res.json({ success: false, message: 'Erreur serveur', error: error.message });
     }
 };