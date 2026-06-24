-- Script d'insertion de données de test pour les fournisseurs

-- Insertion de fournisseurs de test
INSERT INTO fornisseurs (type, civilite, nom_prenom, station_id, user_id, identifiant_unique, is_archive) VALUES
('Professionnel', 'Homme', 'Jean Dupont SARL', 1, 1, 'FOUR001', 0),
('Professionnel', 'Femme', 'Marie Martin SA', 1, 1, 'FOUR002', 0),
('Individuel', 'Homme', 'Pierre Durand', 1, 1, 'FOUR003', 0),
('Professionnel', 'Homme', 'Entreprise ABC', 1, 1, 'FOUR004', 0),
('Individuel', 'Femme', 'Sophie Laurent', 1, 1, 'FOUR005', 1);

-- Insertion de téléphones pour les fournisseurs
INSERT INTO telephone_fornisseurs (station_id, user_id, fornisseur_id, type, num_tel, code_pays) VALUES
(1, 1, 1, 'fixe', '0123456789', '+33'),
(1, 1, 1, 'mobile', '0612345678', '+33'),
(1, 1, 2, 'mobile', '0798765432', '+33'),
(1, 1, 2, 'whatsapp', '0798765432', '+33'),
(1, 1, 3, 'mobile', '0654321098', '+33'),
(1, 1, 4, 'fixe', '0145678901', '+33'),
(1, 1, 5, 'mobile', '0678901234', '+33');

-- Insertion d'adresses pour les fournisseurs
INSERT INTO addresses_fornisseur (station_id, user_id, fornisseur_id, type, pays, region, code_postal, adresse) VALUES
(1, 1, 1, 'adresse_fac', 'France', 'Île-de-France', '75001', '123 Rue de la Paix, Paris'),
(1, 1, 1, 'adresse_li', 'France', 'Île-de-France', '75002', '456 Avenue des Champs, Paris'),
(1, 1, 2, 'adresse_fac', 'France', 'Auvergne-Rhône-Alpes', '69001', '789 Place Bellecour, Lyon'),
(1, 1, 3, 'adresse_fac', 'France', 'Provence-Alpes-Côte d\'Azur', '13001', '321 Canebière, Marseille'),
(1, 1, 4, 'adresse_fac', 'France', 'Occitanie', '31000', '654 Place du Capitole, Toulouse'),
(1, 1, 5, 'adresse_fac', 'France', 'Nouvelle-Aquitaine', '33000', '987 Cours de l\'Intendance, Bordeaux');

-- Insertion d'emails pour les fournisseurs
INSERT INTO email_fornisseur (user_id, fornisseur_id, station_id, email) VALUES
(1, 1, 1, 'contact@jeandupont.fr'),
(1, 1, 1, 'comptabilite@jeandupont.fr'),
(1, 1, 2, 'marie.martin@societe.fr'),
(1, 1, 2, 'info@societe.fr'),
(1, 1, 3, 'pierre.durand@email.com'),
(1, 1, 4, 'contact@entreprise-abc.com'),
(1, 1, 5, 'sophie.laurent@email.com');

-- Insertion d'informations supplémentaires pour les fournisseurs
INSERT INTO information_suplimentaires_fornisseur (encours_atorise, prix_id, type_date, nb_date, fornisseur_id, station_id, user_id) VALUES
('50000', 1, 'jours', 30, 1, 1, 1),
('75000', 2, 'mois', 2, 2, 1, 1),
('10000', 1, 'jours', 15, 3, 1, 1),
('100000', 3, 'mois', 3, 4, 1, 1),
('5000', 1, 'jours', 7, 5, 1, 1);
