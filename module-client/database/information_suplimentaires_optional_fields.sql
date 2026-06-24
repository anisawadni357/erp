-- Rendre les champs encours_atorise, prix_id, type_date, nb_date optionnels (NULL autorisé)
-- pour que chaque attribut de informations soit indépendant.
-- Exécuter sur erp_client.

USE erp_client;

ALTER TABLE information_suplimentaires
MODIFY COLUMN encours_atorise VARCHAR(255) NULL,
MODIFY COLUMN prix_id INT(11) NULL,
MODIFY COLUMN type_date ENUM('jours', 'mois', 'annee') NULL,
MODIFY COLUMN nb_date INT(11) NULL;
