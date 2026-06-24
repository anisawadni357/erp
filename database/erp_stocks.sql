-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : lun. 22 déc. 2025 à 08:43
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
-- Base de données : `erp_stocks`
--

-- --------------------------------------------------------

--
-- Structure de la table `entrepots`
--
DROP TABLE IF EXISTS `entrepots`;
CREATE TABLE `entrepots` (
  `id` int(11) NOT NULL,
  `code` varchar(50) DEFAULT NULL COMMENT 'Code interne de l''entrepôt',
  `nom` varchar(255) NOT NULL,
  `adresse` varchar(500) DEFAULT NULL,
  `ville` varchar(255) DEFAULT NULL,
  `code_postal` varchar(20) DEFAULT NULL,
  `pays` varchar(255) DEFAULT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `entrepots`
--

INSERT INTO `entrepots` (`id`, `code`, `nom`, `adresse`, `ville`, `code_postal`, `pays`, `station_id`, `user_id`, `created_at`, `updated_at`) VALUES
(1, NULL, 'Entrepôt Régional', '456 Avenue du Commerce', 'Lyon', '69001', NULL, 2, 15, '2025-11-14 09:11:10', '2025-11-14 09:11:10'),
(2, NULL, 'Entrepôt Principal', 'Route Mahdia Km 6', 'sfax', '3011', 'Tunisie', 11, 6, '2025-11-14 11:08:56', '2025-11-14 11:08:56'),
(3, NULL, 'entrepot 1', 'Route Tunis', 'Sfax', '3012', 'Tunisie', 11, 6, '2025-11-14 11:19:54', '2025-11-14 16:50:44'),
(5, NULL, 'entrepot 2', 'Route tanyour', 'Sfax', '3302', 'Tunisie', 11, 6, '2025-11-14 16:51:09', '2025-11-14 16:51:09'),
(6, NULL, 'omar omar', 'qsqs', 'Sfax', '3011', 'Tunisie', 12, 7, '2025-11-15 13:41:20', '2025-11-15 13:41:20'),
(7, NULL, 'entrepot 3', 'Route Mahdia', 'Sfax', '3322', 'Tunisie', 11, 6, '2025-11-20 10:53:54', '2025-11-20 10:53:54'),
(8, NULL, 'Sousse', 'sousse', 'sousse', '2451', 'Tunisie', 8, 4, '2025-11-27 15:29:05', '2025-12-05 15:38:46'),
(9, NULL, 'test', 'Route Tunis km 8', 'Sfax', '3302', 'Tunisie', 11, 6, '2025-12-02 11:19:03', '2025-12-03 09:19:22'),
(10, NULL, 'sfax', 'route tunis', 'sfax', '3245', 'Tunisie', 8, 4, '2025-12-04 08:36:08', '2025-12-04 08:36:08'),
(11, NULL, 'tunis', 'ezzahra', 'tunis', '5502', 'Tunisie', 8, 4, '2025-12-04 08:42:15', '2025-12-04 08:42:15');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `entrepots`
--
ALTER TABLE `entrepots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_entrepots_code` (`code`),
  ADD KEY `idx_entrepots_station_id` (`station_id`),
  ADD KEY `idx_entrepots_user_id` (`user_id`),
  ADD KEY `idx_entrepots_nom` (`nom`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `entrepots`
--
ALTER TABLE `entrepots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
