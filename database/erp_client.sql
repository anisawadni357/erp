-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : lun. 22 déc. 2025 à 08:42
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
-- Base de données : `erp_client`
--

-- --------------------------------------------------------

--
-- Structure de la table `addresses_client`
--

CREATE TABLE `addresses_client` (
  `id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `type` enum('adresse_fac','adresse_li') NOT NULL,
  `pays` varchar(100) DEFAULT NULL,
  `region` varchar(100) DEFAULT NULL,
  `code_postal` varchar(20) DEFAULT NULL,
  `adresse` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `addresses_client`
--

INSERT INTO `addresses_client` (`id`, `station_id`, `user_id`, `client_id`, `type`, `pays`, `region`, `code_postal`, `adresse`, `created_at`, `updated_at`) VALUES
(3, 2, 5, 15, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 12:50:43', '2025-09-24 12:50:43'),
(4, 2, 5, 15, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 12:50:43', '2025-09-24 12:50:43'),
(5, 2, 5, 16, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 12:51:01', '2025-09-24 12:51:01'),
(6, 2, 5, 16, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 12:51:01', '2025-09-24 12:51:01'),
(7, 2, 5, 18, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 12:53:52', '2025-09-24 12:53:52'),
(8, 2, 5, 18, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 12:53:52', '2025-09-24 12:53:52'),
(9, 2, 5, 19, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 12:53:54', '2025-09-24 12:53:54'),
(10, 2, 5, 19, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 12:53:54', '2025-09-24 12:53:54'),
(11, 2, 5, 20, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 13:34:53', '2025-09-24 13:34:53'),
(12, 2, 5, 20, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 13:34:53', '2025-09-24 13:34:53'),
(13, 2, 5, 21, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 13:35:15', '2025-09-24 13:35:15'),
(14, 2, 5, 21, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 13:35:15', '2025-09-24 13:35:15'),
(15, 2, 5, 22, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 13:35:26', '2025-09-24 13:35:26'),
(16, 2, 5, 22, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 13:35:26', '2025-09-24 13:35:26'),
(17, 2, 5, 1, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 13:38:59', '2025-09-24 13:38:59'),
(18, 2, 5, 1, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 13:38:59', '2025-09-24 13:38:59'),
(21, 2, 5, 23, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-24 15:45:26', '2025-09-24 15:45:26'),
(22, 2, 5, 23, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-24 15:45:26', '2025-09-24 15:45:26'),
(23, 2, 5, 24, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-25 11:10:27', '2025-09-25 11:10:27'),
(24, 2, 5, 24, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-25 11:10:27', '2025-09-25 11:10:27'),
(25, 2, 5, 25, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-25 11:25:44', '2025-09-25 11:25:44'),
(26, 2, 5, 25, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-25 11:25:44', '2025-09-25 11:25:44'),
(27, 2, 5, 26, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-25 11:29:22', '2025-09-25 11:29:22'),
(28, 2, 5, 26, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-25 11:29:22', '2025-09-25 11:29:22'),
(29, 2, 5, 27, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:03:46', '2025-09-25 14:03:46'),
(30, 2, 5, 28, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:03:46', '2025-09-25 14:03:46'),
(31, 2, 5, 29, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:03:46', '2025-09-25 14:03:46'),
(32, 2, 5, 30, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:03:47', '2025-09-25 14:03:47'),
(33, 2, 5, 31, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:03:47', '2025-09-25 14:03:47'),
(34, 2, 5, 32, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:03:48', '2025-09-25 14:03:48'),
(35, 2, 5, 33, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:03:48', '2025-09-25 14:03:48'),
(36, 2, 5, 34, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-25 14:04:41', '2025-09-25 14:04:41'),
(37, 2, 5, 34, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-25 14:04:41', '2025-09-25 14:04:41'),
(38, 2, 5, 35, 'adresse_li', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:06:42', '2025-09-25 14:06:42'),
(39, 2, 5, 36, 'adresse_li', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:06:42', '2025-09-25 14:06:42'),
(40, 2, 5, 37, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-25 14:07:14', '2025-09-25 14:07:14'),
(41, 2, 5, 37, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-25 14:07:14', '2025-09-25 14:07:14'),
(42, 2, 5, 38, 'adresse_fac', 'MA', 'Casablanca', '20000', 'Av. Hassan II', '2025-09-25 14:07:34', '2025-09-25 14:07:34'),
(43, 2, 5, 38, 'adresse_li', 'MA', 'Rabat', '10000', 'Rue Zerktouni', '2025-09-25 14:07:34', '2025-09-25 14:07:34'),
(44, 2, 5, 39, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:12', '2025-09-25 14:11:12'),
(45, 2, 5, 40, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:12', '2025-09-25 14:11:12'),
(46, 2, 5, 41, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:13', '2025-09-25 14:11:13'),
(47, 2, 5, 42, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:14', '2025-09-25 14:11:14'),
(48, 2, 5, 43, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:14', '2025-09-25 14:11:14'),
(49, 2, 5, 44, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:15', '2025-09-25 14:11:15'),
(50, 2, 5, 45, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:17', '2025-09-25 14:11:17'),
(51, 2, 5, 46, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-09-25 14:11:17', '2025-09-25 14:11:17'),
(53, 2, 5, 48, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:47', '2025-09-25 14:12:47'),
(54, 2, 5, 49, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:49', '2025-09-25 14:12:49'),
(55, 2, 5, 50, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:49', '2025-09-25 14:12:49'),
(56, 2, 5, 51, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:49', '2025-09-25 14:12:49'),
(57, 2, 5, 52, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:50', '2025-09-25 14:12:50'),
(59, 2, 5, 54, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:51', '2025-09-25 14:12:51'),
(60, 2, 5, 55, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:52', '2025-09-25 14:12:52'),
(61, 2, 5, 56, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-25 14:12:52', '2025-09-25 14:12:52'),
(65, 2, 5, 57, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-26 12:03:45', '2025-09-26 12:03:45'),
(66, 2, 5, 47, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-26 12:17:07', '2025-09-26 12:17:07'),
(67, 2, 5, 53, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-26 12:42:06', '2025-09-26 12:42:06'),
(149, 1, 1, 61, 'adresse_fac', 'France', 'Île-de-France', '75001', '123 Rue de la Paix, Paris', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(150, 1, 1, 61, 'adresse_li', 'France', 'Île-de-France', '75002', '456 Avenue des Champs-Élysées, Paris', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(151, 1, 1, 62, 'adresse_fac', 'France', 'Île-de-France', '75001', '123 Rue de la Paix, Paris', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(152, 1, 1, 62, 'adresse_li', 'France', 'Île-de-France', '75002', '456 Avenue des Champs-Élysées, Paris', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(224, 8, 4, 60, 'adresse_li', 'FR', 'Île-de-France', '55', 'RUE', '2025-09-30 16:55:29', '2025-09-30 16:55:29'),
(239, 8, 4, 66, 'adresse_fac', 'FR', 'Île-de-France', '254', 'manzeh 5 devant mosqué, manzah5', '2025-10-01 13:47:59', '2025-10-01 13:47:59'),
(348, 8, 4, 74, 'adresse_fac', 'FR', 'Île-de-France', '54', '123 Rue de la Paix, Paris', '2025-10-02 13:10:29', '2025-10-02 13:10:29'),
(351, 8, 4, 80, 'adresse_fac', 'FR', 'Île-de-France', '54', '123 Rue de la Paix, Paris', '2025-10-03 07:55:53', '2025-10-03 07:55:53'),
(353, 8, 4, 79, 'adresse_fac', 'FR', 'Île-de-France', '254', '123 Rue de la Paix, Paris', '2025-10-03 07:59:29', '2025-10-03 07:59:29'),
(355, 8, 4, 59, 'adresse_li', 'FR', 'Île-de-France', '85', 'manzeh 5 devant mosqué, manzah5', '2025-10-03 08:53:14', '2025-10-03 08:53:14'),
(356, 8, 4, 59, 'adresse_fac', 'FR', 'Île-de-France', '565', 'manzeh 5 devant mosqué, manzah', '2025-10-03 08:53:14', '2025-10-03 08:53:14'),
(357, 8, 4, 70, 'adresse_li', 'FR', 'Île-de-France', '254', '123 Rue de la Paix, Paris', '2025-10-03 08:54:38', '2025-10-03 08:54:38'),
(358, 8, 4, 70, 'adresse_li', 'BE', 'Wallonie', '1000', '456 Rue Test Fallback', '2025-10-03 08:54:38', '2025-10-03 08:54:38'),
(359, 8, 4, 70, 'adresse_fac', 'FR', 'Île-de-France', '254', 'manzeh 5 devant mosqué, manzah5', '2025-10-03 08:54:38', '2025-10-03 08:54:38'),
(369, 8, 4, 58, 'adresse_li', 'FR', 'Île-de-France', '75001', '123 Rue de la Paix, Paris', '2025-10-03 09:02:46', '2025-10-03 09:02:46'),
(370, 8, 4, 58, 'adresse_fac', 'BE', 'Île-de-France', '85', 'RUE', '2025-10-03 09:02:46', '2025-10-03 09:02:46'),
(371, 8, 4, 58, 'adresse_li', 'FR', 'Île-de-France', '254', 'manzeh 5 devant mosqué, manzah', '2025-10-03 09:02:46', '2025-10-03 09:02:46'),
(373, 8, 4, 63, 'adresse_fac', 'FR', 'Île-de-France', '54', 'RUE', '2025-10-03 11:42:24', '2025-10-03 11:42:24'),
(375, 1, 1, 89, 'adresse_fac', 'France', 'Île-de-France', '75001', '123 Rue de la Paix, Paris', '2025-10-03 15:31:40', '2025-10-03 15:31:40'),
(376, 8, 4, 81, 'adresse_fac', 'FR', 'Île-de-France', '55', 'RUE', '2025-10-06 10:18:16', '2025-10-06 10:18:16'),
(377, 8, 4, 64, 'adresse_li', 'FR', 'Île-de-France', '54', '123 Rue de la Paix, Paris', '2025-10-06 10:22:25', '2025-10-06 10:22:25'),
(378, 1, 1, 94, 'adresse_fac', 'France', 'Île-de-France', '75001', '123 Rue de la Paix, Paris', '2025-10-14 11:46:40', '2025-10-14 11:46:40'),
(380, 8, 4, 96, 'adresse_li', 'FR', 'Île-de-France', '254', 'RUE', '2025-10-15 10:05:54', '2025-10-15 10:05:54'),
(381, 8, 4, 99, 'adresse_fac', 'BE', 'Île-de-France', '55', '123 Rue de la Paix, Paris', '2025-10-15 11:14:09', '2025-10-15 11:14:09'),
(382, 8, 4, 102, 'adresse_fac', 'FR', 'Île-de-France', '54', '123 Rue de la Paix, Paris', '2025-10-16 11:47:14', '2025-10-16 11:47:14'),
(383, 1, 1, 106, 'adresse_fac', 'France', 'Île-de-France', '75001', '123 Rue de la Paix, Paris', '2025-10-16 11:52:56', '2025-10-16 11:52:56'),
(384, 1, 1, 107, 'adresse_fac', 'France', 'Île-de-France', '75001', '123 Rue de la Paix, Paris', '2025-10-16 11:53:39', '2025-10-16 11:53:39'),
(385, 8, 4, 108, 'adresse_fac', 'FR', 'Île-de-France', '55', '123 Rue de la Paix, Paris', '2025-10-16 13:30:59', '2025-10-16 13:30:59'),
(387, 8, 4, 109, 'adresse_li', 'BE', 'Île-de-France', '31000', '123 Rue de la Paix, Paris', '2025-10-16 13:42:49', '2025-10-16 13:42:49'),
(389, 8, 4, 112, 'adresse_li', 'FR', 'Île-de-France', '31000', '123 Rue de la Paix, Paris', '2025-10-16 14:45:28', '2025-10-16 14:45:28'),
(390, 8, 4, 115, 'adresse_fac', 'FR', 'Île-de-France', '54', 'manzeh 5 devant mosqué, manzah5', '2025-10-16 16:03:42', '2025-10-16 16:03:42'),
(391, 8, 4, 116, 'adresse_fac', 'FR', 'Île-de-France', '31000', 'manzeh 5 devant mosqué, manzah5', '2025-10-16 16:05:06', '2025-10-16 16:05:06'),
(392, 8, 4, 117, 'adresse_fac', 'FR', 'Île-de-France', '54', '123 Rue de la Paix, Paris', '2025-10-16 16:05:59', '2025-10-16 16:05:59'),
(393, 8, 4, 124, 'adresse_fac', 'FR', 'Île-de-France', '55', '123 Rue de la Paix, Paris', '2025-10-17 08:03:00', '2025-10-17 08:03:00'),
(394, 8, 4, 125, 'adresse_li', 'FR', 'Île-de-France', '565', '123 Rue de la Paix, Paris', '2025-10-17 08:03:25', '2025-10-17 08:03:25'),
(395, 8, 4, 127, 'adresse_fac', 'FR', 'Île-de-France', '254', '123 Rue de la Paix, Paris', '2025-10-17 08:12:55', '2025-10-17 08:12:55'),
(398, 8, 4, 128, 'adresse_fac', 'FR', 'Île-de-France', '55', '123 Rue de la Paix, Paris', '2025-10-17 08:33:37', '2025-10-17 08:33:37'),
(399, 8, 4, 72, 'adresse_fac', 'FR', 'Île-de-France', '85', '123 Rue de la Paix, Paris', '2025-10-31 11:18:37', '2025-10-31 11:18:37'),
(443, 8, 4, 147, 'adresse_fac', 'FR', 'Île-de-France', '54', '123 Rue de la Paix, Paris', '2025-11-24 11:33:53', '2025-11-24 11:33:53'),
(445, 11, 6, 142, 'adresse_fac', 'FR', 'Île-de-France', '55', '5 aout', '2025-11-24 15:17:00', '2025-11-24 15:17:00'),
(446, 8, 4, 137, 'adresse_fac', 'FR', 'Île-de-France', '254', '123 Rue de la Paix, Paris', '2025-11-24 15:31:04', '2025-11-24 15:31:04');

-- --------------------------------------------------------

--
-- Structure de la table `clients`
--

CREATE TABLE `clients` (
  `id` int(11) NOT NULL,
  `type` enum('Individuel','Professionnel','Négoce') NOT NULL,
  `civilite` enum('Homme','Femme') NOT NULL,
  `nom_prenom` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `identifiant_unique` varchar(300) DEFAULT NULL,
  `is_archive` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `clients`
--

INSERT INTO `clients` (`id`, `type`, `civilite`, `nom_prenom`, `created_at`, `updated_at`, `station_id`, `user_id`, `identifiant_unique`, `is_archive`) VALUES
(1, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 12:48:07', '2025-09-25 16:21:05', 2, 5, 'CLI-ACME-2025ss', 1),
(15, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 12:50:43', '2025-09-24 12:50:43', 2, 5, NULL, 0),
(16, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 12:51:01', '2025-09-24 12:51:01', 2, 5, NULL, 0),
(18, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 12:53:52', '2025-09-24 12:53:52', 2, 5, 'CLI-ACME-2025ss', 0),
(19, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 12:53:54', '2025-09-24 12:53:54', 2, 5, 'CLI-ACME-2025ss', 0),
(20, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 13:34:53', '2025-09-24 13:34:53', 2, 5, 'CLI-ACME-2025ss', 0),
(21, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 13:35:15', '2025-09-24 13:35:15', 2, 5, 'CLI-ACME-2025ss', 0),
(22, 'Professionnel', 'Femme', 'ACME SARLs', '2025-09-24 13:35:26', '2025-09-24 13:35:26', 2, 5, 'CLI-ACME-2025ss', 0),
(23, 'Professionnel', 'Femme', 'mouna ktata', '2025-09-24 15:44:34', '2025-09-24 15:45:26', 2, 5, 'CLI-ACME-2025', 0),
(24, 'Professionnel', 'Femme', 'TEST', '2025-09-25 11:10:27', '2025-09-25 11:10:27', 2, 5, NULL, 0),
(25, 'Professionnel', 'Femme', 'TEST', '2025-09-25 11:25:44', '2025-09-25 11:25:44', 2, 5, NULL, 0),
(26, 'Professionnel', 'Femme', 'TEST', '2025-09-25 11:29:21', '2025-09-25 11:29:21', 2, 5, NULL, 0),
(27, 'Individuel', 'Femme', 'test', '2025-09-25 14:03:46', '2025-09-25 14:03:46', 2, 5, NULL, 0),
(28, 'Individuel', 'Femme', 'test', '2025-09-25 14:03:46', '2025-09-25 14:03:46', 2, 5, NULL, 0),
(29, 'Individuel', 'Femme', 'test', '2025-09-25 14:03:46', '2025-09-25 14:03:46', 2, 5, NULL, 0),
(30, 'Individuel', 'Femme', 'test', '2025-09-25 14:03:47', '2025-09-25 14:03:47', 2, 5, NULL, 0),
(31, 'Individuel', 'Femme', 'test', '2025-09-25 14:03:47', '2025-09-25 14:03:47', 2, 5, NULL, 0),
(32, 'Individuel', 'Femme', 'test', '2025-09-25 14:03:48', '2025-09-25 14:03:48', 2, 5, NULL, 0),
(33, 'Individuel', 'Femme', 'test', '2025-09-25 14:03:48', '2025-09-25 14:03:48', 2, 5, NULL, 0),
(34, 'Professionnel', 'Femme', 'TEST', '2025-09-25 14:04:41', '2025-09-25 14:04:41', 2, 5, NULL, 0),
(35, 'Individuel', 'Femme', 'MOUNA', '2025-09-25 14:06:42', '2025-09-25 14:06:42', 2, 5, 'LD-999', 0),
(36, 'Individuel', 'Femme', 'MOUNA', '2025-09-25 14:06:42', '2025-09-25 14:06:42', 2, 5, 'LD-999', 0),
(37, 'Professionnel', 'Femme', 'TEST', '2025-09-25 14:07:14', '2025-09-25 14:07:14', 2, 5, NULL, 0),
(38, 'Professionnel', 'Femme', 'TEST', '2025-09-25 14:07:34', '2025-09-25 14:07:34', 2, 5, NULL, 0),
(39, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:12', '2025-09-25 14:11:12', 2, 5, 'LD-0012', 0),
(40, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:12', '2025-09-25 14:11:12', 2, 5, NULL, 0),
(41, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:13', '2025-09-25 14:11:13', 2, 5, NULL, 0),
(42, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:14', '2025-09-25 14:11:14', 2, 5, NULL, 0),
(43, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:14', '2025-09-25 14:11:14', 2, 5, NULL, 0),
(44, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:15', '2025-09-25 14:11:15', 2, 5, NULL, 0),
(45, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:17', '2025-09-25 16:35:45', 2, 5, NULL, 0),
(46, 'Individuel', 'Homme', 'ALI ', '2025-09-25 14:11:17', '2025-09-25 14:11:17', 2, 5, NULL, 0),
(47, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:47', '2025-09-26 12:17:07', 2, 5, 'LD-0123', 0),
(48, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:47', '2025-09-26 10:57:34', 2, 5, 'LD-0123', 1),
(49, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:49', '2025-09-25 16:54:43', 2, 5, NULL, 1),
(50, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:49', '2025-09-25 16:33:55', 2, 5, NULL, 0),
(51, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:49', '2025-09-25 16:31:28', 2, 5, NULL, 0),
(52, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:49', '2025-09-25 14:43:54', 2, 5, NULL, 0),
(53, 'Professionnel', 'Femme', 'Med', '2025-09-25 14:12:50', '2025-09-26 12:42:06', 2, 5, NULL, 0),
(54, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:51', '2025-09-25 16:54:37', 2, 5, NULL, 1),
(55, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:52', '2025-09-25 16:54:30', 2, 5, NULL, 1),
(56, 'Individuel', 'Femme', 'Med', '2025-09-25 14:12:52', '2025-09-26 10:57:29', 2, 5, NULL, 1),
(57, 'Individuel', 'Femme', 'Mouna KT', '2025-09-25 14:21:06', '2025-09-26 12:03:45', 2, 5, 'LF-01245', 0),
(58, 'Professionnel', 'Homme', 'Jean Dupont', '2025-09-25 15:02:35', '2025-10-03 09:02:46', 8, 4, 'CLI-2024-001', 0),
(59, 'Professionnel', 'Femme', 'Mouna', '2025-09-26 15:58:05', '2025-10-03 08:53:14', 8, 4, 'DC-00125', 1),
(60, 'Professionnel', 'Homme', 'MED', '2025-09-26 16:05:22', '2025-10-16 11:24:45', 8, 4, 'LD-00124', 1),
(61, 'Professionnel', 'Homme', 'Jean Dupont', '2025-09-30 07:44:01', '2025-09-30 07:44:01', 1, 1, 'CLI-2024-001', 0),
(62, 'Professionnel', 'Homme', 'Jean Dupont', '2025-09-30 07:45:43', '2025-09-30 07:45:43', 1, 1, 'CLI-2024-001', 0),
(63, 'Individuel', 'Femme', 'Mouna', '2025-09-30 09:35:41', '2025-10-03 11:42:24', 8, 4, 'LM-0125', 0),
(64, 'Individuel', 'Femme', 'mohamed', '2025-10-01 08:11:27', '2025-10-06 10:22:25', 8, 4, 'SQ-5322', 0),
(65, 'Individuel', 'Femme', 'mohamed', '2025-10-01 08:56:07', '2025-10-16 11:24:39', 8, 4, 'SD-0012', 1),
(66, 'Individuel', 'Homme', 'Jean Dupont', '2025-10-01 09:31:20', '2025-10-16 11:24:22', 8, 4, 'SD-2025-012', 0),
(67, 'Individuel', 'Femme', 'Mouna', '2025-10-01 09:34:17', '2025-10-01 11:20:56', 8, 4, 'FD-01254', 0),
(68, 'Individuel', 'Femme', 'mohamed', '2025-10-01 10:04:02', '2025-10-01 11:04:24', 8, 4, 'FD-01254', 0),
(69, 'Individuel', 'Femme', 'Jean Dupont', '2025-10-01 10:04:23', '2025-10-02 09:08:36', 8, 4, 'SD-2025-012', 1),
(70, 'Individuel', 'Femme', 'MED', '2025-10-01 10:12:56', '2025-10-16 11:24:10', 8, 4, 'SD-0012', 0),
(71, 'Individuel', 'Femme', 'mohamed', '2025-10-01 15:56:08', '2025-10-02 13:27:30', 8, 4, 'HD-125', 0),
(72, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-01 16:14:44', '2025-10-31 11:18:37', 8, 4, NULL, 0),
(73, 'Individuel', 'Femme', 'mohamed', '2025-10-01 16:58:42', '2025-10-02 13:27:15', 8, 4, 'FD-01255', 0),
(74, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-02 07:52:01', '2025-10-02 13:10:29', 8, 4, NULL, 0),
(75, 'Professionnel', 'Femme', 'Mouna', '2025-10-02 13:50:57', '2025-10-03 16:14:14', 8, 4, 'FD-9999', 0),
(76, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-02 13:50:57', '2025-10-03 10:48:26', 8, 4, '999', 0),
(77, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-02 13:50:57', '2025-10-02 13:50:57', 8, 4, '99', 0),
(78, 'Individuel', 'Femme', 'Mouna', '2025-10-02 13:50:57', '2025-10-02 13:50:57', 8, 4, 'LM-999', 0),
(79, 'Professionnel', 'Homme', 'MED', '2025-10-02 13:50:57', '2025-10-03 07:59:29', 8, 4, 'LD-0099', 0),
(80, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-02 13:50:57', '2025-10-03 07:55:53', 8, 4, 'CLI-2024-00199', 0),
(81, 'Individuel', 'Homme', 'mohamed', '2025-10-03 08:52:02', '2025-10-06 10:18:16', 8, 4, NULL, 0),
(82, 'Professionnel', 'Homme', 'mohamed', '2025-10-03 09:01:20', '2025-10-03 16:13:57', 8, 4, NULL, 0),
(83, 'Individuel', 'Femme', 'mohamed', '2025-10-03 09:06:23', '2025-10-03 09:06:23', 8, 4, NULL, 0),
(84, 'Individuel', 'Femme', 'mohamed', '2025-10-03 10:02:27', '2025-10-03 11:00:55', 8, 4, NULL, 0),
(85, 'Individuel', 'Femme', 'mohamed', '2025-10-03 10:06:17', '2025-10-06 10:22:06', 8, 4, NULL, 0),
(86, 'Individuel', 'Femme', 'mohamed', '2025-10-03 10:13:16', '2025-10-03 11:41:36', 8, 4, NULL, 0),
(87, 'Individuel', 'Femme', 'mohamed', '2025-10-03 10:19:32', '2025-10-06 09:08:46', 8, 4, NULL, 0),
(88, 'Individuel', 'Femme', 'Jean Dupont', '2025-10-03 10:23:27', '2025-10-06 13:09:29', 8, 4, NULL, 0),
(89, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-03 15:31:40', '2025-10-03 15:31:40', 1, 1, 'CLI-2024-001', 0),
(90, 'Individuel', 'Femme', 'Jean Dupont', '2025-10-06 10:22:56', '2025-10-06 16:01:53', 8, 4, 'FD-01255', 0),
(91, 'Individuel', 'Homme', 'mohamed', '2025-10-06 10:31:34', '2025-10-06 10:31:34', 8, 4, 'FD-01255', 0),
(92, 'Individuel', 'Femme', 'Jean Dupont', '2025-10-06 10:31:54', '2025-10-06 10:31:54', 8, 4, 'FD-01254', 0),
(93, 'Individuel', 'Femme', 'Mouna', '2025-10-14 11:42:59', '2025-10-14 11:42:59', 8, 4, NULL, 0),
(94, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-14 11:46:40', '2025-10-14 11:46:40', 1, 1, 'CLI-2024-001', 0),
(95, 'Individuel', 'Femme', 'mohamed', '2025-10-14 13:12:24', '2025-10-14 13:12:24', 8, 4, NULL, 0),
(96, 'Individuel', 'Femme', 'MED', '2025-10-14 13:12:43', '2025-10-16 11:24:51', 8, 4, NULL, 1),
(97, 'Individuel', 'Homme', 'test1', '2025-10-14 14:58:59', '2025-10-16 11:19:23', 11, 6, NULL, 1),
(98, 'Individuel', 'Femme', 'mohamed', '2025-10-15 11:12:17', '2025-10-15 11:12:17', 8, 4, NULL, 0),
(99, 'Individuel', 'Femme', 'Mouna', '2025-10-15 11:14:09', '2025-10-15 11:14:09', 8, 4, NULL, 0),
(100, 'Individuel', 'Femme', 'mohamed', '2025-10-15 11:14:51', '2025-10-15 11:14:51', 8, 4, NULL, 0),
(101, 'Individuel', 'Femme', 'mohamed', '2025-10-16 11:45:19', '2025-10-16 11:45:19', 8, 4, NULL, 0),
(102, 'Individuel', 'Femme', 'mohamed', '2025-10-16 11:47:14', '2025-10-16 11:47:14', 8, 4, NULL, 0),
(103, 'Individuel', 'Femme', 'mohamed', '2025-10-16 11:49:19', '2025-10-16 11:49:19', 8, 4, NULL, 0),
(104, 'Individuel', 'Femme', 'mohamed', '2025-10-16 11:49:59', '2025-10-16 11:49:59', 8, 4, NULL, 0),
(105, 'Individuel', 'Femme', 'Mouna', '2025-10-16 11:50:14', '2025-10-16 14:40:45', 8, 4, NULL, 0),
(106, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-16 11:52:56', '2025-10-16 11:52:56', 1, 1, 'CLI-2024-001', 0),
(107, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-16 11:53:39', '2025-10-16 11:53:39', 1, 1, NULL, 0),
(108, 'Individuel', 'Femme', 'mohamed', '2025-10-16 13:30:59', '2025-10-16 13:30:59', 8, 4, NULL, 0),
(109, 'Individuel', 'Femme', 'mohamed', '2025-10-16 13:31:31', '2025-10-16 13:42:49', 8, 4, NULL, 0),
(110, 'Individuel', 'Femme', 'mohamed', '2025-10-16 13:32:03', '2025-10-16 13:43:58', 8, 4, NULL, 0),
(111, 'Individuel', 'Femme', 'MED', '2025-10-16 13:55:00', '2025-10-16 14:42:08', 8, 4, NULL, 0),
(112, 'Individuel', 'Femme', 'mohamed', '2025-10-16 14:45:12', '2025-10-16 14:45:28', 8, 4, NULL, 0),
(113, 'Individuel', 'Femme', 'mohamed', '2025-10-16 16:02:48', '2025-10-16 16:02:48', 8, 4, NULL, 0),
(114, 'Individuel', 'Femme', 'mohamed', '2025-10-16 16:03:18', '2025-10-16 16:03:18', 8, 4, NULL, 0),
(115, 'Individuel', 'Femme', 'mohamed', '2025-10-16 16:03:42', '2025-10-16 16:03:42', 8, 4, NULL, 0),
(116, 'Individuel', 'Femme', 'Mouna', '2025-10-16 16:05:06', '2025-10-16 16:05:06', 8, 4, NULL, 0),
(117, 'Individuel', 'Femme', 'mohamed', '2025-10-16 16:05:59', '2025-10-16 16:05:59', 8, 4, NULL, 0),
(118, 'Individuel', 'Femme', 'mohamed', '2025-10-16 16:07:52', '2025-10-16 16:07:52', 8, 4, NULL, 0),
(119, 'Individuel', 'Femme', 'mohamed', '2025-10-16 16:08:14', '2025-10-16 16:08:14', 8, 4, NULL, 0),
(120, 'Individuel', 'Femme', 'Jean Dupont', '2025-10-16 16:12:44', '2025-10-17 15:15:05', 8, 4, NULL, 1),
(121, 'Individuel', 'Femme', 'mohamed', '2025-10-17 07:53:38', '2025-10-17 15:14:51', 8, 4, NULL, 1),
(122, 'Individuel', 'Homme', 'mohamed', '2025-10-17 08:02:17', '2025-10-17 15:14:48', 8, 4, NULL, 1),
(123, 'Individuel', 'Femme', 'Mouna', '2025-10-17 08:02:38', '2025-10-17 15:15:08', 8, 4, NULL, 1),
(124, 'Individuel', 'Femme', 'mohamed', '2025-10-17 08:03:00', '2025-10-17 15:14:38', 8, 4, NULL, 1),
(125, 'Individuel', 'Femme', 'mohamed', '2025-10-17 08:03:25', '2025-10-17 08:03:25', 8, 4, NULL, 0),
(126, 'Individuel', 'Femme', 'Jean Dupont', '2025-10-17 08:12:05', '2025-10-17 15:14:33', 8, 4, NULL, 1),
(127, 'Individuel', 'Homme', 'Jean Dupont', '2025-10-17 08:12:55', '2025-10-17 08:12:55', 8, 4, 'LM-0125', 0),
(128, 'Individuel', 'Homme', 'Jean Dupont', '2025-10-17 08:14:27', '2025-10-17 08:33:37', 8, 4, 'SD-2025-012', 0),
(129, 'Individuel', 'Homme', 'Sami', '2025-10-20 11:47:20', '2025-10-20 11:47:20', 8, 4, 'entreprise Sagex SARL', 0),
(130, 'Individuel', 'Homme', 'neji mkawer', '2025-10-27 15:38:11', '2025-10-27 15:38:11', 8, 4, 'netadvisor', 0),
(131, 'Individuel', 'Homme', 'dfhgdh', '2025-10-27 16:22:53', '2025-10-27 16:22:53', 11, 6, NULL, 0),
(132, 'Individuel', 'Homme', 'p,pl,k', '2025-10-28 13:28:04', '2025-10-28 13:28:04', 11, 6, NULL, 0),
(133, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-31 14:11:32', '2025-10-31 14:11:32', 8, 4, '99', 0),
(134, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-31 14:11:32', '2025-11-21 14:40:13', 8, 4, '999', 0),
(135, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-31 14:11:32', '2025-10-31 14:11:32', 8, 4, 'CLI-2024-00199', 0),
(136, 'Individuel', 'Femme', 'Mouna', '2025-10-31 14:11:32', '2025-11-24 15:34:38', 8, 4, 'FD-9999', 0),
(137, 'Individuel', 'Femme', 'Mouna', '2025-10-31 14:11:32', '2025-11-24 15:31:04', 8, 4, 'LM-999', 0),
(138, 'Professionnel', 'Homme', 'MED', '2025-10-31 14:11:32', '2025-10-31 14:11:32', 8, 4, 'LD-0099', 0),
(139, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-31 14:16:14', '2025-10-31 14:16:14', 11, 6, '99', 0),
(140, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-31 14:16:14', '2025-10-31 14:16:14', 11, 6, '999', 0),
(141, 'Individuel', 'Femme', 'Mouna', '2025-10-31 14:16:14', '2025-10-31 14:16:14', 11, 6, 'FD-9999', 0),
(142, 'Professionnel', 'Homme', 'MED', '2025-10-31 14:16:14', '2025-11-24 15:17:00', 11, 6, 'LD-0099', 0),
(143, 'Professionnel', 'Homme', 'Jean Dupont', '2025-10-31 14:16:14', '2025-10-31 14:16:14', 11, 6, 'CLI-2024-00199', 0),
(144, 'Individuel', 'Femme', 'Mouna', '2025-10-31 14:16:14', '2025-10-31 14:16:14', 11, 6, 'LM-999', 0),
(145, 'Individuel', 'Homme', 'anis', '2025-11-14 18:57:09', '2025-11-14 18:57:09', 12, 7, 'awadni', 0),
(146, 'Individuel', 'Homme', 'kkk', '2025-11-21 11:06:20', '2025-11-21 11:06:20', 11, 6, NULL, 0),
(147, 'Individuel', 'Homme', 'mohamed', '2025-11-21 16:44:44', '2025-11-24 11:33:53', 8, 4, NULL, 0),
(148, 'Individuel', 'Homme', 'lkpo', '2025-11-21 17:15:54', '2025-11-21 17:15:54', 11, 6, NULL, 0),
(149, 'Individuel', 'Homme', 'jj', '2025-11-24 16:52:02', '2025-11-24 16:52:02', 11, 6, NULL, 0),
(150, 'Individuel', 'Femme', 'mohamed', '2025-11-25 11:08:32', '2025-11-25 11:08:32', 8, 4, NULL, 0),
(151, 'Individuel', 'Femme', 'mohamed', '2025-11-26 14:36:14', '2025-11-26 14:36:14', 8, 4, NULL, 0),
(152, 'Individuel', 'Femme', 'MED', '2025-11-27 08:19:31', '2025-11-27 08:19:31', 8, 4, NULL, 0),
(153, 'Individuel', 'Femme', 'mohamed', '2025-11-27 13:44:23', '2025-11-27 13:44:23', 8, 4, NULL, 0),
(154, 'Individuel', 'Homme', 'mohamed', '2025-11-27 13:44:56', '2025-11-28 15:20:31', 8, 4, NULL, 0),
(155, 'Individuel', 'Femme', 'Mouna', '2025-11-27 13:45:49', '2025-12-01 16:08:07', 8, 4, NULL, 0),
(156, 'Individuel', 'Homme', 'mohamed', '2025-11-27 13:46:35', '2025-12-01 16:25:35', 8, 4, NULL, 0),
(157, 'Individuel', 'Femme', 'salima', '2025-12-09 12:31:45', '2025-12-09 12:31:45', 8, 4, 'entreprise sd', 0),
(158, 'Individuel', 'Femme', 'anis', '2025-12-11 11:54:10', '2025-12-11 11:54:10', 12, 0, '1111', 0),
(159, 'Individuel', 'Femme', 'Sonia', '2025-12-12 11:03:58', '2025-12-12 11:03:58', 8, 4, 'Entreprise SAMR', 0),
(160, 'Individuel', 'Femme', 'samia', '2025-12-12 11:05:31', '2025-12-12 11:05:31', 8, 4, 'entreprise dfr', 0),
(161, 'Individuel', 'Femme', 'molka', '2025-12-12 11:10:39', '2025-12-12 11:10:39', 8, 4, 'entreprise HG', 0),
(162, 'Individuel', 'Femme', 'MOLKAA', '2025-12-12 11:13:01', '2025-12-12 11:13:01', 8, 4, 'Entreprise JJ', 0),
(163, 'Individuel', 'Femme', 'XX', '2025-12-12 11:13:40', '2025-12-12 11:13:40', 8, 4, 'XX', 0),
(164, 'Individuel', 'Femme', 'kk', '2025-12-12 11:18:17', '2025-12-12 11:18:17', 8, 4, 'FD-01254', 0),
(165, 'Individuel', 'Femme', 'mayssaa', '2025-12-12 11:18:53', '2025-12-12 11:18:53', 8, 4, 'entreprise 1254', 0),
(166, 'Individuel', 'Femme', 'naimaa', '2025-12-12 11:20:40', '2025-12-12 11:20:40', 8, 4, 'FD-01255', 0),
(167, 'Individuel', 'Femme', 'mmmmm', '2025-12-12 11:21:51', '2025-12-12 11:21:51', 8, 4, 'mmmmmm', 0),
(168, 'Individuel', 'Femme', 'fffff', '2025-12-12 11:24:24', '2025-12-12 11:24:24', 8, 4, 'ffff', 0),
(169, 'Individuel', 'Femme', 'tttttttt', '2025-12-12 11:26:06', '2025-12-12 11:26:06', 8, 4, 'ttttttttt', 0),
(170, 'Individuel', 'Femme', 'CLIENT1', '2025-12-12 11:27:59', '2025-12-12 11:27:59', 8, 4, 'ENTREPRISE1', 0),
(171, 'Individuel', 'Femme', 'client 2', '2025-12-12 11:30:29', '2025-12-12 11:30:29', 8, 4, 'entreprise 2', 0),
(172, 'Individuel', 'Femme', 'client 3', '2025-12-12 11:32:01', '2025-12-12 11:32:01', 8, 4, 'entreprise 3', 0),
(173, 'Individuel', 'Femme', 'Client 4', '2025-12-12 11:34:37', '2025-12-12 11:34:37', 8, 4, 'Entreprise 4', 0),
(174, 'Individuel', 'Femme', 'Client5', '2025-12-12 11:36:16', '2025-12-12 11:36:16', 8, 4, 'Entreprise5', 0),
(175, 'Individuel', 'Femme', 'Clien6', '2025-12-12 11:37:12', '2025-12-12 11:37:12', 8, 4, 'Entreprise6', 0),
(176, 'Individuel', 'Femme', 'client6', '2025-12-12 11:40:31', '2025-12-12 11:40:31', 8, 4, 'entreprise6', 0),
(177, 'Individuel', 'Femme', 'Client7', '2025-12-12 11:42:12', '2025-12-12 11:42:12', 8, 4, 'Entreprise7', 0),
(178, 'Individuel', 'Femme', 'client8', '2025-12-12 11:45:48', '2025-12-12 11:45:48', 8, 4, 'entreprise8', 0),
(179, 'Individuel', 'Femme', 'client9', '2025-12-12 11:50:34', '2025-12-12 11:50:34', 8, 4, 'entreprise9', 0),
(180, 'Individuel', 'Homme', 'client10', '2025-12-15 11:45:06', '2025-12-15 11:45:06', 8, 4, 'entreprise10', 0);

-- --------------------------------------------------------

--
-- Structure de la table `email_client`
--

CREATE TABLE `email_client` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `email_client`
--

INSERT INTO `email_client` (`id`, `user_id`, `client_id`, `station_id`, `email`, `created_at`, `updated_at`) VALUES
(1, 1, 61, 1, 'jean.dupont@example.com', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(2, 1, 61, 1, 'contact@dupont-entreprise.com', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(3, 1, 61, 1, 'support@dupont-entreprise.com', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(4, 1, 62, 1, 'jean.dupont@example.com', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(5, 1, 62, 1, 'contact@dupont-entreprise.com', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(6, 1, 62, 1, 'support@dupont-entreprise.com', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(84, 4, 60, 8, 'med@gmail.com.fr', '2025-09-30 16:55:29', '2025-09-30 16:55:29'),
(93, 4, 67, 8, 'mouna@gmail.com', '2025-10-01 11:20:56', '2025-10-01 11:20:56'),
(114, 4, 66, 8, 'Jean@gmail.com', '2025-10-01 13:47:59', '2025-10-01 13:47:59'),
(228, 4, 69, 8, 'Jean@gmail.com', '2025-10-02 09:08:36', '2025-10-02 09:08:36'),
(282, 4, 74, 8, 'david@gmail.com', '2025-10-02 13:10:29', '2025-10-02 13:10:29'),
(285, 4, 73, 8, 'jean@gmail.com', '2025-10-02 13:27:15', '2025-10-02 13:27:15'),
(286, 4, 73, 8, 'fallback@example.com', '2025-10-02 13:27:15', '2025-10-02 13:27:15'),
(288, 4, 65, 8, 'mohamed@gmail.com', '2025-10-02 13:28:17', '2025-10-02 13:28:17'),
(289, 4, 80, 8, 'jean@gmail.com', '2025-10-03 07:55:53', '2025-10-03 07:55:53'),
(291, 4, 79, 8, 'med@gmail.com', '2025-10-03 07:59:29', '2025-10-03 07:59:29'),
(293, 4, 59, 8, 'mouna@gmail.com', '2025-10-03 08:53:14', '2025-10-03 08:53:14'),
(294, 4, 70, 8, 'jean@gmail.com', '2025-10-03 08:54:38', '2025-10-03 08:54:38'),
(301, 4, 58, 8, 'mohamed@gmail.com', '2025-10-03 09:02:46', '2025-10-03 09:02:46'),
(303, 4, 63, 8, 'mouna@gmail.com', '2025-10-03 11:42:24', '2025-10-03 11:42:24'),
(308, 1, 89, 1, 'jean.dupont@example.com', '2025-10-03 15:31:40', '2025-10-03 15:31:40'),
(309, 1, 89, 1, 'contact@dupont-entreprise.com', '2025-10-03 15:31:40', '2025-10-03 15:31:40'),
(310, 1, 89, 1, 'support@dupont-entreprise.com', '2025-10-03 15:31:40', '2025-10-03 15:31:40'),
(311, 4, 75, 8, 'mohamed@gmail.com', '2025-10-03 16:14:14', '2025-10-03 16:14:14'),
(312, 4, 81, 8, 'mouna@gmail.com', '2025-10-06 10:18:16', '2025-10-06 10:18:16'),
(313, 4, 64, 8, 'mohamed@gmail.com', '2025-10-06 10:22:25', '2025-10-06 10:22:25'),
(315, 4, 92, 8, 'jean@gmail.com', '2025-10-06 10:31:54', '2025-10-06 10:31:54'),
(318, 4, 90, 8, 'jean@gmail.com', '2025-10-06 16:01:53', '2025-10-06 16:01:53'),
(319, 1, 94, 1, 'jean.dupont@example.com', '2025-10-14 11:46:40', '2025-10-14 11:46:40'),
(320, 1, 94, 1, 'contact@dupont-entreprise.com', '2025-10-14 11:46:40', '2025-10-14 11:46:40'),
(321, 1, 94, 1, 'support@dupont-entreprise.com', '2025-10-14 11:46:40', '2025-10-14 11:46:40'),
(322, 1, 106, 1, 'jean.dupont@example.com', '2025-10-16 11:52:56', '2025-10-16 11:52:56'),
(323, 1, 106, 1, 'contact@dupont-entreprise.com', '2025-10-16 11:52:56', '2025-10-16 11:52:56'),
(324, 1, 106, 1, 'support@dupont-entreprise.com', '2025-10-16 11:52:56', '2025-10-16 11:52:56'),
(325, 4, 72, 8, 'mohamed@gmail.com', '2025-10-31 11:18:37', '2025-10-31 11:18:37'),
(326, 4, 72, 8, 'mouna@gmail.com', '2025-10-31 11:18:37', '2025-10-31 11:18:37'),
(376, 6, 142, 11, 'emna.mezghani@netadvisor.tn', '2025-11-24 15:17:00', '2025-11-24 15:17:00'),
(377, 4, 137, 8, 'mohamed@gmail.com.fr', '2025-11-24 15:31:04', '2025-11-24 15:31:04'),
(378, 4, 155, 8, 'mohamed@gmail.com', '2025-12-01 16:08:07', '2025-12-01 16:08:07'),
(379, 4, 156, 8, 'mouna@gmail.com', '2025-12-01 16:25:35', '2025-12-01 16:25:35');

-- --------------------------------------------------------

--
-- Structure de la table `information_suplimentaires`
--

CREATE TABLE `information_suplimentaires` (
  `id` int(11) NOT NULL,
  `encours_atorise` varchar(255) NOT NULL,
  `prix_id` int(11) NOT NULL,
  `type_date` enum('jours','mois','annee') NOT NULL,
  `nb_date` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `information_suplimentaires`
--

INSERT INTO `information_suplimentaires` (`id`, `encours_atorise`, `prix_id`, `type_date`, `nb_date`, `client_id`, `station_id`, `user_id`, `created_at`, `updated_at`) VALUES
(1, '5000', 2, 'mois', 3, 1, 2, 5, '2025-09-24 12:48:07', '2025-09-24 12:48:07'),
(2, '5000', 2, 'mois', 3, 15, 2, 5, '2025-09-24 12:50:43', '2025-09-24 12:50:43'),
(3, '5000', 2, 'mois', 3, 16, 2, 5, '2025-09-24 12:51:01', '2025-09-24 12:51:01'),
(4, '5000', 2, 'mois', 3, 18, 2, 5, '2025-09-24 12:53:52', '2025-09-24 12:53:52'),
(5, '5000', 2, 'mois', 3, 19, 2, 5, '2025-09-24 12:53:54', '2025-09-24 12:53:54'),
(6, '5000', 2, 'mois', 3, 20, 2, 5, '2025-09-24 13:34:53', '2025-09-24 13:34:53'),
(7, '5000', 2, 'mois', 3, 21, 2, 5, '2025-09-24 13:35:15', '2025-09-24 13:35:15'),
(8, '5000', 2, 'mois', 3, 22, 2, 5, '2025-09-24 13:35:26', '2025-09-24 13:35:26'),
(9, '5000', 2, 'mois', 3, 23, 2, 5, '2025-09-24 15:44:34', '2025-09-24 15:44:34'),
(10, '5000.00', 1, 'jours', 30, 61, 1, 1, '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(11, '5000.00', 1, 'jours', 30, 62, 1, 1, '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(12, '58', 2, 'mois', 4, 72, 8, 4, '2025-10-01 16:14:44', '2025-10-01 16:14:44'),
(13, '1245', 12, 'mois', 3, 73, 8, 4, '2025-10-01 16:58:43', '2025-10-01 16:58:43'),
(14, '12', 12, 'mois', 6, 74, 8, 4, '2025-10-02 07:52:01', '2025-10-02 07:52:01'),
(15, '12', 12, 'jours', 1, 81, 8, 4, '2025-10-03 08:52:02', '2025-10-03 08:52:02'),
(16, '0', 12, 'jours', 1, 82, 8, 4, '2025-10-03 09:01:20', '2025-10-03 09:01:20'),
(17, '0', 12, 'mois', 4, 83, 8, 4, '2025-10-03 09:06:23', '2025-10-03 09:06:23'),
(18, '1245', 12, 'mois', 1, 84, 8, 4, '2025-10-03 10:02:27', '2025-10-03 10:02:27'),
(19, '12', 12, 'jours', 2, 85, 8, 4, '2025-10-03 10:06:17', '2025-10-03 10:06:17'),
(20, '1245', 12, 'jours', 2, 86, 8, 4, '2025-10-03 10:13:16', '2025-10-03 10:13:16'),
(21, '0', 12, 'mois', 2, 87, 8, 4, '2025-10-03 10:19:32', '2025-10-03 10:19:32'),
(22, '12', 12, 'jours', 2, 88, 8, 4, '2025-10-03 10:23:27', '2025-10-03 10:23:27'),
(23, '12', 12, 'mois', 2, 90, 8, 4, '2025-10-06 10:22:56', '2025-10-06 10:22:56'),
(24, '5000.00', 1, 'jours', 30, 94, 1, 1, '2025-10-14 11:46:40', '2025-10-14 11:46:40'),
(25, '5000.00', 1, 'jours', 30, 106, 1, 1, '2025-10-16 11:52:56', '2025-10-16 11:52:56'),
(26, '5000.00', 1, 'jours', 30, 107, 1, 1, '2025-10-16 11:53:39', '2025-10-16 11:53:39'),
(27, '12454', 13, 'mois', 3, 113, 8, 4, '2025-10-16 16:02:48', '2025-10-16 16:02:48'),
(28, '12454', 13, 'mois', 1, 114, 8, 4, '2025-10-16 16:03:18', '2025-10-16 16:03:18'),
(29, '12454', 13, 'mois', 1, 115, 8, 4, '2025-10-16 16:03:42', '2025-10-16 16:03:42'),
(30, '12454', 13, 'mois', 3, 116, 8, 4, '2025-10-16 16:05:06', '2025-10-16 16:05:06'),
(31, '12454', 13, 'mois', 1, 118, 8, 4, '2025-10-16 16:07:52', '2025-10-16 16:07:52'),
(32, '12454', 13, 'mois', 3, 119, 8, 4, '2025-10-16 16:08:14', '2025-10-16 16:08:14'),
(33, '12454', 13, 'mois', 3, 120, 8, 4, '2025-10-16 16:12:44', '2025-10-16 16:12:44'),
(34, '12454', 13, 'mois', 4, 121, 8, 4, '2025-10-17 07:53:38', '2025-10-17 07:53:38'),
(35, '12454', 10, 'mois', 4, 126, 8, 4, '2025-10-17 08:12:05', '2025-10-17 08:12:05'),
(36, '41425', 10, 'mois', 1, 127, 8, 4, '2025-10-17 08:12:55', '2025-10-17 08:12:55'),
(37, '12454', 14, 'mois', 4, 128, 8, 4, '2025-10-17 08:14:27', '2025-10-17 08:14:27'),
(38, '12', 10, 'mois', 2, 147, 8, 4, '2025-11-21 16:44:44', '2025-11-21 16:44:44'),
(39, '12', 4, 'mois', 3, 149, 11, 6, '2025-11-24 16:52:02', '2025-11-24 16:52:02'),
(40, '12', 2, 'jours', 2, 150, 8, 4, '2025-11-25 11:08:32', '2025-11-25 11:08:32');

-- --------------------------------------------------------

--
-- Structure de la table `telephone_clients`
--

CREATE TABLE `telephone_clients` (
  `id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `type` enum('fixe','mobile','whatsapp') NOT NULL,
  `num_tel` varchar(30) NOT NULL,
  `code_pays` varchar(10) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `telephone_clients`
--

INSERT INTO `telephone_clients` (`id`, `station_id`, `user_id`, `client_id`, `type`, `num_tel`, `code_pays`, `created_at`, `updated_at`) VALUES
(3, 2, 5, 15, 'mobile', '0612345678', '+212', '2025-09-24 12:50:43', '2025-09-24 12:50:43'),
(4, 2, 5, 15, 'whatsapp', '0612345678', '+212', '2025-09-24 12:50:43', '2025-09-24 12:50:43'),
(5, 2, 5, 16, 'mobile', '0612345678', '+212', '2025-09-24 12:51:01', '2025-09-24 12:51:01'),
(6, 2, 5, 16, 'whatsapp', '0612345678', '+212', '2025-09-24 12:51:01', '2025-09-24 12:51:01'),
(7, 2, 5, 18, 'mobile', '0612345678', '+212', '2025-09-24 12:53:52', '2025-09-24 12:53:52'),
(8, 2, 5, 18, 'whatsapp', '0612345678', '+212', '2025-09-24 12:53:52', '2025-09-24 12:53:52'),
(9, 2, 5, 19, 'mobile', '0612345678', '+212', '2025-09-24 12:53:54', '2025-09-24 12:53:54'),
(10, 2, 5, 19, 'whatsapp', '0612345678', '+212', '2025-09-24 12:53:54', '2025-09-24 12:53:54'),
(11, 2, 5, 20, 'mobile', '0612345678', '+212', '2025-09-24 13:34:53', '2025-09-24 13:34:53'),
(12, 2, 5, 20, 'whatsapp', '0612345678', '+212', '2025-09-24 13:34:53', '2025-09-24 13:34:53'),
(13, 2, 5, 21, 'mobile', '0612345678', '+212', '2025-09-24 13:35:15', '2025-09-24 13:35:15'),
(14, 2, 5, 21, 'whatsapp', '0612345678', '+212', '2025-09-24 13:35:15', '2025-09-24 13:35:15'),
(15, 2, 5, 22, 'mobile', '0612345678', '+212', '2025-09-24 13:35:26', '2025-09-24 13:35:26'),
(16, 2, 5, 22, 'whatsapp', '0612345678', '+212', '2025-09-24 13:35:26', '2025-09-24 13:35:26'),
(17, 2, 5, 1, 'whatsapp', '0612345678', '+212', '2025-09-24 13:38:59', '2025-09-24 13:38:59'),
(20, 2, 5, 23, 'mobile', '44610978', '+212', '2025-09-24 15:45:26', '2025-09-24 15:45:26'),
(21, 2, 5, 24, 'mobile', '0612345678', '+212', '2025-09-25 11:10:27', '2025-09-25 11:10:27'),
(22, 2, 5, 24, 'whatsapp', '0612345678', '+212', '2025-09-25 11:10:27', '2025-09-25 11:10:27'),
(23, 2, 5, 25, 'mobile', '0612345678', '+212', '2025-09-25 11:25:44', '2025-09-25 11:25:44'),
(24, 2, 5, 25, 'whatsapp', '0612345678', '+212', '2025-09-25 11:25:44', '2025-09-25 11:25:44'),
(25, 2, 5, 26, 'mobile', '0612345678', '+212', '2025-09-25 11:29:21', '2025-09-25 11:29:21'),
(26, 2, 5, 26, 'whatsapp', '0612345678', '+212', '2025-09-25 11:29:21', '2025-09-25 11:29:21'),
(27, 2, 5, 27, 'mobile', '25458745', '+212', '2025-09-25 14:03:46', '2025-09-25 14:03:46'),
(28, 2, 5, 28, 'mobile', '25458745', '+212', '2025-09-25 14:03:46', '2025-09-25 14:03:46'),
(29, 2, 5, 29, 'mobile', '25458745', '+212', '2025-09-25 14:03:46', '2025-09-25 14:03:46'),
(30, 2, 5, 30, 'mobile', '25458745', '+212', '2025-09-25 14:03:47', '2025-09-25 14:03:47'),
(31, 2, 5, 31, 'mobile', '25458745', '+212', '2025-09-25 14:03:47', '2025-09-25 14:03:47'),
(32, 2, 5, 32, 'mobile', '25458745', '+212', '2025-09-25 14:03:48', '2025-09-25 14:03:48'),
(33, 2, 5, 33, 'mobile', '25458745', '+212', '2025-09-25 14:03:48', '2025-09-25 14:03:48'),
(34, 2, 5, 34, 'mobile', '0612345678', '+212', '2025-09-25 14:04:41', '2025-09-25 14:04:41'),
(35, 2, 5, 34, 'whatsapp', '0612345678', '+212', '2025-09-25 14:04:41', '2025-09-25 14:04:41'),
(36, 2, 5, 35, 'mobile', '22333444', '+212', '2025-09-25 14:06:42', '2025-09-25 14:06:42'),
(37, 2, 5, 36, 'mobile', '22333444', '+212', '2025-09-25 14:06:42', '2025-09-25 14:06:42'),
(38, 2, 5, 37, 'mobile', '0612345678', '+212', '2025-09-25 14:07:14', '2025-09-25 14:07:14'),
(39, 2, 5, 37, 'whatsapp', '0612345678', '+212', '2025-09-25 14:07:14', '2025-09-25 14:07:14'),
(40, 2, 5, 38, 'mobile', '0612345678', '+212', '2025-09-25 14:07:34', '2025-09-25 14:07:34'),
(41, 2, 5, 38, 'whatsapp', '0612345678', '+212', '2025-09-25 14:07:34', '2025-09-25 14:07:34'),
(42, 2, 5, 39, 'mobile', '23456789', '+212', '2025-09-25 14:11:12', '2025-09-25 14:11:12'),
(43, 2, 5, 40, 'mobile', '23456789', '+212', '2025-09-25 14:11:12', '2025-09-25 14:11:12'),
(44, 2, 5, 41, 'mobile', '23456789', '+212', '2025-09-25 14:11:13', '2025-09-25 14:11:13'),
(45, 2, 5, 42, 'mobile', '23456789', '+212', '2025-09-25 14:11:14', '2025-09-25 14:11:14'),
(46, 2, 5, 43, 'mobile', '23456789', '+212', '2025-09-25 14:11:14', '2025-09-25 14:11:14'),
(47, 2, 5, 44, 'mobile', '23456789', '+212', '2025-09-25 14:11:15', '2025-09-25 14:11:15'),
(48, 2, 5, 45, 'mobile', '23456789', '+212', '2025-09-25 14:11:17', '2025-09-25 14:11:17'),
(49, 2, 5, 46, 'mobile', '23456789', '+212', '2025-09-25 14:11:17', '2025-09-25 14:11:17'),
(51, 2, 5, 48, 'mobile', '22456745', '+212', '2025-09-25 14:12:47', '2025-09-25 14:12:47'),
(52, 2, 5, 49, 'mobile', '22456745', '+212', '2025-09-25 14:12:49', '2025-09-25 14:12:49'),
(53, 2, 5, 50, 'mobile', '22456745', '+212', '2025-09-25 14:12:49', '2025-09-25 14:12:49'),
(54, 2, 5, 51, 'mobile', '22456745', '+212', '2025-09-25 14:12:49', '2025-09-25 14:12:49'),
(55, 2, 5, 52, 'mobile', '22456745', '+212', '2025-09-25 14:12:50', '2025-09-25 14:12:50'),
(57, 2, 5, 54, 'mobile', '22456745', '+212', '2025-09-25 14:12:51', '2025-09-25 14:12:51'),
(58, 2, 5, 55, 'mobile', '22456745', '+212', '2025-09-25 14:12:52', '2025-09-25 14:12:52'),
(59, 2, 5, 56, 'mobile', '22456745', '+212', '2025-09-25 14:12:52', '2025-09-25 14:12:52'),
(63, 2, 5, 57, 'mobile', '22333444', '+212', '2025-09-26 12:03:45', '2025-09-26 12:03:45'),
(64, 2, 5, 47, 'mobile', '22456745', '+212', '2025-09-26 12:17:07', '2025-09-26 12:17:07'),
(65, 2, 5, 53, 'mobile', '22456745', '+212', '2025-09-26 12:42:06', '2025-09-26 12:42:06'),
(139, 1, 1, 61, 'mobile', '0123456789', '+33', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(140, 1, 1, 61, 'fixe', '0123456780', '+33', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(141, 1, 1, 61, 'whatsapp', '0123456789', '+33', '2025-09-30 07:44:01', '2025-09-30 07:44:01'),
(142, 1, 1, 62, 'mobile', '0123456789', '+33', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(143, 1, 1, 62, 'fixe', '0123456780', '+33', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(144, 1, 1, 62, 'whatsapp', '0123456789', '+33', '2025-09-30 07:45:43', '2025-09-30 07:45:43'),
(208, 8, 4, 60, 'mobile', '22456744', '+216', '2025-09-30 16:55:29', '2025-09-30 16:55:29'),
(209, 8, 4, 60, 'mobile', '44125565', '+216', '2025-09-30 16:55:29', '2025-09-30 16:55:29'),
(212, 8, 4, 68, 'mobile', '20411555', '+216', '2025-10-01 11:04:24', '2025-10-01 11:04:24'),
(353, 8, 4, 69, 'mobile', '22456744', '+216', '2025-10-02 09:08:36', '2025-10-02 09:08:36'),
(408, 8, 4, 74, 'mobile', '25458745', '+216', '2025-10-02 13:10:29', '2025-10-02 13:10:29'),
(409, 8, 4, 74, 'mobile', '22111444', '+216', '2025-10-02 13:10:29', '2025-10-02 13:10:29'),
(411, 8, 4, 73, 'mobile', '20411496', '+216', '2025-10-02 13:27:15', '2025-10-02 13:27:15'),
(412, 8, 4, 71, 'mobile', '20411496', '+216', '2025-10-02 13:27:30', '2025-10-02 13:27:30'),
(414, 8, 4, 65, 'mobile', '20411555', '+216', '2025-10-02 13:28:17', '2025-10-02 13:28:17'),
(417, 8, 4, 78, 'mobile', '20411496', '+216', '2025-10-02 13:50:57', '2025-10-02 13:50:57'),
(418, 8, 4, 77, 'mobile', '25458745', '+216', '2025-10-02 13:50:57', '2025-10-02 13:50:57'),
(422, 8, 4, 80, 'mobile', '22123456', '+216', '2025-10-03 07:55:53', '2025-10-03 07:55:53'),
(432, 8, 4, 79, 'mobile', '22456744', '+216', '2025-10-03 07:59:29', '2025-10-03 07:59:29'),
(435, 8, 4, 59, 'mobile', '22333444', '+216', '2025-10-03 08:53:14', '2025-10-03 08:53:14'),
(436, 8, 4, 70, 'mobile', '20411496', '+216', '2025-10-03 08:54:38', '2025-10-03 08:54:38'),
(442, 8, 4, 58, 'mobile', '22123456', '+216', '2025-10-03 09:02:46', '2025-10-03 09:02:46'),
(444, 8, 4, 76, 'mobile', '22456744', '+216', '2025-10-03 10:48:26', '2025-10-03 10:48:26'),
(452, 8, 4, 63, 'mobile', '20411496', '+216', '2025-10-03 11:42:24', '2025-10-03 11:42:24'),
(453, 8, 4, 63, 'mobile', '44125544', '+212', '2025-10-03 11:42:24', '2025-10-03 11:42:24'),
(462, 1, 1, 89, 'whatsapp', '0612345678', '+33', '2025-10-03 15:31:40', '2025-10-03 15:31:40'),
(463, 8, 4, 75, 'mobile', '22111444', '+216', '2025-10-03 16:14:14', '2025-10-03 16:14:14'),
(464, 8, 4, 75, 'mobile', '74111222', '+216', '2025-10-03 16:14:14', '2025-10-03 16:14:14'),
(468, 8, 4, 81, 'whatsapp', '20411496', '+216', '2025-10-06 10:18:16', '2025-10-06 10:18:16'),
(469, 8, 4, 81, 'whatsapp', '44610897', '+216', '2025-10-06 10:18:16', '2025-10-06 10:18:16'),
(470, 8, 4, 85, 'mobile', '25458745', '+216', '2025-10-06 10:22:06', '2025-10-06 10:22:06'),
(471, 8, 4, 64, 'mobile', '25458745', '+216', '2025-10-06 10:22:25', '2025-10-06 10:22:25'),
(472, 8, 4, 90, 'mobile', '20156489', '+216', '2025-10-06 16:01:53', '2025-10-06 16:01:53'),
(473, 1, 1, 94, 'mobile', '0612345678', '+33', '2025-10-14 11:46:40', '2025-10-14 11:46:40'),
(474, 1, 1, 106, 'mobile', '0612345678', '+33', '2025-10-16 11:52:56', '2025-10-16 11:52:56'),
(475, 1, 1, 107, 'mobile', '0612345678', '+33', '2025-10-16 11:53:39', '2025-10-16 11:53:39'),
(476, 8, 4, 108, 'mobile', '22111444', '+216', '2025-10-16 13:30:59', '2025-10-16 13:30:59'),
(480, 8, 4, 109, 'mobile', '22111444', '+216', '2025-10-16 13:42:49', '2025-10-16 13:42:49'),
(481, 8, 4, 110, 'mobile', '22111444', '+216', '2025-10-16 13:43:58', '2025-10-16 13:43:58'),
(483, 8, 4, 112, 'mobile', '22111444', '+216', '2025-10-16 14:45:28', '2025-10-16 14:45:28'),
(484, 8, 4, 114, 'mobile', '22111444', '+216', '2025-10-16 16:03:18', '2025-10-16 16:03:18'),
(485, 8, 4, 115, 'whatsapp', '20411496', '+216', '2025-10-16 16:03:42', '2025-10-16 16:03:42'),
(486, 8, 4, 116, 'mobile', '22111444', '+216', '2025-10-16 16:05:06', '2025-10-16 16:05:06'),
(487, 8, 4, 117, 'mobile', '22111444', '+216', '2025-10-16 16:05:59', '2025-10-16 16:05:59'),
(488, 8, 4, 118, 'mobile', '22111444', '+216', '2025-10-16 16:07:52', '2025-10-16 16:07:52'),
(489, 8, 4, 123, 'mobile', '22111444', '+216', '2025-10-17 08:02:38', '2025-10-17 08:02:38'),
(490, 8, 4, 125, 'mobile', '22111444', '+216', '2025-10-17 08:03:25', '2025-10-17 08:03:25'),
(491, 8, 4, 127, 'mobile', '22111444', '+216', '2025-10-17 08:12:55', '2025-10-17 08:12:55'),
(494, 8, 4, 128, 'mobile', '22111444', '+216', '2025-10-17 08:33:37', '2025-10-17 08:33:37'),
(495, 8, 4, 72, 'mobile', '22456744', '+216', '2025-10-31 11:18:37', '2025-10-31 11:18:37'),
(496, 8, 4, 72, 'fixe', '22111444', '+216', '2025-10-31 11:18:37', '2025-10-31 11:18:37'),
(498, 8, 4, 133, 'mobile', '25458745', '+216', '2025-10-31 14:11:32', '2025-10-31 14:11:32'),
(499, 8, 4, 135, 'mobile', '22123456', '+216', '2025-10-31 14:11:32', '2025-10-31 14:11:32'),
(502, 8, 4, 138, 'mobile', '22456744', '+216', '2025-10-31 14:11:32', '2025-10-31 14:11:32'),
(503, 11, 6, 139, 'mobile', '25458745', '+216', '2025-10-31 14:16:14', '2025-10-31 14:16:14'),
(504, 11, 6, 140, 'mobile', '22456744', '+216', '2025-10-31 14:16:14', '2025-10-31 14:16:14'),
(505, 11, 6, 141, 'mobile', 'N/A', 'N/A', '2025-10-31 14:16:14', '2025-10-31 14:16:14'),
(507, 11, 6, 143, 'mobile', '22123456', '+216', '2025-10-31 14:16:14', '2025-10-31 14:16:14'),
(508, 11, 6, 144, 'mobile', '20411496', '+216', '2025-10-31 14:16:14', '2025-10-31 14:16:14'),
(529, 8, 4, 134, 'mobile', '22456744', '+216', '2025-11-21 14:40:13', '2025-11-21 14:40:13'),
(575, 8, 4, 147, 'mobile', '22111444', '+216', '2025-11-24 11:33:53', '2025-11-24 11:33:53'),
(578, 11, 6, 142, 'mobile', '25635848', '+216', '2025-11-24 15:17:00', '2025-11-24 15:17:00'),
(579, 8, 4, 137, 'mobile', '20411496', '+216', '2025-11-24 15:31:04', '2025-11-24 15:31:04'),
(581, 8, 4, 136, 'mobile', '22111444', '+216', '2025-11-24 15:34:38', '2025-11-24 15:34:38'),
(582, 8, 4, 153, 'mobile', '22111444', '+216', '2025-11-27 13:44:23', '2025-11-27 13:44:23'),
(586, 8, 4, 154, 'mobile', '22111444', '+55', '2025-11-28 15:20:31', '2025-11-28 15:20:31'),
(587, 8, 4, 154, 'mobile', '22111444', '+216', '2025-11-28 15:20:31', '2025-11-28 15:20:31'),
(588, 8, 4, 155, 'mobile', '20411496', '+212', '2025-12-01 16:08:07', '2025-12-01 16:08:07'),
(589, 8, 4, 156, 'mobile', '22111444', '+55', '2025-12-01 16:25:35', '2025-12-01 16:25:35');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `addresses_client`
--
ALTER TABLE `addresses_client`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_addr_client_id` (`client_id`);

--
-- Index pour la table `clients`
--
ALTER TABLE `clients`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `email_client`
--
ALTER TABLE `email_client`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_client_id` (`client_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_station_id` (`station_id`),
  ADD KEY `idx_email` (`email`);

--
-- Index pour la table `information_suplimentaires`
--
ALTER TABLE `information_suplimentaires`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_info_supl_client_id` (`client_id`);

--
-- Index pour la table `telephone_clients`
--
ALTER TABLE `telephone_clients`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_tel_client_id` (`client_id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `addresses_client`
--
ALTER TABLE `addresses_client`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=447;

--
-- AUTO_INCREMENT pour la table `clients`
--
ALTER TABLE `clients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=181;

--
-- AUTO_INCREMENT pour la table `email_client`
--
ALTER TABLE `email_client`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=380;

--
-- AUTO_INCREMENT pour la table `information_suplimentaires`
--
ALTER TABLE `information_suplimentaires`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT pour la table `telephone_clients`
--
ALTER TABLE `telephone_clients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=590;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `addresses_client`
--
ALTER TABLE `addresses_client`
  ADD CONSTRAINT `fk_address_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `email_client`
--
ALTER TABLE `email_client`
  ADD CONSTRAINT `email_client_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `telephone_clients`
--
ALTER TABLE `telephone_clients`
  ADD CONSTRAINT `fk_telclient_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
