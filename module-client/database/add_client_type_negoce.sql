-- Ajoute le type client "Négoce"
USE erp_client;

ALTER TABLE `clients`
MODIFY COLUMN `type` ENUM('Individuel', 'Professionnel', 'Négoce') NOT NULL;
