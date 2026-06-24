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
-- Base de données : `erp_fornisseur`
--

-- --------------------------------------------------------

--
-- Structure de la table `addresses_fornisseur`
--

CREATE TABLE `addresses_fornisseur`  (
  `id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `fornisseur_id` int(11) NOT NULL,
  `type` enum('adresse_fac','adresse_li') NOT NULL,
  `pays` varchar(100) DEFAULT NULL,
  `region` varchar(100) DEFAULT NULL,
  `code_postal` varchar(20) DEFAULT NULL,
  `adresse` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `addresses_fornisseur`
--

INSERT INTO `addresses_fornisseur` (`id`, `station_id`, `user_id`, `fornisseur_id`, `type`, `pays`, `region`, `code_postal`, `adresse`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 2, 'adresse_fac', 'France', 'Occitanie', '31000', '654 Place du Capitole, Toulouse', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(2, 1, 1, 2, 'adresse_li', 'France', 'Occitanie', '31001', '789 Avenue Jean Jaurès, Toulouse', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(3, 1, 1, 3, 'adresse_fac', 'France', 'Occitanie', '31000', '654 Place du Capitole, Toulouse', '2025-10-07 05:38:24', '2025-10-07 05:38:24'),
(6, 8, 4, 5, 'adresse_fac', 'France', 'Occitanie', '31000', '654 Place du Capitole, Toulouse', '2025-10-08 08:06:17', '2025-10-08 08:06:17'),
(16, 8, 4, 4, 'adresse_fac', 'FR', 'Occitanie', '31000', '654 Place du Capitole, Toulouse', '2025-10-08 16:14:14', '2025-10-08 16:14:14'),
(18, 8, 4, 7, 'adresse_fac', 'FR', 'Île-de-France', '54', '123 Rue de la Paix, Paris', '2025-10-09 10:25:49', '2025-10-09 10:25:49'),
(35, 8, 4, 6, 'adresse_fac', 'FR', 'Île-de-France', '565', '123 Rue de la Paix, Paris', '2025-10-10 15:04:11', '2025-10-10 15:04:11'),
(36, 8, 4, 6, 'adresse_fac', 'BE', 'Wallonie', '565', 'RUE', '2025-10-10 15:04:11', '2025-10-10 15:04:11'),
(37, 8, 4, 22, 'adresse_fac', 'FR', 'Île-de-France', '254', '123 Rue de la Paix, Paris', '2025-10-13 08:26:25', '2025-10-13 08:26:25'),
(38, 8, 4, 8, 'adresse_fac', 'FR', 'Île-de-France', '31000', '123 Rue de la Paix, Paris', '2025-10-13 14:03:56', '2025-10-13 14:03:56'),
(39, 8, 4, 23, 'adresse_fac', 'FR', 'Île-de-France', '85', '123 Rue de la Paix, Paris', '2025-10-13 14:53:23', '2025-10-13 14:53:23'),
(40, 11, 6, 37, 'adresse_fac', 'FR', 'Île-de-France', 'tt', 'ezr', '2025-10-16 14:08:42', '2025-10-16 14:08:42'),
(42, 8, 4, 67, 'adresse_fac', 'FR', 'Île-de-France', '254', 'manzeh 5 devant mosqué, manzah', '2025-11-24 10:51:56', '2025-11-24 10:51:56'),
(45, 8, 4, 78, 'adresse_li', 'FR', 'Île-de-France', '254', '123 Rue de la Paix, Paris', '2025-11-24 15:46:34', '2025-11-24 15:46:34'),
(46, 8, 4, 80, 'adresse_fac', 'FR', 'Île-de-France', '55', '123 Rue de la Paix, Paris', '2025-11-24 15:50:43', '2025-11-24 15:50:43');

-- --------------------------------------------------------

--
-- Structure de la table `email_fornisseur`
--

CREATE TABLE `email_fornisseur` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `fornisseur_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `email_fornisseur`
--

INSERT INTO `email_fornisseur` (`id`, `user_id`, `fornisseur_id`, `station_id`, `email`, `created_at`, `updated_at`) VALUES
(1, 1, 2, 1, 'contact@entreprise-abc.com', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(2, 1, 2, 1, 'comptabilite@entreprise-abc.com', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(3, 1, 2, 1, 'direction@entreprise-abc.com', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(4, 1, 3, 1, 'contact@entreprise-abc.com', '2025-10-07 05:38:24', '2025-10-07 05:38:24'),
(11, 4, 5, 8, 'contact@entreprise-abc.com', '2025-10-08 08:06:17', '2025-10-08 08:06:17'),
(12, 4, 5, 8, 'comptabilite@entreprise-abc.com', '2025-10-08 08:06:17', '2025-10-08 08:06:17'),
(13, 4, 5, 8, 'direction@entreprise-abc.com', '2025-10-08 08:06:17', '2025-10-08 08:06:17'),
(21, 4, 9, 8, 'mouna@gmail.com', '2025-10-08 09:01:42', '2025-10-08 09:01:42'),
(22, 4, 10, 8, 'mouna@gmail.com', '2025-10-08 09:01:57', '2025-10-08 09:01:57'),
(23, 4, 11, 8, 'mouna@gmail.com', '2025-10-08 09:02:01', '2025-10-08 09:02:01'),
(24, 4, 12, 8, 'mouna@gmail.com', '2025-10-08 09:02:09', '2025-10-08 09:02:09'),
(34, 4, 4, 8, 'contact@entreprise-abc.com', '2025-10-08 16:14:14', '2025-10-08 16:14:14'),
(35, 4, 4, 8, 'comptabilite@entreprise-abc.com', '2025-10-08 16:14:14', '2025-10-08 16:14:14'),
(36, 4, 4, 8, 'direction@entreprise-abc.com', '2025-10-08 16:14:14', '2025-10-08 16:14:14'),
(38, 4, 14, 8, 'mohamad@gmail.com', '2025-10-09 08:29:41', '2025-10-09 08:29:41'),
(43, 4, 7, 8, 'mouna@gmail.com', '2025-10-09 10:25:49', '2025-10-09 10:25:49'),
(44, 4, 13, 8, 'mohamed@gmail.com', '2025-10-09 10:26:45', '2025-10-09 10:26:45'),
(57, 4, 6, 8, 'netadvisor@gmail.com', '2025-10-10 15:04:11', '2025-10-10 15:04:11'),
(90, 4, 18, 8, 'mohamed@gmail.com', '2025-10-10 15:17:49', '2025-10-10 15:17:49'),
(91, 4, 17, 8, 'mohamed@gmail.com', '2025-10-13 08:19:00', '2025-10-13 08:19:00'),
(94, 4, 22, 8, 'mohamed@gmail.com', '2025-10-13 08:26:25', '2025-10-13 08:26:25'),
(95, 4, 20, 8, 'mohamed@gmail.com', '2025-10-13 08:26:57', '2025-10-13 08:26:57'),
(96, 4, 21, 8, 'med@gmail.com', '2025-10-13 08:35:11', '2025-10-13 08:35:11'),
(97, 4, 19, 8, 'med@gmail.com', '2025-10-13 08:35:28', '2025-10-13 08:35:28'),
(99, 4, 16, 8, 'mohamed@gmail.com', '2025-10-13 08:43:15', '2025-10-13 08:43:15'),
(100, 4, 15, 8, 'mouna@gmail.com', '2025-10-13 08:43:33', '2025-10-13 08:43:33'),
(101, 4, 24, 8, 'mohamed@gmail.com', '2025-10-13 08:53:29', '2025-10-13 08:53:29'),
(103, 4, 8, 8, 'salma@gmail.com', '2025-10-13 14:03:56', '2025-10-13 14:03:56'),
(104, 4, 23, 8, 'mohamed@gmail.com.fr', '2025-10-13 14:53:23', '2025-10-13 14:53:23'),
(106, 4, 25, 8, 'mouna@gmail.com', '2025-10-14 10:03:05', '2025-10-14 10:03:05'),
(107, 6, 41, 11, 'anisawadni80@gmail.com', '2025-10-16 14:35:19', '2025-10-16 14:35:19'),
(108, 4, 44, 8, 'mohamed@gmail.com', '2025-10-17 16:36:41', '2025-10-17 16:36:41'),
(112, 4, 67, 8, 'mohamed@gmail.com', '2025-11-24 10:51:56', '2025-11-24 10:51:56'),
(113, 4, 78, 8, 'mohamed@gmail.com', '2025-11-24 15:46:34', '2025-11-24 15:46:34'),
(114, 4, 80, 8, 'mohamed@gmail.com', '2025-11-24 15:50:43', '2025-11-24 15:50:43');

-- --------------------------------------------------------

--
-- Structure de la table `fornisseurs`
--

CREATE TABLE `fornisseurs` (
  `id` int(11) NOT NULL,
  `civilite` enum('avant','apres') NOT NULL,
  `nom_entreprise` varchar(255) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `identifiant_unique` varchar(300) DEFAULT NULL,
  `is_archive` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `numero_identification_fiscale` varchar(50) DEFAULT NULL,
  `site_web` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `fornisseurs`
--

INSERT INTO `fornisseurs` (`id`, `civilite`, `nom_entreprise`, `station_id`, `user_id`, `identifiant_unique`, `is_archive`, `created_at`, `updated_at`, `numero_identification_fiscale`, `site_web`) VALUES
(1, '', 'Jean Dupont SARL', 1, 1, 'FOUR001', 1, '2025-10-07 05:27:08', '2025-10-08 08:00:45', NULL, NULL),
(2, '', 'Entreprise ABC SARL', 1, 1, 'FOUR001', 0, '2025-10-07 05:28:13', '2025-10-07 05:28:13', NULL, NULL),
(3, '', 'Entreprise ABC SARL', 1, 1, 'FOUR001', 0, '2025-10-07 05:38:24', '2025-10-07 05:38:24', 'FR12345678901', 'https://www.entreprise-abc.com'),
(4, 'avant', 'Entreprise ABC SARL', 8, 4, 'FOUR001', 0, '2025-10-07 08:33:06', '2025-10-08 16:14:14', 'FR12345678901', 'https://www.entreprise-abc.com'),
(5, 'avant', 'Entreprise ABC SARL', 8, 4, 'FOUR001', 1, '2025-10-07 08:48:40', '2025-10-08 08:06:48', 'FR12345678901', 'https://www.entreprise-abc.com'),
(6, 'apres', 'NetAdvisor', 8, 4, 'ML-1425', 0, '2025-10-08 08:08:05', '2025-10-10 15:04:11', 'FR12345678901', NULL),
(7, 'avant', 'entreprice SC SARL', 8, 4, 'MOUNA', 0, '2025-10-08 08:11:25', '2025-10-09 10:25:49', 'FR12345678901', NULL),
(8, 'avant', 'Entreprise AES SARL', 8, 4, 'salma', 1, '2025-10-08 08:56:20', '2025-10-13 14:03:56', 'F-36', NULL),
(9, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-08 09:01:42', '2025-10-09 10:12:07', 'F-14795', 'WWW.IAS.io'),
(10, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 1, '2025-10-08 09:01:57', '2025-10-08 10:56:32', 'F-14795', 'WWW.IAS.io'),
(11, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-08 09:02:01', '2025-10-08 09:02:01', 'F-14795', 'WWW.IAS.io'),
(12, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-08 09:02:09', '2025-10-08 09:02:09', 'F-14795', 'WWW.IAS.io'),
(13, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-08 09:08:31', '2025-10-09 10:26:45', 'FR-5245', NULL),
(14, 'avant', 'Entreprise RAS SARL', 8, 4, 'Mohamad', 1, '2025-10-08 09:15:49', '2025-10-09 08:29:41', 'F-596536', NULL),
(15, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-10 09:35:22', '2025-10-13 08:43:33', '479512587', NULL),
(16, 'avant', 'entreprice SC SARL', 8, 4, 'MOUNA', 0, '2025-10-10 09:35:22', '2025-10-13 08:43:15', '252645147', NULL),
(17, 'apres', 'NetAdvisor', 8, 4, 'ML-1425', 1, '2025-10-10 09:35:22', '2025-10-13 14:09:12', '234567890', NULL),
(18, 'avant', 'Entreprise ABC SARL', 8, 4, 'FOUR001', 0, '2025-10-10 09:35:22', '2025-10-10 15:17:49', '345678901', NULL),
(19, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-10 09:35:22', '2025-10-13 08:35:28', '524514587', NULL),
(20, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-10 09:37:45', '2025-10-13 08:26:57', '524514587', NULL),
(21, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-10 09:37:45', '2025-10-13 08:35:11', '479512587', NULL),
(22, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 1, '2025-10-10 09:41:37', '2025-10-15 14:10:23', '524514587', NULL),
(23, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 1, '2025-10-10 09:41:37', '2025-10-15 14:10:32', '479512587', NULL),
(24, 'avant', 'entreprise DC ', 8, 4, 'dsc', 1, '2025-10-10 14:31:55', '2025-10-15 14:10:27', 'LM-45', NULL),
(25, 'apres', 'entreprise IAS SARL', 8, 4, 'mouna', 1, '2025-10-13 09:01:49', '2025-10-15 14:10:09', 'LM-45', NULL),
(26, 'avant', 'dsc', 8, 4, 'dsc', 1, '2025-10-13 14:04:08', '2025-10-15 14:09:58', 'sdc', NULL),
(27, 'avant', 'qdsfdsfsdf', 8, 4, 'dsc', 1, '2025-10-13 14:12:12', '2025-10-15 14:10:05', 'sdfsdfsfdsfd', NULL),
(28, 'avant', 'tyut', 11, 6, 'test', 0, '2025-10-14 11:38:59', '2025-10-16 10:19:48', '7458', NULL),
(29, 'avant', 'entreprise IAS SARL', 8, 4, 'dsc', 1, '2025-10-15 10:07:00', '2025-10-15 14:10:02', 'sdc', NULL),
(30, 'avant', 'xx', 8, 4, 'mohamed', 0, '2025-10-16 07:52:27', '2025-10-16 07:52:27', 'xxx', NULL),
(31, 'avant', 'XXX', 8, 4, 'mohamed', 0, '2025-10-16 08:01:09', '2025-10-16 08:01:09', 'XXX-452', NULL),
(32, 'avant', 'xxxx', 8, 4, 'mohamed', 0, '2025-10-16 08:07:46', '2025-10-16 08:07:46', 'xxxx-1254', NULL),
(33, 'avant', 'xx', 8, 4, 'mohamed', 0, '2025-10-16 08:10:31', '2025-10-16 08:10:31', 'sdc', NULL),
(34, 'avant', 'dcdcdcd', 8, 4, 'mouna', 0, '2025-10-16 08:14:32', '2025-10-16 08:14:32', 'DC-25', NULL),
(35, 'avant', 'ddddd', 8, 4, 'mohamed', 0, '2025-10-16 08:20:54', '2025-10-17 16:35:07', 'xxx', NULL),
(36, 'avant', 'dz', 11, 6, 'jyg', 0, '2025-10-16 14:08:12', '2025-10-16 14:08:12', '8z', NULL),
(37, 'avant', 'bghjv', 11, 6, 'jyg', 0, '2025-10-16 14:08:42', '2025-10-16 14:08:42', '8z', NULL),
(38, 'avant', 'fr', 11, 6, 'jyg', 0, '2025-10-16 14:09:10', '2025-10-16 14:09:10', '8z', NULL),
(39, 'apres', 'ui', 11, 6, 'jkh', 0, '2025-10-16 14:09:25', '2025-10-16 14:09:25', 'jk', NULL),
(40, 'avant', 'jnh', 11, 6, 'huj', 0, '2025-10-16 14:11:29', '2025-10-16 14:11:29', 'uhj', NULL),
(41, 'avant', 'kkjio', 11, 6, 'jyg', 1, '2025-10-16 14:11:54', '2025-11-05 09:17:22', 'ji', NULL),
(42, 'avant', 'jki', 11, 6, 'ji', 1, '2025-10-16 14:18:31', '2025-10-16 14:34:44', 'uh', NULL),
(43, 'avant', 'ezsdjii', 11, 6, 'ez', 0, '2025-10-16 15:17:07', '2025-10-21 08:06:03', 'zerg', NULL),
(44, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-17 10:13:34', '2025-10-17 16:36:41', '479512587', NULL),
(45, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-17 10:13:34', '2025-10-17 16:34:39', '524514587', NULL),
(46, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-17 10:14:15', '2025-10-17 10:14:15', '479512587', NULL),
(47, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-17 10:14:15', '2025-10-17 10:14:15', '524514587', NULL),
(48, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-17 10:15:09', '2025-10-17 10:15:09', '524514587', NULL),
(49, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-17 10:15:09', '2025-10-17 10:15:09', '479512587', NULL),
(50, 'avant', 'entreprise IAS SARL', 8, 4, 'mohamed', 0, '2025-10-20 15:17:37', '2025-10-20 15:17:37', 'sdc', NULL),
(51, 'avant', 'anis awadni test', 8, 4, 'anis awadni test', 0, '2025-10-20 15:17:59', '2025-10-20 15:17:59', '11070490', NULL),
(52, 'avant', 'mouna', 8, 4, 'gfrqsqs', 0, '2025-10-20 15:23:56', '2025-10-20 15:23:56', '1107045555', NULL),
(53, 'avant', 'entreprise SAM', 8, 4, 'mohamed', 0, '2025-10-20 16:12:54', '2025-10-20 16:12:54', 'LM-454', NULL),
(54, 'avant', 'entreprise SAR', 8, 4, 'mouna', 0, '2025-10-20 16:15:26', '2025-10-20 16:15:26', 'xxx-656', NULL),
(55, 'avant', 'fghjteyj', 11, 6, 'hrfh', 0, '2025-10-21 13:31:15', '2025-10-21 13:31:15', '65484', NULL),
(56, 'avant', 'shysrth', 11, 6, 'tryrt', 0, '2025-10-21 13:31:25', '2025-10-21 13:31:25', 'rtyrty5', NULL),
(57, 'avant', 'rtyezr', 11, 6, 'iopm^ùpo', 0, '2025-10-21 13:31:35', '2025-10-24 10:24:15', '65845', NULL),
(58, 'avant', 'test', 11, 6, 'dsxf', 0, '2025-10-23 10:17:55', '2025-10-24 09:37:25', 'dfg', NULL),
(59, 'apres', 'entreprise IAS SARL', 8, 4, 'v cx', 0, '2025-10-24 09:45:00', '2025-10-24 09:45:00', 'sdc', NULL),
(60, 'avant', 'entreprise IAS SARL', 8, 4, 'mohamed', 0, '2025-10-24 16:21:19', '2025-10-24 16:21:19', 'sdc', NULL),
(61, 'avant', 'anis awadni test', 8, 4, '15', 0, '2025-10-24 16:21:41', '2025-10-24 16:21:41', '1122336655', NULL),
(62, 'avant', 'neji mkawer', 8, 4, 'anis awadni', 0, '2025-10-27 15:39:03', '2025-10-27 15:39:03', '11058774', NULL),
(63, 'avant', 'dfgdg', 11, 6, 'fcgdcf', 0, '2025-10-28 13:28:41', '2025-10-30 11:21:18', 'dxgdfg', NULL),
(64, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-31 14:13:32', '2025-10-31 14:13:32', '479512587', NULL),
(65, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-31 14:13:32', '2025-10-31 14:13:32', '524514587', NULL),
(66, 'avant', 'entreprise PES SARL', 8, 4, 'mohamed', 0, '2025-10-31 14:13:49', '2025-10-31 14:13:49', '524514587', NULL),
(67, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-10-31 14:13:49', '2025-11-24 10:51:56', '479512587', NULL),
(68, 'avant', 'entreprise IAS SARL', 11, 6, 'mouna', 0, '2025-10-31 14:15:57', '2025-10-31 14:15:57', '479512587', NULL),
(69, 'avant', 'entreprise PES SARL', 11, 6, 'mohamed', 0, '2025-10-31 14:15:57', '2025-10-31 14:15:57', '524514587', NULL),
(70, 'avant', 'entreprise PES SARL', 11, 6, 'mohamed', 1, '2025-11-03 09:25:26', '2025-11-03 09:40:03', '524514587', NULL),
(71, 'avant', 'entreprise IAS SARL', 11, 6, 'mouna', 1, '2025-11-03 09:25:26', '2025-11-03 16:12:42', '479512587', NULL),
(72, 'avant', 'ast', 11, 6, 'popa', 1, '2025-11-03 11:17:34', '2025-11-03 14:35:37', '8z', NULL),
(73, 'avant', 'zer', 11, 6, 'zer', 0, '2025-11-03 14:44:16', '2025-11-03 14:44:41', 'rez', NULL),
(74, 'avant', 'entreprise IAS SARL', 11, 6, 'mouna', 0, '2025-11-05 16:46:17', '2025-11-05 16:46:17', '479512587', NULL),
(75, 'avant', 'entreprise PES SARL', 11, 6, 'mohamed', 0, '2025-11-05 16:46:17', '2025-11-05 16:46:17', '524514587', NULL),
(76, 'avant', 'dsc', 8, 4, 'mouna', 0, '2025-11-21 17:00:38', '2025-11-24 15:48:10', 'xxx', NULL),
(77, 'apres', 'entreprise IAS SARL', 8, 4, 'mohamed', 0, '2025-11-21 17:01:36', '2025-11-24 13:39:40', 'LD-56', NULL),
(78, 'avant', 'entreprise IAS SARL', 8, 4, 'mohamed', 0, '2025-11-21 17:02:14', '2025-11-24 15:46:34', 'sdc', NULL),
(79, 'apres', 'entreprise IAS SARL', 8, 4, 'mohamed', 0, '2025-11-21 17:02:42', '2025-11-21 17:02:42', 'LM-45', NULL),
(80, 'avant', 'entreprise IAS SARL', 8, 4, 'mouna', 0, '2025-11-24 08:19:45', '2025-11-24 15:50:43', 'LM-45', NULL),
(81, 'avant', 'entreprise IAS SARL', 8, 4, 'mohamed', 0, '2025-11-25 13:15:01', '2025-11-25 13:15:01', 'sdc', NULL),
(82, 'avant', 'gfdh', 11, 6, 'dfhg', 1, '2025-11-27 08:32:07', '2025-11-28 14:57:06', 'dfh', NULL),
(83, 'avant', 'entreprise1', 8, 4, 'client7', 0, '2025-12-12 13:06:07', '2025-12-12 13:06:07', 'LM-45', NULL),
(84, 'avant', 'entreprise2', 8, 4, 'mouna', 0, '2025-12-12 13:08:43', '2025-12-12 13:08:43', 'LM-45', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `information_suplimentaires_fornisseur`
--

CREATE TABLE `information_suplimentaires_fornisseur` (
  `id` int(11) NOT NULL,
  `encours_atorise` varchar(255) NOT NULL,
  `prix_id` int(11) NOT NULL,
  `type_date` enum('jours','mois','annee') NOT NULL,
  `nb_date` int(11) NOT NULL,
  `fornisseur_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `information_suplimentaires_fornisseur`
--

INSERT INTO `information_suplimentaires_fornisseur` (`id`, `encours_atorise`, `prix_id`, `type_date`, `nb_date`, `fornisseur_id`, `station_id`, `user_id`, `created_at`, `updated_at`) VALUES
(1, '75000', 2, 'mois', 2, 2, 1, 1, '2025-10-07 05:28:13', '2025-10-07 05:28:13');

-- --------------------------------------------------------

--
-- Structure de la table `telephone_fornisseurs`
--

CREATE TABLE `telephone_fornisseurs` (
  `id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `fornisseur_id` int(11) NOT NULL,
  `type` enum('fixe','mobile','whatsapp') NOT NULL,
  `num_tel` varchar(30) NOT NULL,
  `code_pays` varchar(10) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `telephone_fornisseurs`
--

INSERT INTO `telephone_fornisseurs` (`id`, `station_id`, `user_id`, `fornisseur_id`, `type`, `num_tel`, `code_pays`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 2, 'fixe', '0145678901', '+33', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(2, 1, 1, 2, 'mobile', '0612345678', '+33', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(3, 1, 1, 2, 'whatsapp', '0612345678', '+33', '2025-10-07 05:28:13', '2025-10-07 05:28:13'),
(4, 1, 1, 3, 'fixe', '0145678901', '+33', '2025-10-07 05:38:24', '2025-10-07 05:38:24'),
(9, 8, 4, 5, 'fixe', '0145678901', '+33', '2025-10-08 08:06:17', '2025-10-08 08:06:17'),
(10, 8, 4, 5, 'mobile', '0612345678', '+33', '2025-10-08 08:06:17', '2025-10-08 08:06:17'),
(17, 8, 4, 4, 'fixe', '0145678901', '+33', '2025-10-08 16:14:14', '2025-10-08 16:14:14'),
(18, 8, 4, 4, 'mobile', '20145478', '+216', '2025-10-08 16:14:14', '2025-10-08 16:14:14'),
(24, 8, 4, 7, 'mobile', '22111444', '+216', '2025-10-09 10:25:49', '2025-10-09 10:25:49'),
(25, 8, 4, 7, 'mobile', '74111222', '+216', '2025-10-09 10:25:49', '2025-10-09 10:25:49'),
(52, 8, 4, 6, 'mobile', '22111444', '+216', '2025-10-10 15:04:11', '2025-10-10 15:04:11'),
(81, 8, 4, 18, 'mobile', '145678901', '+330', '2025-10-10 15:17:49', '2025-10-10 15:17:49'),
(82, 8, 4, 17, 'mobile', '22111444', '+216', '2025-10-13 08:19:00', '2025-10-13 08:19:00'),
(86, 8, 4, 22, 'mobile', '22111444', '+216', '2025-10-13 08:26:25', '2025-10-13 08:26:25'),
(87, 8, 4, 21, 'fixe', '21622456852', '+216', '2025-10-13 08:35:11', '2025-10-13 08:35:11'),
(89, 8, 4, 16, 'mobile', '22111444', '+216', '2025-10-13 08:43:15', '2025-10-13 08:43:15'),
(90, 8, 4, 16, 'mobile', '74111222', '+216', '2025-10-13 08:43:15', '2025-10-13 08:43:15'),
(91, 8, 4, 15, 'fixe', '21622456852', '+216', '2025-10-13 08:43:33', '2025-10-13 08:43:33'),
(92, 8, 4, 24, 'mobile', '22111444', '+216', '2025-10-13 08:53:29', '2025-10-13 08:53:29'),
(93, 8, 4, 8, 'mobile', '22111444', '+216', '2025-10-13 14:03:56', '2025-10-13 14:03:56'),
(97, 8, 4, 23, 'fixe', '21622456852', '+216', '2025-10-13 14:53:23', '2025-10-13 14:53:23'),
(98, 8, 4, 26, 'mobile', '22111444', '+216', '2025-10-14 08:53:23', '2025-10-14 08:53:23'),
(99, 8, 4, 26, 'whatsapp', '22111444', '+216', '2025-10-14 08:53:23', '2025-10-14 08:53:23'),
(101, 8, 4, 25, 'mobile', '22145896', '+216', '2025-10-14 10:03:05', '2025-10-14 10:03:05'),
(102, 8, 4, 25, 'mobile', '20458741', '+216', '2025-10-14 10:03:05', '2025-10-14 10:03:05'),
(104, 8, 4, 29, 'mobile', '22111444', '+216', '2025-10-15 10:07:20', '2025-10-15 10:07:20'),
(105, 11, 6, 37, 'mobile', '52145262', '+216', '2025-10-16 14:08:42', '2025-10-16 14:08:42'),
(106, 11, 6, 38, 'mobile', '20145236', '+216', '2025-10-16 14:09:10', '2025-10-16 14:09:10'),
(108, 8, 4, 46, 'fixe', '21622456852', '+216', '2025-10-17 10:14:15', '2025-10-17 10:14:15'),
(109, 8, 4, 49, 'fixe', '21622456852', '+216', '2025-10-17 10:15:09', '2025-10-17 10:15:09'),
(112, 8, 4, 44, 'fixe', '21622456852', '+216', '2025-10-17 16:36:41', '2025-10-17 16:36:41'),
(113, 8, 4, 64, 'fixe', '21622456852', '+216', '2025-10-31 14:13:32', '2025-10-31 14:13:32'),
(115, 11, 6, 68, 'fixe', '21622456852', '+216', '2025-10-31 14:15:57', '2025-10-31 14:15:57'),
(116, 11, 6, 71, 'fixe', '21622456852', '+216', '2025-11-03 09:25:26', '2025-11-03 09:25:26'),
(117, 11, 6, 73, 'mobile', '23559888', '+216', '2025-11-03 14:44:41', '2025-11-03 14:44:41'),
(118, 11, 6, 74, 'fixe', '21622456852', '+216', '2025-11-05 16:46:17', '2025-11-05 16:46:17'),
(125, 8, 4, 67, 'fixe', '20111444', '+216', '2025-11-24 10:51:56', '2025-11-24 10:51:56'),
(126, 8, 4, 67, 'mobile', '22111444', '+216', '2025-11-24 10:51:56', '2025-11-24 10:51:56'),
(128, 8, 4, 78, 'mobile', '22111444', '+216', '2025-11-24 15:46:34', '2025-11-24 15:46:34'),
(130, 8, 4, 76, 'mobile', '22111449', '+216', '2025-11-24 15:48:10', '2025-11-24 15:48:10'),
(131, 8, 4, 80, 'mobile', '22111444', '+216', '2025-11-24 15:50:43', '2025-11-24 15:50:43');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `addresses_fornisseur`
--
ALTER TABLE `addresses_fornisseur`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_fornisseur_id` (`fornisseur_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_station_id` (`station_id`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_pays` (`pays`),
  ADD KEY `idx_region` (`region`);

--
-- Index pour la table `email_fornisseur`
--
ALTER TABLE `email_fornisseur`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_fornisseur_id` (`fornisseur_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_station_id` (`station_id`),
  ADD KEY `idx_email` (`email`);

--
-- Index pour la table `fornisseurs`
--
ALTER TABLE `fornisseurs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_station_id` (`station_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_is_archive` (`is_archive`),
  ADD KEY `idx_identifiant_unique` (`identifiant_unique`),
  ADD KEY `idx_nom_entreprise` (`nom_entreprise`),
  ADD KEY `idx_numero_identification_fiscale` (`numero_identification_fiscale`),
  ADD KEY `idx_site_web` (`site_web`);

--
-- Index pour la table `information_suplimentaires_fornisseur`
--
ALTER TABLE `information_suplimentaires_fornisseur`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_fornisseur_id` (`fornisseur_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_station_id` (`station_id`),
  ADD KEY `idx_prix_id` (`prix_id`),
  ADD KEY `idx_type_date` (`type_date`);

--
-- Index pour la table `telephone_fornisseurs`
--
ALTER TABLE `telephone_fornisseurs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_fornisseur_id` (`fornisseur_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_station_id` (`station_id`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_num_tel` (`num_tel`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `addresses_fornisseur`
--
ALTER TABLE `addresses_fornisseur`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT pour la table `email_fornisseur`
--
ALTER TABLE `email_fornisseur`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=115;

--
-- AUTO_INCREMENT pour la table `fornisseurs`
--
ALTER TABLE `fornisseurs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=85;

--
-- AUTO_INCREMENT pour la table `information_suplimentaires_fornisseur`
--
ALTER TABLE `information_suplimentaires_fornisseur`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `telephone_fornisseurs`
--
ALTER TABLE `telephone_fornisseurs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=132;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `addresses_fornisseur`
--
ALTER TABLE `addresses_fornisseur`
  ADD CONSTRAINT `addresses_fornisseur_ibfk_1` FOREIGN KEY (`fornisseur_id`) REFERENCES `fornisseurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `email_fornisseur`
--
ALTER TABLE `email_fornisseur`
  ADD CONSTRAINT `email_fornisseur_ibfk_1` FOREIGN KEY (`fornisseur_id`) REFERENCES `fornisseurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `information_suplimentaires_fornisseur`
--
ALTER TABLE `information_suplimentaires_fornisseur`
  ADD CONSTRAINT `information_suplimentaires_fornisseur_ibfk_1` FOREIGN KEY (`fornisseur_id`) REFERENCES `fornisseurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `telephone_fornisseurs`
--
ALTER TABLE `telephone_fornisseurs`
  ADD CONSTRAINT `telephone_fornisseurs_ibfk_1` FOREIGN KEY (`fornisseur_id`) REFERENCES `fornisseurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
