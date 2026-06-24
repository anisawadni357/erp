-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : lun. 22 déc. 2025 à 08:44
-- Version du serveur : 10.4.27-MariaDB-log
-- Version de PHP : 8.0.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `erp_user`
--

-- --------------------------------------------------------

--
-- Structure de la table `stations`
--

CREATE TABLE `stations` (
  `id` int(11) NOT NULL,
  `label` varchar(250) NOT NULL,
  `nb_employer` varchar(250) DEFAULT NULL,
  `id_user` int(11) NOT NULL,
  `logo` varchar(450) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `stations`
--

INSERT INTO `stations` (`id`, `label`, `nb_employer`, `id_user`, `logo`) VALUES
(1, 'netadvisor', '5', 1, NULL),
(5, 'aaaaaa', '3', 1, NULL),
(6, '', NULL, 1, NULL),
(7, 'test', '1-10', 2, NULL),
(8, 'test', '1-10', 4, NULL),
(9, 'Entreprise M', '10-100', 3, NULL),
(10, 'shopop', '1-10', 5, NULL),
(11, 'NetAdvisor', '1-10', 6, NULL),
(12, 'netadvisor', '10-100', 7, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `first_name` varchar(250) NOT NULL,
  `last_name` varchar(250) NOT NULL,
  `email` varchar(250) NOT NULL,
  `phone` varchar(250) DEFAULT NULL,
  `web_site` varchar(250) DEFAULT NULL,
  `password` varchar(250) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 0,
  `token` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `first_name`, `last_name`, `email`, `phone`, `web_site`, `password`, `is_active`, `token`) VALUES
(1, 'anis', 'awadni', 'anis@gmail.com', '44610978', 'netadvisor.tn', 'anis2015', 1, NULL),
(2, 'ketata', 'mouna', 'ketatamouna03@gmail.com', NULL, NULL, '$2b$10$bzB9sRiUvSACuNhOCTEAVOrlqMxjElKQFYX0Ps6T1kVMShP6RpQqe', 1, '954710'),
(3, 'Trabelsi', 'molka', 'molka.trabelsi.97@gmail.com', NULL, NULL, '$2b$10$H06ayCyUnrJ3LbH8l85Nxe1t6YmBdxIoPScUH3lslUXBDHeOkaPsO', 1, '571727'),
(4, 'ketata', 'mouna', 'mouna.ketata@netadvisor.tn', NULL, NULL, '$2b$10$5bDqWVfdElHzPztCfPbSxet//WQ7priCAR/V/dt4A27LMvzagYr5C', 1, '183978'),
(5, 'MEZGHANI', 'Emna', 'emna.mezghani@netadvisor.tn', NULL, NULL, '$2b$10$I0Loud3bpCAkqCtNf9SXxOgMHtcStnGHmiwfNa2WDmbCWFLMkkUJu', 1, '589832'),
(6, 'TRABELSI', 'Molka', 'molka.trabelsi@netadvisor.tn', NULL, NULL, '$2b$10$LD54OHLHFALnnkafWque1eczynNmvHCEA/nB.rU7VQ4A8fJGlCVFu', 1, '796435'),
(7, 'awadni', 'anis', 'anisawadni80@gmail.com', NULL, NULL, '$2b$10$LHo6h7zE9gI3vCzI.Rf8zOOB0uBa5eXHYFOLZG74jGzYkACDHq2LO', 1, '924063');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `stations`
--
ALTER TABLE `stations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_stations_user` (`id_user`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_email` (`email`),
  ADD KEY `idx_users_active` (`is_active`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `stations`
--
ALTER TABLE `stations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `stations`
--
ALTER TABLE `stations`
  ADD CONSTRAINT `fk_stations_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
