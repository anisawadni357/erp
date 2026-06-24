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
-- Base de données : `erp_parametre`
--

-- --------------------------------------------------------

--
-- Structure de la table `adresse_station`
--

CREATE TABLE `adresse_station` (
  `id` int(11) NOT NULL,
  `pays` varchar(250) DEFAULT NULL,
  `region` varchar(250) DEFAULT NULL,
  `code_postal` varchar(10) NOT NULL,
  `adresse` varchar(250) NOT NULL,
  `station_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `adresse_station`
--

INSERT INTO `adresse_station` (`id`, `pays`, `region`, `code_postal`, `adresse`, `station_id`) VALUES
(7, 'tunisie', 'sfax', '30011', 'route tanyour', 2),
(9, 'Tunisie', 'Sfax', '3011', 'route mahdia', 1);

-- --------------------------------------------------------

--
-- Structure de la table `banques`
--

CREATE TABLE `banques` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `nom` varchar(350) DEFAULT NULL,
  `swift` varchar(350) DEFAULT NULL,
  `designation` varchar(350) DEFAULT NULL,
  `agence` varchar(350) DEFAULT NULL,
  `rib` varchar(350) DEFAULT NULL,
  `logo` varchar(350) DEFAULT NULL,
  `date_update` datetime DEFAULT NULL,
  `statut` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `banques`
--

INSERT INTO `banques` (`id`, `client_id`, `station_id`, `nom`, `swift`, `designation`, `agence`, `rib`, `logo`, `date_update`, `statut`) VALUES
(1, 0, 0, 'UIB', '000000000', 'UiB', 'sfax', '0000000000000000', NULL, NULL, 1),
(2, 7, 12, 'test', 'test5554', 'test', 'aaa', '1255545555', NULL, NULL, 1),
(3, 7, 12, 'test', 'test5554', 'test', 'aaaa', '1255545555', NULL, NULL, 1),
(4, 7, 12, 'compte bancaire zitouna', '12233365444444', 'compte bancaire zitouna', 'zitouna', '145555555555555555555555555', NULL, NULL, 0);

-- --------------------------------------------------------

--
-- Structure de la table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `categories`
--

INSERT INTO `categories` (`id`, `station_id`, `user_id`, `libelle`, `created_at`, `updated_at`) VALUES
(6, 1, 1, 'anis', '2025-09-21 11:41:45', '2025-09-21 11:41:45'),
(7, 2, 1, 'anis', '2025-09-21 11:49:40', '2025-09-21 11:49:40'),
(8, 8, 4, 'test', '2025-09-23 15:28:33', '2025-09-23 15:28:33'),
(9, 8, 4, 'vetement', '2025-09-23 15:31:03', '2025-09-23 15:31:03'),
(10, 8, 4, 'pontallon', '2025-09-23 15:43:52', '2025-09-23 15:43:52'),
(11, 8, 4, 'test0', '2025-09-23 15:47:01', '2025-09-23 15:47:01'),
(12, 8, 4, 'vvv', '2025-09-23 15:47:37', '2025-09-23 15:47:37'),
(13, 8, 4, 'nouveau', '2025-09-23 15:56:10', '2025-09-23 15:56:10'),
(14, 8, 4, 'categorie', '2025-09-23 16:00:38', '2025-09-23 16:00:38'),
(15, 8, 4, 'test000', '2025-09-23 16:04:34', '2025-09-23 16:04:34'),
(16, 8, 4, '000XX', '2025-09-23 16:06:14', '2025-09-24 08:05:36'),
(17, 8, 4, 'vvCC', '2025-09-23 16:08:08', '2025-09-24 08:08:06'),
(18, 8, 4, 'fournitures', '2025-09-23 16:09:08', '2025-09-24 08:05:24'),
(19, 8, 4, 'robes', '2025-09-23 16:13:41', '2025-09-23 16:13:41'),
(20, 8, 4, 'jupe', '2025-09-23 16:16:40', '2025-09-23 16:16:40'),
(21, 8, 4, 'chaussure', '2025-09-23 16:19:16', '2025-09-23 16:19:16'),
(22, 8, 4, 'masque', '2025-09-23 16:23:03', '2025-09-23 16:23:03'),
(23, 8, 4, 'produit', '2025-09-23 16:26:28', '2025-09-23 16:26:28'),
(24, 8, 4, 'test2', '2025-09-23 16:28:23', '2025-09-23 16:28:23'),
(25, 8, 4, 'ccVV', '2025-09-23 16:30:28', '2025-09-24 08:07:04'),
(26, 8, 4, 'veste', '2025-09-23 16:49:45', '2025-09-23 16:49:45'),
(27, 8, 4, 'PC', '2025-09-24 08:06:28', '2025-09-24 08:06:28'),
(28, 11, 6, 'Vêtements', '2025-09-29 10:38:23', '2025-09-29 10:38:23'),
(29, 11, 6, 'Catégorie générale', '2025-10-09 14:56:22', '2025-10-09 14:56:22'),
(30, 11, 6, 'test', '2025-10-10 14:25:56', '2025-10-10 14:25:56'),
(31, 11, 6, 'polo', '2025-10-15 09:45:49', '2025-10-15 09:45:49'),
(32, 11, 6, 'fghfgcdj', '2025-10-20 16:15:37', '2025-10-20 16:15:37'),
(33, 11, 6, 'test2', '2025-10-21 10:54:46', '2025-10-21 10:54:46'),
(34, 11, 6, 'test3', '2025-10-21 10:57:35', '2025-10-21 10:57:35'),
(35, 11, 6, 'iphone', '2025-10-23 09:39:07', '2025-10-23 09:39:07'),
(36, 11, 6, 'teesstt2', '2025-10-23 11:36:54', '2025-10-23 11:36:54'),
(37, 11, 6, 'test5', '2025-10-23 11:37:15', '2025-10-23 11:37:15'),
(38, 11, 6, 'test20', '2025-10-23 11:38:29', '2025-10-23 11:38:29'),
(39, 11, 6, 'cssss', '2025-10-23 16:09:15', '2025-10-23 16:09:15'),
(40, 11, 6, 'catégories neji', '2025-10-27 15:51:10', '2025-10-27 15:51:10'),
(41, 11, 6, 'test neji 2', '2025-10-29 13:51:49', '2025-10-29 13:51:49'),
(42, 11, 6, 'basquette', '2025-11-18 10:03:40', '2025-11-18 10:03:40'),
(43, 11, 6, 'cat1', '2025-11-27 11:41:53', '2025-11-27 11:41:53'),
(44, 12, 7, 'catégories 1', '2025-12-11 11:30:42', '2025-12-11 11:30:42');

-- --------------------------------------------------------

--
-- Structure de la table `listebanques`
--

CREATE TABLE `listebanques` (
  `id` int(11) NOT NULL,
  `nom` varchar(350) DEFAULT NULL,
  `logo` varchar(350) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `marques`
--

CREATE TABLE `marques` (
  `id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `marques`
--

INSERT INTO `marques` (`id`, `station_id`, `user_id`, `libelle`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Awadni', '2025-09-24 08:01:36', '2025-09-24 08:01:36'),
(2, 8, 4, 'marque générale', '2025-09-24 09:21:15', '2025-09-24 09:41:13'),
(3, 8, 4, 'Coach', '2025-09-24 09:22:06', '2025-09-24 09:22:51'),
(4, 11, 6, 'Kastelo', '2025-09-29 10:38:52', '2025-09-29 10:38:52'),
(5, 11, 6, 'Marque générale', '2025-10-09 14:37:09', '2025-10-09 14:37:09'),
(6, 11, 6, 'Zen', '2025-10-14 08:53:09', '2025-10-14 08:53:09'),
(7, 11, 6, 'ambra', '2025-10-15 09:45:28', '2025-10-15 09:45:28'),
(8, 11, 6, 'juju', '2025-10-16 09:08:41', '2025-10-16 09:08:41'),
(9, 11, 6, 'tets', '2025-10-21 10:57:59', '2025-10-21 10:57:59'),
(10, 11, 6, 'ios', '2025-10-23 09:38:32', '2025-10-23 09:38:32'),
(11, 11, 6, 'zara', '2025-10-23 11:34:23', '2025-10-23 11:34:23'),
(12, 11, 6, 'HA', '2025-10-23 11:38:45', '2025-10-23 11:38:45'),
(13, 11, 6, 'esss', '2025-10-23 16:09:05', '2025-10-23 16:09:05'),
(14, 11, 6, 'marque neji', '2025-10-27 15:51:03', '2025-10-27 15:51:03'),
(15, 11, 6, 'gqdretgqerg', '2025-10-27 16:40:26', '2025-10-27 16:40:26'),
(16, 11, 6, 'ttt', '2025-10-28 08:37:05', '2025-10-28 08:37:05'),
(17, 11, 6, 'llooo', '2025-10-29 09:04:05', '2025-10-29 09:04:05'),
(18, 11, 6, 'test neji', '2025-10-29 13:51:42', '2025-10-29 13:51:42'),
(19, 11, 6, 'Nike', '2025-11-18 10:03:23', '2025-11-18 10:03:23'),
(20, 11, 6, 'hm', '2025-11-27 11:41:33', '2025-11-27 11:41:33'),
(21, 12, 7, 'test marque', '2025-12-11 11:32:40', '2025-12-11 11:32:40');

-- --------------------------------------------------------

--
-- Structure de la table `prixs`
--

CREATE TABLE `prixs` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `libelle` varchar(350) DEFAULT NULL,
  `statut` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `prixs`
--

INSERT INTO `prixs` (`id`, `client_id`, `station_id`, `libelle`, `statut`) VALUES
(1, 2, 7, 'ttest', 0),
(2, 4, 8, 'ttest', 1),
(3, 6, 11, '1000', 0),
(4, 6, 11, 'pris de gros', 1),
(5, 6, 11, 'Prix de détail', 1),
(6, 6, 11, 'Prix psychologique', 1),
(7, 6, 11, 'Prix du marché', 1),
(8, 6, 11, 'Prix de solde', 1),
(9, 5, 10, 'prix gros', 1),
(10, 4, 8, 'Prix de gros', 1),
(11, 4, 8, 'Prix promotionnel', 1),
(12, 4, 8, 'Prix semi gros', 1),
(13, 4, 8, 'prix', 1),
(14, 4, 8, 'test', 1),
(15, 7, 12, 'prix semi gros', 1),
(16, 7, 12, 'prix group', 0);

-- --------------------------------------------------------

--
-- Structure de la table `projects`
--

CREATE TABLE `projects` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `libelle` varchar(350) DEFAULT NULL,
  `statut` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `projects`
--

INSERT INTO `projects` (`id`, `client_id`, `station_id`, `libelle`, `statut`) VALUES
(1, 3, 9, 'projet1edit', 1),
(2, 3, 9, 'projet2', 0),
(3, 6, 11, 'test', 1),
(4, 6, 11, 'projet1edit', 1),
(5, 4, 8, 'test', 0),
(6, 4, 8, 'test22', 0),
(7, 4, 8, 'test33', 1),
(8, 6, 11, 'projet3', 1),
(9, 6, 11, 'ajout', 1),
(10, 7, 12, 'mc images 2', 0),
(11, 110, 8, 'projet1', 1),
(12, 7, 12, 'mc images 3', 0),
(13, 145, 12, 'omar omar', 1);

-- --------------------------------------------------------

--
-- Structure de la table `stations`
--

CREATE TABLE `stations` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `logo` varchar(350) DEFAULT NULL,
  `label` varchar(250) DEFAULT NULL,
  `nom_entreprise` varchar(250) DEFAULT NULL,
  `matricule_fiscale` varchar(250) DEFAULT NULL,
  `site_web` varchar(250) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `stations`
--

INSERT INTO `stations` (`id`, `client_id`, `station_id`, `logo`, `label`, `nom_entreprise`, `matricule_fiscale`, `site_web`) VALUES
(1, 1, 1, '/uploads/logo.png', 'Entreprise M', NULL, '12345678900', NULL),
(2, 0, 0, 'http://127.0.0.1:8000/uploads/logo.png', 'test20', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `taxe`
--

CREATE TABLE `taxe` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `nom` varchar(350) DEFAULT NULL,
  `label` varchar(350) DEFAULT NULL,
  `valeur` double DEFAULT NULL,
  `valeur_fixe` tinyint(1) DEFAULT 1,
  `valeur_pourcentage` tinyint(1) DEFAULT 0,
  `applique_avant_tva` tinyint(1) DEFAULT 1,
  `applique_apres_tva` tinyint(1) DEFAULT 0,
  `taxe_applique_sur_produits` tinyint(1) DEFAULT 1,
  `type` enum('+','-') DEFAULT NULL,
  `applique_sur_product` tinyint(1) DEFAULT 0,
  `applique_sur_tous_document` tinyint(1) NOT NULL DEFAULT 1,
  `statut` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `taxe`
--

INSERT INTO `taxe` (`id`, `client_id`, `station_id`, `nom`, `label`, `valeur`, `valeur_fixe`, `valeur_pourcentage`, `applique_avant_tva`, `applique_apres_tva`, `taxe_applique_sur_produits`, `type`, `applique_sur_product`, `statut`) VALUES
(1, 2, 7, 'test', 'netadvisorTest2', 1.3, 0, 1, 0, 1, 0, '+', 0, 1),
(2, 4, 8, 'test3', 'netadvisorTest2', 1.7, 0, 1, 0, 1, 1, '+', 0, 1),
(3, 3, 9, 'test', 'test', 1.6, 0, 1, 1, 0, 0, '+', 0, 1),
(4, 5, 10, 'ali', 'Devis', 1.1, 0, 1, 1, 0, 1, '+', 0, 1),
(5, 6, 11, 'test', 'test', 1.1, 0, 1, 1, 0, 0, '+', 0, 0),
(6, 4, 8, 'test2', 'test2', 1, 0, 1, 0, 1, 1, '+', 0, 0),
(7, 6, 11, 'taxe2', 'taxe', 5, 0, 1, 0, 1, 0, '+', 0, 0),
(8, 6, 11, 'taxe3', 'test', 15, 0, 1, 0, 1, 0, '+', 0, 0),
(9, 6, 11, 'taxe4', 'taxe4', 8, 0, 1, 1, 0, 0, '+', 0, 0),
(10, 6, 11, 'taxe1', 'taxe4', 15, 0, 1, 1, 0, 1, '+', 0, 1),
(11, 6, 11, 'test', 'test', 12, 0, 1, 0, 1, 1, '+', 0, 1),
(12, 6, 11, 'anis', 'Devis', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(13, 6, 11, 'test10', 'test10', 7, 0, 1, 1, 0, 0, '+', 0, 0),
(14, 4, 8, 'test1', 'test1', 1, 1, 0, 0, 1, 0, '+', 0, 0),
(15, 6, 11, 'taxe de ...', 'taxe de ...', 250, 0, 1, 1, 0, 0, '+', 0, 0),
(16, 6, 11, 'testajout', 'testajout', 20, 0, 1, 0, 1, 0, '-', 0, 0),
(17, 6, 11, 'taxe6', 'taxe6', 1, 0, 1, 0, 1, 0, '+', 0, 0),
(18, 6, 11, 'sss', 'sss', 1, 0, 1, 0, 1, 0, '+', 0, 0),
(19, 6, 11, 'eee', 'eeee', 3, 0, 1, 0, 1, 0, '+', 0, 0),
(20, 6, 11, 'test357', 'eeee', 5, 0, 1, 1, 0, 0, '+', 0, 0),
(21, 6, 11, 'aaa', 'aaa', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(22, 6, 11, 'ssss', 'sss', 1, 0, 1, 0, 1, 0, '+', 0, 0),
(23, 6, 11, 'ffff', 'ffff', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(24, 6, 11, 'neji mkawer', 'neji mkawer', 9, 0, 1, 1, 0, 0, '+', 0, 0),
(25, 6, 11, 'qqq', 'qqq', 3, 0, 1, 1, 0, 0, '+', 0, 0),
(26, 6, 11, 'bbbb', 'bbbb', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(27, 6, 11, 'cccc', 'cccc', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(28, 6, 11, 'ddddd', 'dddd', 1, 0, 1, 0, 1, 0, '+', 0, 0),
(29, 6, 11, 'ggg', 'ggg', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(30, 6, 11, 'test2', 'test2', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(31, 6, 11, 'test5', 'test2', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(32, 6, 11, 'hdfxhj', 'dfhgf', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(33, 6, 11, 'FODEC', 'wdsfc', 1, 0, 1, 1, 0, 1, '+', 0, 1),
(34, 6, 11, 'hgdfgh', 'dfg', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(35, 6, 11, 'jhkuilo', 'uiloui', 1, 0, 1, 1, 0, 0, '+', 0, 0),
(36, 6, 11, 'eees', 'eeees', 1, 0, 1, 1, 0, 0, '-', 0, 0),
(37, 6, 11, '54', '54', 1, 0, 1, 1, 0, 0, '+', 0, 1),
(38, 7, 12, 'taxe de test 2', 'taxe de test', 1, 1, 0, 1, 0, 0, '+', 0, 0),
(39, 4, 8, 'fodec', 'fodec', 1, 0, 1, 1, 0, 1, '+', 0, 1),
(40, 4, 8, 'test facture', 'test facture', 1, 1, 0, 0, 1, 0, '+', 0, 1),
(41, 4, 8, 'test09', 'test09', 1.2, 1, 0, 0, 1, 0, '+', 0, 1),
(42, 7, 12, 'taxe 3', 'taxe 3', 7, 0, 1, 0, 1, 1, '+', 1, 1),
(43, 7, 12, 'test 4', 'test 4', 10, 0, 1, 0, 1, 1, '+', 1, 1),
(44, 7, 12, 'omar omar', 'Entreprise M', 2.1, 0, 1, 1, 0, 1, '+', 0, 1);

-- --------------------------------------------------------

--
-- Structure de la table `telephone_station`
--

CREATE TABLE `telephone_station` (
  `id` int(11) NOT NULL,
  `numero` varchar(250) DEFAULT NULL,
  `type` varchar(250) DEFAULT NULL,
  `station_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `telephone_station`
--

INSERT INTO `telephone_station` (`id`, `numero`, `type`, `station_id`) VALUES
(8, '22222222', 'fixe', 1);

-- --------------------------------------------------------

--
-- Structure de la table `tva`
--

CREATE TABLE `tva` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `station_id` int(11) NOT NULL,
  `valeur` double DEFAULT NULL,
  `type` enum('+','-') DEFAULT NULL,
  `statut` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `tva`
--

INSERT INTO `tva` (`id`, `client_id`, `station_id`, `valeur`, `type`, `statut`) VALUES
(1, 4, 8, 13, '+', 0),
(2, 6, 11, 1, '+', 0),
(3, 6, 11, 19, '-', 0),
(4, 6, 11, 15, '+', 0),
(5, 6, 11, 20, '+', 0),
(6, 6, 11, 10, '+', 1),
(7, 6, 11, 3, '+', 0),
(8, 6, 11, 12, '+', 0),
(9, 6, 11, 1, '-', 0),
(10, 6, 11, 25, '-', 0),
(11, 6, 11, 4, '+', 0),
(12, 6, 11, 7, '+', 0),
(13, 4, 8, 5, '+', 1),
(14, 6, 11, 5, '+', 0),
(15, 6, 11, 19, '+', 0),
(16, 4, 8, 20, '+', 1),
(17, 4, 8, 7, '+', 1),
(18, 6, 11, 4, '+', 0),
(19, 6, 11, 100, '+', 0),
(20, 6, 11, 122, '+', 0),
(21, 6, 11, 51, '+', 0),
(22, 6, 11, 2, '+', 0),
(23, 6, 11, 22.5, '+', 0),
(24, 6, 11, 72, '+', 0),
(25, 6, 11, 4, '+', 0),
(26, 6, 11, 2, '+', 0),
(27, 6, 11, 9, '+', 0),
(28, 6, 11, 2, '+', 0),
(29, 6, 11, 2, '+', 0),
(30, 6, 11, 3, '+', 0),
(31, 6, 11, 3, '+', 0),
(32, 6, 11, 3, '+', 0),
(33, 6, 11, 2, '+', 0),
(34, 6, 11, 20, '+', 1),
(35, 6, 11, 1, '+', 1),
(36, 6, 11, 19, '+', 1),
(37, 6, 11, 100, '+', 0),
(38, 6, 11, 3, '+', 0),
(39, 6, 11, 25, '+', 0),
(40, 6, 11, 45, '+', 0),
(41, 6, 11, 55, '+', 0),
(42, 6, 11, 56, '+', 0),
(43, 6, 11, 57, '+', 0),
(44, 6, 11, 66, '+', 0),
(45, 6, 11, 77, '+', 0),
(46, 6, 11, 2, '+', 0),
(47, 6, 11, 99, '-', 0),
(48, 7, 12, 5, '-', 1),
(49, 7, 12, 19, '+', 1),
(50, 7, 12, 19.2, '+', 1),
(51, 7, 12, 19, '+', 1);

-- --------------------------------------------------------

--
-- Structure de la table `unites`
--

CREATE TABLE `unites` (
  `id` int(11) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `user_id` int(20) NOT NULL,
  `station_id` int(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `unites`
--

INSERT INTO `unites` (`id`, `libelle`, `created_at`, `updated_at`, `user_id`, `station_id`) VALUES
(1, 'Awadni', '2025-09-24 07:40:06', '2025-09-24 07:40:06', 1, 1),
(2, 'litres', '2025-09-24 08:37:31', '2025-09-24 09:22:59', 4, 8),
(3, 'kilometre', '2025-09-24 08:41:55', '2025-09-24 09:41:20', 4, 8),
(4, 'Quarter', '2025-09-24 09:28:37', '2025-09-24 09:28:37', 4, 8),
(5, 'Piéce', '2025-09-29 10:40:29', '2025-09-29 10:40:29', 6, 11),
(6, 'Kg', '2025-10-29 10:00:57', '2025-10-29 10:00:57', 6, 11),
(7, 'test', '2025-10-29 10:02:22', '2025-10-29 10:02:22', 6, 11),
(8, 'test neji 3', '2025-10-29 13:51:56', '2025-10-29 13:51:56', 6, 11),
(9, 'gramme', '2025-11-27 11:40:55', '2025-11-27 11:40:55', 6, 11),
(10, 'test unite', '2025-12-11 11:32:29', '2025-12-11 11:32:29', 7, 12);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `adresse_station`
--
ALTER TABLE `adresse_station`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_adresse_station` (`station_id`);

--
-- Index pour la table `banques`
--
ALTER TABLE `banques`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_banques_client` (`client_id`),
  ADD KEY `idx_banques_station` (`station_id`),
  ADD KEY `idx_banques_statut` (`statut`);

--
-- Index pour la table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_categorie_station_libelle` (`station_id`,`libelle`),
  ADD KEY `idx_categories_station` (`station_id`),
  ADD KEY `idx_categories_user` (`user_id`),
  ADD KEY `idx_categories_libelle` (`libelle`);

--
-- Index pour la table `listebanques`
--
ALTER TABLE `listebanques`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_listebanques_nom` (`nom`);

--
-- Index pour la table `marques`
--
ALTER TABLE `marques`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `prixs`
--
ALTER TABLE `prixs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_prixs_client` (`client_id`),
  ADD KEY `idx_prixs_station` (`station_id`);

--
-- Index pour la table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_projects_client` (`client_id`),
  ADD KEY `idx_projects_station` (`station_id`);

--
-- Index pour la table `stations`
--
ALTER TABLE `stations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_station_id` (`station_id`),
  ADD KEY `idx_stations_client` (`client_id`),
  ADD KEY `idx_stations_station_id` (`station_id`);

--
-- Index pour la table `taxe`
--
ALTER TABLE `taxe`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_taxe_client` (`client_id`),
  ADD KEY `idx_taxe_station` (`station_id`),
  ADD KEY `idx_taxe_statut` (`statut`);

--
-- Index pour la table `telephone_station`
--
ALTER TABLE `telephone_station`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_telephone_station` (`station_id`);

--
-- Index pour la table `tva`
--
ALTER TABLE `tva`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_tva_client` (`client_id`),
  ADD KEY `idx_tva_station` (`station_id`),
  ADD KEY `idx_tva_statut` (`statut`);

--
-- Index pour la table `unites`
--
ALTER TABLE `unites`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `adresse_station`
--
ALTER TABLE `adresse_station`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `banques`
--
ALTER TABLE `banques`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT pour la table `listebanques`
--
ALTER TABLE `listebanques`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `marques`
--
ALTER TABLE `marques`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT pour la table `prixs`
--
ALTER TABLE `prixs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT pour la table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT pour la table `stations`
--
ALTER TABLE `stations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `taxe`
--
ALTER TABLE `taxe`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT pour la table `telephone_station`
--
ALTER TABLE `telephone_station`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `tva`
--
ALTER TABLE `tva`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT pour la table `unites`
--
ALTER TABLE `unites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `adresse_station`
--
ALTER TABLE `adresse_station`
  ADD CONSTRAINT `fk_adresse_station` FOREIGN KEY (`station_id`) REFERENCES `stations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `telephone_station`
--
ALTER TABLE `telephone_station`
  ADD CONSTRAINT `fk_telephone_station` FOREIGN KEY (`station_id`) REFERENCES `stations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
