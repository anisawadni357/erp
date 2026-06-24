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
-- Base de données : `erp_product`
--

-- --------------------------------------------------------

--
-- Structure de la table `entrepots`
--

CREATE TABLE `entrepots` (
  `id` int(11) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `adresse` text NOT NULL,
  `ville` varchar(100) NOT NULL,
  `code_postal` varchar(20) NOT NULL,
  `pays` varchar(100) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `entrepots`
--

INSERT INTO `entrepots` (`id`, `nom`, `adresse`, `ville`, `code_postal`, `pays`, `client_id`, `station_id`, `created_at`, `updated_at`) VALUES
(1, 'Entrepôt Principal', '123 Rue de la Logistique, Zone Industrielle', 'Paris', '75001', 'France', 1, 1, '2025-10-15 09:10:04', '2025-10-15 09:10:04');

-- --------------------------------------------------------

--
-- Structure de la table `information_logistique`
--

CREATE TABLE `information_logistique` (
  `id` int(11) NOT NULL,
  `entrepot_id` int(11) NOT NULL,
  `minimum` int(11) DEFAULT NULL,
  `maximum` int(11) DEFAULT NULL,
  `is_active_alert` tinyint(1) NOT NULL DEFAULT 0,
  `product_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `information_logistique`
--

INSERT INTO `information_logistique` (`id`, `entrepot_id`, `minimum`, `maximum`, `is_active_alert`, `product_id`, `client_id`, `station_id`, `created_at`, `updated_at`) VALUES
(3, 1, 5, 100, 1, 2, 1, 1, '2025-09-29 08:03:11', '2025-09-29 08:03:11'),
(4, 2, 2, 50, 0, 2, 1, 1, '2025-09-29 08:03:11', '2025-09-29 08:03:11'),
(5, 1, 5, 100, 1, 3, 1, 1, '2025-09-29 08:49:44', '2025-09-29 08:49:44'),
(6, 1, 5, 100, 1, 4, 1, 1, '2025-09-30 07:34:01', '2025-09-30 07:34:01'),
(10, 1, 5, 100, 1, 7, 6, 11, '2025-10-01 08:18:49', '2025-10-01 08:18:49'),
(11, 1, 5, 100, 1, 8, 6, 11, '2025-10-01 08:23:54', '2025-10-01 08:23:54'),
(12, 1, 5, 100, 1, 10, 6, 11, '2025-10-01 10:29:30', '2025-10-01 10:29:30'),
(14, 2, 0, 0, 0, 22, 6, 11, '2025-10-07 15:28:20', '2025-10-07 15:28:20'),
(16, 2, 0, 0, 0, 23, 6, 11, '2025-10-07 15:33:45', '2025-10-07 15:33:45'),
(17, 2, 0, 0, 0, 27, 6, 11, '2025-10-10 11:46:37', '2025-10-10 11:46:37'),
(18, 2, 0, 0, 0, 28, 6, 11, '2025-10-10 14:26:29', '2025-10-10 14:26:29'),
(20, 2, 4, 13, 0, 20, 6, 11, '2025-10-13 13:48:33', '2025-10-13 13:48:33'),
(22, 2, 0, 0, 0, 30, 6, 11, '2025-10-15 09:47:39', '2025-10-15 09:47:39'),
(23, 2, 0, 0, 0, 31, 6, 11, '2025-10-15 15:51:59', '2025-10-15 15:51:59'),
(34, 2, 0, 0, 0, 33, 6, 11, '2025-10-20 11:23:49', '2025-10-20 11:23:49'),
(47, 2, 0, 0, 0, 1, 4, 8, '2025-10-21 11:52:48', '2025-10-21 11:52:48'),
(50, 2, 0, 0, 0, 5, 4, 8, '2025-10-21 11:57:28', '2025-10-21 11:57:28'),
(52, 2, 0, 0, 0, 39, 6, 11, '2025-10-21 15:06:51', '2025-10-21 15:06:51'),
(59, 2, 0, 0, 0, 42, 6, 11, '2025-10-23 09:51:13', '2025-10-23 09:51:13'),
(63, 2, 0, 0, 0, 41, 6, 11, '2025-10-24 10:23:18', '2025-10-24 10:23:18'),
(64, 2, 0, 0, 0, 40, 6, 11, '2025-10-24 10:26:44', '2025-10-24 10:26:44'),
(65, 2, 0, 0, 0, 44, 6, 11, '2025-10-24 10:28:12', '2025-10-24 10:28:12'),
(69, 2, 0, 0, 0, 47, 6, 11, '2025-10-24 11:30:37', '2025-10-24 11:30:37'),
(70, 2, 0, 0, 0, 43, 6, 11, '2025-10-24 11:32:31', '2025-10-24 11:32:31'),
(74, 2, 0, 0, 0, 48, 6, 11, '2025-10-27 09:08:27', '2025-10-27 09:08:27'),
(77, 2, 0, 0, 0, 46, 6, 11, '2025-10-27 09:45:13', '2025-10-27 09:45:13'),
(78, 2, 0, 0, 0, 32, 6, 11, '2025-10-27 13:14:08', '2025-10-27 13:14:08'),
(79, 2, 0, 0, 0, 45, 6, 11, '2025-10-27 13:24:02', '2025-10-27 13:24:02'),
(80, 2, 0, 0, 0, 51, 6, 11, '2025-10-27 15:51:47', '2025-10-27 15:51:47'),
(81, 2, 0, 0, 0, 49, 6, 11, '2025-10-27 16:28:41', '2025-10-27 16:28:41'),
(87, 2, 0, 0, 0, 52, 6, 11, '2025-10-29 13:56:26', '2025-10-29 13:56:26'),
(88, 2, 0, 0, 0, 53, 6, 11, '2025-10-29 13:57:07', '2025-10-29 13:57:07'),
(89, 1, 5, 100, 1, 54, 1, 1, '2025-10-29 14:07:45', '2025-10-29 14:07:45'),
(90, 2, 2, 50, 0, 54, 1, 1, '2025-10-29 14:07:45', '2025-10-29 14:07:45'),
(93, 1, 5, 100, 1, 56, 1, 1, '2025-10-29 14:08:02', '2025-10-29 14:08:02'),
(94, 2, 2, 50, 0, 56, 1, 1, '2025-10-29 14:08:02', '2025-10-29 14:08:02'),
(95, 1, 5, 100, 1, 57, 1, 1, '2025-10-29 14:08:28', '2025-10-29 14:08:28'),
(96, 2, 2, 50, 0, 57, 1, 1, '2025-10-29 14:08:28', '2025-10-29 14:08:28'),
(100, 2, 0, 0, 0, 55, 6, 11, '2025-10-29 15:07:51', '2025-10-29 15:07:51'),
(111, 2, 0, 0, 0, 59, 6, 11, '2025-10-30 11:21:06', '2025-10-30 11:21:06'),
(112, 2, 0, 0, 0, 60, 6, 11, '2025-10-30 11:24:34', '2025-10-30 11:24:34'),
(113, 2, 0, 0, 0, 61, 6, 11, '2025-10-30 11:26:59', '2025-10-30 11:26:59'),
(116, 2, 0, 0, 0, 62, 6, 11, '2025-10-30 11:30:10', '2025-10-30 11:30:10'),
(120, 2, 0, 0, 0, 63, 6, 11, '2025-10-30 11:38:02', '2025-10-30 11:38:02'),
(121, 2, 0, 0, 0, 66, 6, 11, '2025-10-31 08:17:40', '2025-10-31 08:17:40'),
(122, 2, 0, 0, 0, 67, 6, 11, '2025-10-31 09:00:37', '2025-10-31 09:00:37'),
(124, 2, 0, 0, 0, 68, 6, 11, '2025-11-03 09:22:41', '2025-11-03 09:22:41'),
(126, 2, 0, 0, 0, 70, 6, 11, '2025-11-03 11:45:23', '2025-11-03 11:45:23'),
(127, 2, 0, 0, 0, 71, 6, 11, '2025-11-03 11:54:27', '2025-11-03 11:54:27'),
(128, 2, 0, 0, 0, 76, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(129, 2, 0, 0, 0, 77, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(130, 2, 0, 0, 0, 78, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(131, 2, 0, 0, 0, 79, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(132, 2, 0, 0, 0, 80, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(133, 2, 0, 0, 0, 81, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(134, 2, 0, 0, 0, 82, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(135, 2, 0, 0, 0, 83, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(136, 2, 0, 0, 0, 84, 6, 11, '2025-11-03 15:32:56', '2025-11-03 15:32:56'),
(137, 2, 0, 0, 0, 85, 6, 11, '2025-11-03 15:40:21', '2025-11-03 15:40:21'),
(142, 2, 0, 0, 0, 89, 6, 11, '2025-11-04 08:31:02', '2025-11-04 08:31:02'),
(144, 2, 0, 0, 0, 90, 6, 11, '2025-11-04 11:26:51', '2025-11-04 11:26:51'),
(146, 1, 5, 100, 1, 92, 1, 1, '2025-11-04 15:06:52', '2025-11-04 15:06:52'),
(147, 2, 2, 50, 0, 92, 1, 1, '2025-11-04 15:06:52', '2025-11-04 15:06:52'),
(149, 2, 0, 0, 0, 87, 6, 11, '2025-11-04 15:50:47', '2025-11-04 15:50:47'),
(151, 2, 0, 0, 0, 86, 6, 11, '2025-11-04 16:30:49', '2025-11-04 16:30:49'),
(152, 2, 0, 0, 0, 88, 6, 11, '2025-11-05 09:04:00', '2025-11-05 09:04:00'),
(154, 2, 0, 0, 0, 38, 6, 11, '2025-11-05 09:14:25', '2025-11-05 09:14:25'),
(156, 2, 0, 0, 0, 91, 6, 11, '2025-11-05 10:32:29', '2025-11-05 10:32:29'),
(157, 2, 0, 0, 0, 93, 6, 11, '2025-11-05 10:33:40', '2025-11-05 10:33:40'),
(158, 2, 0, 0, 0, 94, 6, 11, '2025-11-05 11:08:57', '2025-11-05 11:08:57'),
(159, 2, 0, 0, 0, 95, 6, 11, '2025-11-05 14:31:58', '2025-11-05 14:31:58'),
(161, 2, 0, 0, 0, 107, 6, 11, '2025-11-06 15:27:04', '2025-11-06 15:27:04'),
(163, 2, 4, 54, 0, 109, 6, 11, '2025-11-07 15:32:40', '2025-11-07 15:32:40'),
(164, 2, 0, 0, 0, 108, 6, 11, '2025-11-10 08:30:33', '2025-11-10 08:30:33'),
(166, 2, 0, 0, 0, 110, 6, 11, '2025-11-10 08:40:57', '2025-11-10 08:40:57'),
(167, 2, 0, 0, 0, 111, 6, 11, '2025-11-10 16:22:34', '2025-11-10 16:22:34'),
(168, 2, 0, 0, 0, 112, 6, 11, '2025-11-11 10:34:32', '2025-11-11 10:34:32'),
(171, 2, 0, 0, 0, 96, 6, 11, '2025-11-13 14:44:09', '2025-11-13 14:44:09'),
(173, 2, 0, 0, 0, 113, 6, 11, '2025-11-13 15:08:13', '2025-11-13 15:08:13'),
(174, 2, 0, 0, 0, 58, 7, 12, '2025-11-15 13:24:40', '2025-11-15 13:24:40'),
(175, 2, 4, 8, 0, 117, 6, 11, '2025-11-18 09:57:54', '2025-11-18 09:57:54'),
(178, 2, 0, 0, 0, 121, 6, 11, '2025-11-18 10:09:25', '2025-11-18 10:09:25'),
(179, 2, 1, 3, 0, 122, 6, 11, '2025-11-18 10:35:19', '2025-11-18 10:35:19'),
(184, 5, 1, 6, 0, 132, 6, 11, '2025-11-20 10:23:25', '2025-11-20 10:23:25'),
(185, 7, 1, 3, 0, 134, 6, 11, '2025-11-21 07:54:33', '2025-11-21 07:54:33'),
(186, 7, 1, 3, 0, 140, 6, 11, '2025-11-24 15:44:42', '2025-11-24 15:44:42'),
(187, 3, 2, 10, 0, 143, 6, 11, '2025-11-24 16:21:42', '2025-11-24 16:21:42'),
(196, 9, 1, 3, 0, 145, 6, 11, '2025-12-02 15:06:59', '2025-12-02 15:06:59'),
(197, 3, 2, 10, 0, 144, 6, 11, '2025-12-03 08:16:06', '2025-12-03 08:16:06'),
(198, 3, 2, 10, 0, 128, 6, 11, '2025-12-03 08:18:45', '2025-12-03 08:18:45'),
(199, 2, 0, 0, 0, 118, 6, 11, '2025-12-03 08:20:26', '2025-12-03 08:20:26'),
(203, 3, 5, 20, 0, 150, 6, 11, '2025-12-04 09:27:48', '2025-12-04 09:27:48'),
(210, 5, 3, 6, 0, 155, 4, 8, '2025-12-05 15:05:28', '2025-12-05 15:05:28'),
(212, 2, 1, 5, 0, 152, 4, 8, '2025-12-05 15:26:23', '2025-12-05 15:26:23'),
(218, 3, 1, 3, 0, 147, 6, 11, '2025-12-11 15:35:32', '2025-12-11 15:35:32'),
(220, 9, 2, 10, 0, 153, 6, 11, '2025-12-15 08:16:25', '2025-12-15 08:16:25'),
(222, 5, 1, 0, 0, 149, 6, 11, '2025-12-15 09:46:58', '2025-12-15 09:46:58');

-- --------------------------------------------------------

--
-- Structure de la table `liste_prix_product`
--

CREATE TABLE `liste_prix_product` (
  `id` int(11) NOT NULL,
  `prix_id` int(11) NOT NULL,
  `bascul_calcul` enum('prix_public','arbitraires') NOT NULL,
  `regles` enum('fixe','pourcentage') NOT NULL,
  `montant` decimal(10,2) NOT NULL,
  `result_ttc` decimal(10,2) DEFAULT NULL,
  `result_ht` decimal(10,2) DEFAULT NULL,
  `product_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `liste_prix_product`
--

INSERT INTO `liste_prix_product` (`id`, `prix_id`, `bascul_calcul`, `regles`, `montant`, `result_ttc`, `result_ht`, `product_id`, `client_id`, `station_id`, `created_at`, `updated_at`) VALUES
(3, 1, 'prix_public', 'fixe', '50.00', '949.99', '899.99', 2, 1, 1, '2025-09-29 08:03:11', '2025-09-29 08:03:11'),
(4, 2, 'arbitraires', 'pourcentage', '10.00', '989.99', '939.99', 2, 2, 1, '2025-09-29 08:03:11', '2025-09-29 08:03:11'),
(8, 1, 'arbitraires', 'fixe', '15.00', '18.00', '15.00', 13, 6, 11, '2025-10-01 16:14:54', '2025-10-01 16:14:54'),
(9, 1, 'arbitraires', 'pourcentage', '29.00', '34.80', '29.00', 12, 6, 11, '2025-10-03 08:56:16', '2025-10-03 08:56:16'),
(10, 1, 'arbitraires', 'fixe', '8.00', '9.60', '8.00', 14, 6, 11, '2025-10-03 09:05:54', '2025-10-03 09:05:54'),
(12, 1, 'arbitraires', 'fixe', '10.00', '12.00', '10.00', 19, 6, 11, '2025-10-06 10:12:57', '2025-10-06 10:12:57'),
(14, 1, 'arbitraires', 'pourcentage', '20.00', '24.00', '20.00', 21, 6, 11, '2025-10-06 13:48:01', '2025-10-06 13:48:01'),
(15, 1, 'prix_public', 'fixe', '126.00', '151.20', '126.00', 21, 6, 11, '2025-10-06 13:48:01', '2025-10-06 13:48:01'),
(16, 8, 'prix_public', 'fixe', '2.00', '2.40', '2.00', 6, 6, 11, '2025-10-07 09:22:44', '2025-10-07 09:22:44'),
(17, 1, 'prix_public', 'fixe', '5.00', '6.00', '5.00', 6, 6, 11, '2025-10-07 09:22:44', '2025-10-07 09:22:44'),
(18, 7, 'arbitraires', 'fixe', '6.00', '7.20', '6.00', 22, 6, 11, '2025-10-07 15:28:20', '2025-10-07 15:28:20'),
(21, 7, 'prix_public', 'fixe', '3.00', '3.60', '3.00', 23, 6, 11, '2025-10-07 15:33:45', '2025-10-07 15:33:45'),
(22, 6, 'prix_public', 'fixe', '55.00', '66.00', '55.00', 24, 6, 11, '2025-10-10 11:31:49', '2025-10-10 11:31:49'),
(23, 6, 'arbitraires', 'fixe', '49.00', '58.80', '49.00', 25, 6, 11, '2025-10-10 11:41:58', '2025-10-10 11:41:58'),
(24, 7, 'prix_public', 'fixe', '47.00', '56.40', '47.00', 26, 6, 11, '2025-10-10 11:45:32', '2025-10-10 11:45:32'),
(25, 6, 'prix_public', 'fixe', '5.00', '6.00', '5.00', 27, 6, 11, '2025-10-10 11:46:37', '2025-10-10 11:46:37'),
(26, 7, 'prix_public', 'fixe', '4.00', '4.80', '4.00', 28, 6, 11, '2025-10-10 14:26:29', '2025-10-10 14:26:29'),
(27, 7, 'arbitraires', 'pourcentage', '11.00', '13.20', '11.00', 20, 6, 11, '2025-10-13 13:48:33', '2025-10-13 13:48:33'),
(30, 7, 'prix_public', 'fixe', '10.00', '31.20', '26.00', 30, 6, 11, '2025-10-15 09:47:39', '2025-10-15 09:47:39'),
(31, 7, 'prix_public', 'fixe', '6356.00', '7627.20', '6356.00', 31, 6, 11, '2025-10-15 15:51:59', '2025-10-15 15:51:59'),
(42, 7, 'prix_public', 'fixe', '22.00', '26.40', '22.00', 33, 6, 11, '2025-10-20 11:23:49', '2025-10-20 11:23:49'),
(48, 6, 'prix_public', 'fixe', '4.00', '4.80', '4.00', 34, 6, 11, '2025-10-20 12:13:39', '2025-10-20 12:13:39'),
(56, 6, 'arbitraires', 'fixe', '4.00', '4.80', '4.00', 37, 6, 11, '2025-10-21 08:13:41', '2025-10-21 08:13:41'),
(60, 7, 'prix_public', 'fixe', '147.00', '176.40', '147.00', 35, 6, 11, '2025-10-21 08:23:33', '2025-10-21 08:23:33'),
(70, 6, 'arbitraires', 'fixe', '4.00', '4.80', '4.00', 36, 4, 8, '2025-10-21 11:46:35', '2025-10-21 11:46:35'),
(73, 1, 'prix_public', 'fixe', '50.00', '949.99', '899.99', 1, 4, 8, '2025-10-21 11:52:48', '2025-10-21 11:52:48'),
(74, 2, 'arbitraires', 'pourcentage', '10.00', '989.99', '939.99', 1, 4, 8, '2025-10-21 11:52:48', '2025-10-21 11:52:48'),
(79, 1, 'prix_public', 'fixe', '50.00', '949.99', '899.99', 5, 4, 8, '2025-10-21 11:57:28', '2025-10-21 11:57:28'),
(80, 2, 'arbitraires', 'pourcentage', '10.00', '989.99', '939.99', 5, 4, 8, '2025-10-21 11:57:28', '2025-10-21 11:57:28'),
(82, 1, 'prix_public', 'fixe', '3.00', '3.60', '3.00', 39, 6, 11, '2025-10-21 15:06:51', '2025-10-21 15:06:51'),
(89, 8, 'prix_public', 'fixe', '120.00', '144.00', '120.00', 42, 6, 11, '2025-10-23 09:51:13', '2025-10-23 09:51:13'),
(93, 7, 'prix_public', 'fixe', '3.00', '3.60', '3.00', 41, 6, 11, '2025-10-24 10:23:18', '2025-10-24 10:23:18'),
(94, 1, 'prix_public', 'fixe', '2.00', '2.40', '2.00', 40, 6, 11, '2025-10-24 10:26:44', '2025-10-24 10:26:44'),
(95, 7, 'prix_public', 'fixe', '100.00', '120.00', '100.00', 44, 6, 11, '2025-10-24 10:28:12', '2025-10-24 10:28:12'),
(101, 1, 'prix_public', 'fixe', '3.00', '3.60', '3.00', 47, 6, 11, '2025-10-24 11:30:37', '2025-10-24 11:30:37'),
(102, 8, 'prix_public', 'fixe', '4.00', '4.80', '4.00', 43, 6, 11, '2025-10-24 11:32:31', '2025-10-24 11:32:31'),
(106, 8, 'prix_public', 'fixe', '5.00', '6.00', '5.00', 48, 6, 11, '2025-10-27 09:08:27', '2025-10-27 09:08:27'),
(109, 7, 'prix_public', 'fixe', '100.00', '120.00', '100.00', 46, 6, 11, '2025-10-27 09:45:13', '2025-10-27 09:45:13'),
(111, 6, 'prix_public', 'fixe', '545.00', '654.00', '545.00', 32, 6, 11, '2025-10-27 13:14:08', '2025-10-27 13:14:08'),
(112, 5, 'prix_public', 'fixe', '3.00', '3.60', '3.00', 45, 6, 11, '2025-10-27 13:24:02', '2025-10-27 13:24:02'),
(113, 3, 'prix_public', 'fixe', '50.00', '949.99', '899.99', 18, 6, 11, '2025-10-27 13:29:28', '2025-10-27 13:29:28'),
(114, 5, 'prix_public', 'fixe', '4.00', '4.80', '4.00', 50, 6, 11, '2025-10-27 15:10:11', '2025-10-27 15:10:11'),
(115, 7, 'prix_public', 'fixe', '5.00', '6.00', '5.00', 51, 6, 11, '2025-10-27 15:51:47', '2025-10-27 15:51:47'),
(116, 7, 'prix_public', 'fixe', '4.00', '4.80', '4.00', 49, 6, 11, '2025-10-27 16:28:41', '2025-10-27 16:28:41'),
(121, 8, 'prix_public', 'pourcentage', '3.00', '3.60', '3.00', 52, 6, 11, '2025-10-29 13:56:26', '2025-10-29 13:56:26'),
(122, 8, 'prix_public', 'fixe', '4.00', '4.80', '4.00', 53, 6, 11, '2025-10-29 13:57:07', '2025-10-29 13:57:07'),
(123, 1, 'prix_public', 'fixe', '50.00', '949.99', '899.99', 54, 1, 1, '2025-10-29 14:07:45', '2025-10-29 14:07:45'),
(124, 2, 'arbitraires', 'pourcentage', '10.00', '989.99', '939.99', 54, 2, 1, '2025-10-29 14:07:45', '2025-10-29 14:07:45'),
(127, 1, 'prix_public', 'fixe', '50.00', '949.99', '899.99', 55, 6, 11, '2025-10-29 15:07:51', '2025-10-29 15:07:51'),
(128, 2, 'arbitraires', 'pourcentage', '10.00', '989.99', '939.99', 55, 6, 11, '2025-10-29 15:07:51', '2025-10-29 15:07:51'),
(129, 8, 'prix_public', 'pourcentage', '48.00', '57.60', '48.00', 71, 6, 11, '2025-11-03 11:54:27', '2025-11-03 11:54:27'),
(131, 6, 'prix_public', 'fixe', '70.00', '84.00', '70.00', 90, 6, 11, '2025-11-04 11:26:51', '2025-11-04 11:26:51'),
(133, 1, 'prix_public', 'fixe', '50.00', '949.99', '899.99', 92, 1, 1, '2025-11-04 15:06:52', '2025-11-04 15:06:52'),
(134, 2, 'arbitraires', 'pourcentage', '10.00', '989.99', '939.99', 92, 2, 1, '2025-11-04 15:06:52', '2025-11-04 15:06:52'),
(136, 6, 'prix_public', 'fixe', '8.00', '9.60', '8.00', 87, 6, 11, '2025-11-04 15:50:47', '2025-11-04 15:50:47'),
(138, 10, 'prix_public', 'fixe', '142.00', '170.40', '142.00', 38, 6, 11, '2025-11-05 09:14:25', '2025-11-05 09:14:25'),
(140, 6, 'prix_public', 'fixe', '120.00', '144.00', '120.00', 91, 6, 11, '2025-11-05 10:32:29', '2025-11-05 10:32:29'),
(141, 7, 'arbitraires', 'fixe', '1145.00', '1374.00', '1145.00', 109, 6, 11, '2025-11-07 15:32:40', '2025-11-07 15:32:40'),
(142, 8, 'prix_public', 'fixe', '140.00', '168.00', '140.00', 111, 6, 11, '2025-11-10 16:22:34', '2025-11-10 16:22:34'),
(143, 8, 'prix_public', 'fixe', '15.00', '18.00', '15.00', 112, 6, 11, '2025-11-11 10:34:32', '2025-11-11 10:34:32'),
(144, 8, 'prix_public', 'fixe', '100.00', '120.00', '100.00', 117, 6, 11, '2025-11-18 09:57:54', '2025-11-18 09:57:54'),
(145, 8, 'prix_public', 'fixe', '80.00', '96.00', '80.00', 122, 6, 11, '2025-11-18 10:35:19', '2025-11-18 10:35:19'),
(146, 8, 'prix_public', 'fixe', '50.00', '60.00', '50.00', 124, 6, 11, '2025-11-18 13:27:43', '2025-11-18 13:27:43'),
(148, 8, 'prix_public', 'fixe', '448.00', '537.60', '448.00', 123, 6, 11, '2025-11-18 16:46:47', '2025-11-18 16:46:47'),
(152, 8, 'prix_public', 'fixe', '90.00', '108.00', '90.00', 125, 6, 11, '2025-11-19 08:38:38', '2025-11-19 08:38:38'),
(153, 8, 'prix_public', 'pourcentage', '85.00', '102.00', '85.00', 126, 6, 11, '2025-11-19 08:47:02', '2025-11-19 08:47:02'),
(154, 8, 'prix_public', 'pourcentage', '110.00', '132.00', '110.00', 129, 6, 11, '2025-11-19 09:04:58', '2025-11-19 09:04:58'),
(155, 8, 'prix_public', 'fixe', '55.00', '66.00', '55.00', 130, 6, 11, '2025-11-19 09:16:00', '2025-11-19 09:16:00'),
(156, 7, 'prix_public', 'fixe', '452.00', '542.40', '452.00', 134, 6, 11, '2025-11-21 07:54:33', '2025-11-21 07:54:33'),
(157, 8, 'prix_public', 'fixe', '18.00', '21.60', '18.00', 140, 6, 11, '2025-11-24 15:44:42', '2025-11-24 15:44:42'),
(159, 8, 'prix_public', 'pourcentage', '20.00', '180.00', '150.00', 151, 6, 11, '2025-11-27 14:47:07', '2025-11-27 14:47:07'),
(165, 8, 'arbitraires', 'fixe', '120.00', '144.00', '120.00', 118, 6, 11, '2025-12-03 08:20:26', '2025-12-03 08:20:26'),
(169, 8, 'prix_public', 'fixe', '15.00', '253.00', '215.00', 150, 6, 11, '2025-12-04 09:27:48', '2025-12-04 09:27:48'),
(177, 8, 'prix_public', 'fixe', '5.00', '116.00', '105.00', 155, 4, 8, '2025-12-05 15:05:28', '2025-12-05 15:05:28'),
(180, 12, 'prix_public', 'fixe', '260.00', '557.50', '510.00', 154, 4, 8, '2025-12-05 15:26:03', '2025-12-05 15:26:03'),
(181, 8, 'prix_public', 'fixe', '82.00', '189.00', '182.00', 152, 4, 8, '2025-12-05 15:26:23', '2025-12-05 15:26:23'),
(182, 8, 'prix_public', 'fixe', '4.00', '4.00', '4.00', 153, 6, 11, '2025-12-15 08:16:25', '2025-12-15 08:16:25');

-- --------------------------------------------------------

--
-- Structure de la table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `type` enum('matériel','service') NOT NULL,
  `nom` varchar(255) NOT NULL,
  `tva_id` int(11) DEFAULT NULL,
  `taxe_id` int(11) DEFAULT NULL,
  `prix_unitaires` decimal(10,2) DEFAULT NULL,
  `image` varchar(500) DEFAULT NULL,
  `marque_id` int(11) DEFAULT NULL,
  `categories_id` int(11) DEFAULT NULL,
  `unite_id` int(11) DEFAULT NULL,
  `ref_interne` varchar(100) DEFAULT NULL,
  `ref_fabricant` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `is_archive` tinyint(1) NOT NULL DEFAULT 0,
  `autoriser_vente_stock_vide` tinyint(1) NOT NULL DEFAULT 0,
  `result_ht` decimal(15,2) DEFAULT 0.00,
  `result_ttc` decimal(15,2) DEFAULT 0.00,
  `produit_avec_numero_serie` tinyint(1) NOT NULL DEFAULT 0,
  `station_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `products`
--

INSERT INTO `products` (`id`, `type`, `nom`, `tva_id`, `taxe_id`, `prix_unitaires`, `image`, `marque_id`, `categories_id`, `unite_id`, `ref_interne`, `ref_fabricant`, `description`, `created_at`, `updated_at`, `is_archive`, `autoriser_vente_stock_vide`, `result_ht`, `result_ttc`, `produit_avec_numero_serie`, `station_id`, `client_id`) VALUES
(117, 'matériel', 't-shirt bleu ', 15, 13, '120.00', 'http://127.0.0.1:8000/uploads/téléchargement.jpeg', 5, 29, 5, '0001A', '5652', 'test', '2025-11-18 09:57:54', '2025-11-18 09:57:54', 0, 0, '0.00', '0.00', 0, 11, 6),
(118, 'matériel', 'basquette', 36, 10, '150.00', 'http://127.0.0.1:8000/uploads/basquette.png', 19, 28, 5, '0002A', NULL, NULL, '2025-11-18 10:04:10', '2025-12-03 08:20:26', 0, 0, '0.00', '0.00', 0, 11, 6),
(119, 'service', 'produit service', 34, 13, '90.00', NULL, 0, 28, 5, '0003', NULL, NULL, '2025-11-18 10:05:13', '2025-11-18 10:05:13', 0, 0, '0.00', '0.00', 0, 11, 6),
(120, 'service', 'test', 39, 0, '150.00', NULL, 0, 0, 0, '0004', NULL, NULL, '2025-11-18 10:07:52', '2025-11-18 10:07:52', 0, 0, '0.00', '0.00', 0, 11, 6),
(121, 'matériel', 't-shirt blanc', 38, 11, '140.00', NULL, 4, 28, 5, '0005', NULL, NULL, '2025-11-18 10:09:08', '2025-11-18 11:28:34', 0, 0, '0.00', '0.00', 0, 11, 6),
(122, 'matériel', 'Chemise', 5, 10, '90.00', 'http://127.0.0.1:8000/uploads/logo.png', 6, 28, 5, '0007', '5485', NULL, '2025-11-18 10:35:19', '2025-11-18 10:35:19', 0, 0, '0.00', '0.00', 0, 11, 6),
(123, 'matériel', 'test', 36, 10, '457.00', NULL, 5, 29, 5, '0008', NULL, NULL, '2025-11-18 11:31:30', '2025-11-18 16:46:47', 0, 0, '0.00', '0.00', 0, 11, 6),
(124, 'matériel', 'Test Product 1', 46, 10, '80.00', NULL, 5, 29, 5, '00144', NULL, NULL, '2025-11-18 13:27:43', '2025-11-18 16:03:08', 1, 0, '0.00', '0.00', 0, 11, 6),
(125, 'matériel', 'Chemise2', 46, NULL, '100.00', NULL, 5, 29, 5, '00154', NULL, NULL, '2025-11-18 16:55:28', '2025-11-19 08:38:38', 0, 0, '0.00', '0.00', 0, 11, 6),
(126, 'matériel', 'Test Product 8', 46, 0, '452.00', 'http://127.0.0.1:8000/uploads/logo.png', 5, 29, 5, '00155', NULL, NULL, '2025-11-19 08:47:01', '2025-11-19 08:47:01', 0, 0, '0.00', '0.00', 0, 11, 6),
(127, 'matériel', 'Ordinateur portable Dell Inspiron 15', 1, 1, '899.99', 'https://example.com/images/dell-inspiron-15.jpg', 1, 1, 1, 'ORD-DELL-001', 'DELL-INSP-15-2024', 'Ordinateur portable Dell Inspiron 15 pouces avec processeur Intel i5, 8GB RAM, 256GB SSD.', '2025-11-19 08:54:56', '2025-12-03 08:18:08', 0, 0, '0.00', '0.00', 0, 11, 6),
(128, 'matériel', 'Ordinateur portable Dell Inspiron 15', 1, 1, '899.99', 'http://127.0.0.1:8000/uploads/téléchargement.jpeg', 1, 29, 1, 'ORD-DELL-001', 'DELL-INSP-15-2024', 'Ordinateur portable Dell Inspiron 15 pouces avec processeur Intel i5, 8GB RAM, 256GB SSD.', '2025-11-19 08:56:40', '2025-12-03 08:18:45', 0, 0, '0.00', '0.00', 0, 11, 6),
(129, 'matériel', 'produit', 34, 11, '125.00', NULL, 5, 29, 0, '525', NULL, NULL, '2025-11-19 09:04:58', '2025-11-19 09:04:58', 0, 0, '0.00', '0.00', 0, 11, 6),
(130, 'matériel', 'teest', 46, 0, '150.00', NULL, 5, 28, 0, '75785', NULL, NULL, '2025-11-19 09:16:00', '2025-11-19 09:16:00', 0, 0, '0.00', '0.00', 0, 11, 6),
(131, 'matériel', 'hjghj', 46, 0, '546342.00', NULL, 0, 0, 0, '45456', NULL, NULL, '2025-11-19 09:29:33', '2025-11-19 09:29:33', 0, 0, '0.00', '0.00', 0, 11, 6),
(132, 'matériel', 'hjh', 47, NULL, '5642.00', NULL, NULL, NULL, NULL, '563563', NULL, NULL, '2025-11-19 09:52:31', '2025-11-20 10:23:25', 0, 0, '0.00', '0.00', 0, 11, 6),
(133, 'matériel', 'Ordinateur portable Dell Inspiron 15', 1, 1, '899.99', 'https://example.com/images/dell-inspiron-15.jpg', 1, 1, 1, 'ORD-DELL-001', 'DELL-INSP-15-2024', 'Ordinateur portable Dell Inspiron 15 pouces avec processeur Intel i5, 8GB RAM, 256GB SSD.', '2025-11-19 10:07:51', '2025-12-03 08:16:46', 1, 0, '0.00', '0.00', 0, 11, 6),
(134, 'matériel', 'hgjhg', 47, NULL, '250.00', NULL, 12, 28, 5, '35453', NULL, NULL, '2025-11-19 13:52:45', '2025-11-21 07:54:33', 0, 0, '0.00', '0.00', 0, 11, 6),
(135, 'matériel', 'test', 46, 0, '51.00', NULL, 0, 0, 0, '2154', NULL, NULL, '2025-11-21 07:58:51', '2025-11-21 07:58:51', 0, 0, '0.00', '0.00', 0, 11, 6),
(136, 'matériel', 'fhgfh', 46, 0, '654.00', NULL, 0, 0, 0, '563563', NULL, NULL, '2025-11-21 16:47:53', '2025-11-21 16:47:53', 0, 0, '0.00', '0.00', 0, 11, 6),
(137, 'matériel', 'test', 46, 0, '7857.00', NULL, 0, 0, 0, '896', NULL, NULL, '2025-11-21 16:49:00', '2025-11-21 16:49:00', 0, 0, '0.00', '0.00', 0, 11, 6),
(138, 'matériel', 'hghyg', 45, 0, '100.00', NULL, 0, 0, 0, '0013', NULL, NULL, '2025-11-21 16:54:43', '2025-11-21 16:54:43', 0, 0, '0.00', '0.00', 0, 11, 6),
(139, 'matériel', 'hghyg', 45, 0, '100.00', NULL, 0, 0, 0, '0013', NULL, NULL, '2025-11-21 16:54:43', '2025-11-21 16:54:43', 0, 0, '0.00', '0.00', 0, 11, 6),
(140, 'matériel', 't-shirt bleu ', 45, NULL, '20.00', NULL, 5, 29, 5, 's-41', NULL, NULL, '2025-11-21 17:07:51', '2025-11-24 15:44:42', 0, 0, '0.00', '0.00', 0, 11, 6),
(141, 'matériel', '9868', 44, 0, '456.00', NULL, 0, 0, 0, '563563', NULL, NULL, '2025-11-24 14:40:50', '2025-11-24 15:14:43', 1, 0, '0.00', '0.00', 0, 11, 6),
(142, 'matériel', 'Ordinateur portable Dell Inspiron 15', 1, 1, '899.99', 'https://example.com/images/dell-inspiron-15.jpg', 1, 1, 1, 'ORD-DELL-001', 'DELL-INSP-15-2024', 'Ordinateur portable Dell Inspiron 15 pouces avec processeur Intel i5, 8GB RAM, 256GB SSD.', '2025-11-24 16:08:22', '2025-11-25 08:53:28', 1, 0, '0.00', '0.00', 0, 11, 6),
(143, 'matériel', 'Ordinateur portable Dell Inspiron 15', 1, 1, '899.99', 'https://example.com/images/dell-inspiron-15.jpg', 1, 1, 1, 'ORD-DELL-001', 'DELL-INSP-15-2024', 'Ordinateur portable Dell Inspiron 15 pouces avec processeur Intel i5, 8GB RAM, 256GB SSD.', '2025-11-24 16:21:42', '2025-11-25 08:53:30', 1, 0, '0.00', '0.00', 0, 11, 6),
(144, 'matériel', 'Ordinateur portable Dell Inspiron 15', 3, 1, '899.99', 'http://127.0.0.1:8000/uploads/logo.png', 12, 28, 1, 'ORD-DELL-001', 'DELL-INSP-15-2024', 'Ordinateur portable Dell Inspiron 15 pouces avec processeur Intel i5, 8GB RAM, 256GB SSD.', '2025-11-25 08:51:50', '2025-12-03 08:16:23', 1, 0, '0.00', '0.00', 0, 11, 6),
(145, 'matériel', 'Chemise', 36, NULL, '55.00', NULL, 4, 28, 5, '00154', NULL, NULL, '2025-11-26 10:19:03', '2025-12-02 15:06:59', 0, 0, '0.00', '0.00', 0, 11, 6),
(146, 'matériel', 't-shirt bleu ', 6, 0, '20.00', NULL, 0, 0, 0, 'po', NULL, NULL, '2025-11-26 12:10:43', '2025-11-26 12:10:43', 0, 0, '0.00', '0.00', 0, 11, 6),
(147, 'matériel', 't-shirt bleu ', 6, NULL, '10.00', NULL, NULL, NULL, NULL, '1245--8', NULL, NULL, '2025-11-26 12:31:08', '2025-12-11 15:35:32', 0, 1, '0.00', '0.00', 0, 11, 6),
(148, 'matériel', 't-shirt bleu ', 6, 0, '100.00', NULL, 0, 0, 0, 'po', NULL, NULL, '2025-11-27 11:38:30', '2025-11-27 11:38:30', 0, 0, '0.00', '0.00', 0, 11, 6),
(149, 'matériel', 't-shirt bleu ', 6, 33, '200.00', 'http://127.0.0.1:8000/uploads/Design sans titre (59).png', 20, 43, 5, 'mlml', NULL, NULL, '2025-11-27 11:42:18', '2025-12-15 09:46:58', 0, 1, '0.00', '0.00', 1, 11, 6),
(150, 'matériel', 't-shirt bleu ', 36, NULL, '200.00', 'http://127.0.0.1:8000/uploads/Design sans titre (59).png', 20, 43, 5, 'mlml', NULL, NULL, '2025-11-27 11:42:18', '2025-12-04 09:27:48', 0, 0, '0.00', '0.00', 0, 11, 6),
(151, 'service', 'hghyg', 34, 13, '150.00', NULL, NULL, 35, 7, 'mnmn', NULL, 'test', '2025-11-27 11:48:12', '2025-11-27 14:47:07', 0, 0, '0.00', '0.00', 0, 11, 6),
(152, 'matériel', 't-shirt bleu ', 17, 39, '100.00', 'http://127.0.0.1:8000/uploads/logo.png', 5, 29, 6, 'A-125', '48', 'test', '2025-11-28 14:54:10', '2025-12-05 15:26:23', 0, 0, '100.00', '107.00', 0, 8, 4),
(153, 'matériel', 'Ordinateur portable ', 34, 33, '1000.00', NULL, NULL, NULL, NULL, 'ORD-DELL-001', NULL, NULL, '2025-12-02 14:42:04', '2025-12-15 08:16:25', 0, 1, '0.00', '0.00', 0, 11, 6),
(154, 'matériel', 'pull oversize', 16, 2, '220.00', NULL, NULL, NULL, NULL, 'ORD-VET-004', NULL, NULL, '2025-12-03 09:44:23', '2025-12-05 15:26:03', 0, 0, '220.00', '264.00', 0, 8, 4),
(155, 'matériel', 't-shirt bleu ', 13, NULL, '420.00', NULL, NULL, NULL, NULL, 'ORD-DELL-001', NULL, NULL, '2025-12-04 09:52:19', '2025-12-05 15:05:28', 0, 0, '420.00', '441.00', 0, 8, 4),
(156, 'matériel', 't-shirt bleu ', 36, NULL, '100.00', NULL, NULL, NULL, NULL, '0123', NULL, NULL, '2025-12-09 11:02:38', '2025-12-10 11:00:26', 0, 0, '100.00', '119.00', 1, 11, 6),
(157, 'matériel', 't-shirt bleu ', 17, 0, '117.00', NULL, 0, 0, 0, 'ORD-15', NULL, NULL, '2025-12-12 08:38:14', '2025-12-12 08:38:14', 0, 0, '117.00', '125.19', 0, 8, 4),
(158, 'matériel', 'Pul oversize', 16, 0, '145.00', NULL, 0, 0, 0, 'ORD-2551', NULL, NULL, '2025-12-12 08:49:41', '2025-12-12 08:49:41', 0, 0, '145.00', '174.00', 0, 8, 4),
(159, 'matériel', 'sandale', 0, 0, '210.00', NULL, 0, 0, 0, 'ORD-75', NULL, NULL, '2025-12-12 09:09:21', '2025-12-12 09:09:21', 0, 0, '210.00', '210.00', 0, 8, 153),
(160, 'matériel', 'Ordinateur portable Dell Inspiron 15', 1, 1, '899.99', 'https://example.com/images/dell-inspiron-15.jpg', 1, 1, 1, 'ORD-DELL-001', 'DELL-INSP-15-2024', 'Ordinateur portable Dell Inspiron 15 pouces avec processeur Intel i5, 8GB RAM, 256GB SSD.', '2025-12-15 08:06:06', '2025-12-15 08:06:06', 0, 0, '899.99', '1070.99', 1, 1, 1),
(161, 'matériel', 'test taxes ', 6, NULL, '200.00', 'http://127.0.0.1:8000/uploads/Design sans titre (59).png', 20, 43, 5, 'mlml', NULL, NULL, '2025-12-15 09:56:05', '2025-12-15 09:56:05', 0, 1, '0.00', '0.00', 1, 11, 6),
(162, 'matériel', 'test taxes 2', 34, NULL, '150.00', NULL, 0, 0, 0, '41548', NULL, NULL, '2025-12-15 11:50:39', '2025-12-15 11:50:39', 0, 0, '150.00', '180.00', 0, 11, 6),
(163, 'matériel', 'test', 33, NULL, '149.00', NULL, 0, 0, 0, 'TEST', NULL, NULL, '2025-12-15 15:01:57', '2025-12-15 15:01:57', 0, 1, '149.00', '177.31', 0, 12, 7);

-- --------------------------------------------------------

--
-- Structure de la table `taxes`
--

CREATE TABLE `taxes` (
  `id` int(11) NOT NULL,
  `taxes_id` int(11) DEFAULT NULL,
  `product_id` int(11) DEFAULT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `nom` varchar(350) DEFAULT NULL,
  `label` varchar(350) DEFAULT NULL,
  `valeur` double DEFAULT NULL,
  `valeur_fixe` tinyint(1) DEFAULT NULL,
  `valeur_pourcentage` tinyint(1) DEFAULT NULL,
  `applique_avant_tva` tinyint(1) DEFAULT NULL,
  `applique_apres_tva` tinyint(1) DEFAULT NULL,
  `taxe_applique_sur_produits` tinyint(1) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `applique_sur_product` tinyint(1) DEFAULT NULL,
  `applique_sur_tous_document` tinyint(1) NOT NULL DEFAULT 1,
  `statut` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `taxes`
--

INSERT INTO `taxes` (`id`, `taxes_id`, `product_id`, `client_id`, `station_id`, `nom`, `label`, `valeur`, `valeur_fixe`, `valeur_pourcentage`, `applique_avant_tva`, `applique_apres_tva`, `taxe_applique_sur_produits`, `type`, `applique_sur_product`, `statut`) VALUES
(1, NULL, 160, 1, 1, 'Taxe Eco-Contribution', 'Eco-Taxe', 5.5, 1, 0, 1, 0, 1, '+', 1, 1),
(2, NULL, 160, 1, 1, 'Taxe de Recyclage', 'Recyclage', 2, 1, 0, 0, 1, 1, '+', 1, 1),
(3, NULL, 161, 6, 11, '54', '54', 1, 0, 1, 1, 0, 0, '+', 0, 1),
(4, NULL, 161, 6, 11, 'eees', 'eeees', 1, 0, 1, 1, 0, 0, '-', 0, 0),
(5, NULL, 162, 6, 11, 'FODEC', 'wdsfc', 1, 0, 1, 1, 0, 1, '+', 0, 1),
(6, NULL, 162, 6, 11, 'taxe1', 'taxe4', 15, 0, 1, 1, 0, 1, '+', 0, 1),
(7, NULL, 163, 7, 12, 'fodec ', 'taxe sur produit ', 1, 0, 1, 1, 0, 1, '+', 0, 1);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `entrepots`
--
ALTER TABLE `entrepots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `entrepots_client_id` (`client_id`),
  ADD KEY `entrepots_station_id` (`station_id`),
  ADD KEY `entrepots_nom` (`nom`);

--
-- Index pour la table `information_logistique`
--
ALTER TABLE `information_logistique`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_product_id` (`product_id`),
  ADD KEY `idx_client_id` (`client_id`),
  ADD KEY `idx_station_id` (`station_id`),
  ADD KEY `idx_entrepot_id` (`entrepot_id`),
  ADD KEY `idx_info_logistique_alert` (`is_active_alert`,`minimum`,`maximum`);

--
-- Index pour la table `liste_prix_product`
--
ALTER TABLE `liste_prix_product`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_product_id` (`product_id`),
  ADD KEY `idx_client_id` (`client_id`),
  ADD KEY `idx_station_id` (`station_id`);

--
-- Index pour la table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_products_type` (`type`),
  ADD KEY `idx_products_marque` (`marque_id`),
  ADD KEY `idx_products_categorie` (`categories_id`),
  ADD KEY `idx_products_ref_interne` (`ref_interne`),
  ADD KEY `idx_products_ref_fabricant` (`ref_fabricant`);

--
-- Index pour la table `taxes`
--
ALTER TABLE `taxes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_product_id` (`product_id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `entrepots`
--
ALTER TABLE `entrepots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `information_logistique`
--
ALTER TABLE `information_logistique`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=223;

--
-- AUTO_INCREMENT pour la table `liste_prix_product`
--
ALTER TABLE `liste_prix_product`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=183;

--
-- AUTO_INCREMENT pour la table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=164;

--
-- AUTO_INCREMENT pour la table `taxes`
--
ALTER TABLE `taxes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
