# Module Trésorerie - Microservice

Ce microservice gère la trésorerie de l'ERP, incluant les opérations de dépenses, recettes, remises en banque et la gestion des soldes primaires et secondaires.

## 🚀 Installation

1. **Installer les dépendances :**
```bash
npm install
```

2. **Configuration de la base de données :**
- Copier `env.example` vers `.env`
- Modifier les paramètres de connexion à la base de données
- Exécuter le script SQL : `database/create_tables_tresorerie.sql`

3. **Démarrer le serveur :**
```bash
npm start
# ou en mode développement
npm run dev
```

## 📊 Structure des Modèles

### Modèles Principaux

- **Tresorerie** : Opérations de trésorerie (dépenses, recettes, remises en banque)
- **SoldeTresorerie** : Soldes primaires et secondaires par station
- **CategorieTresorerie** : Catégories pour classer les opérations
- **RemiseBanque** : Remises en banque
- **RemiseBanqueLigne** : Lignes de remise en banque (chèques, traites, espèces)
- **HistoriqueSolde** : Historique des mouvements de solde

### Relations

- Tresorerie → CategorieTresorerie (Many-to-One)
- Tresorerie → RemiseBanque (Many-to-One)
- RemiseBanque → RemiseBanqueLigne (One-to-Many)
- RemiseBanqueLigne → Tresorerie (Many-to-One)
- HistoriqueSolde → Tresorerie (Many-to-One)
- HistoriqueSolde → SoldeTresorerie (Many-to-One)

## 🔧 Fonctionnalités

### Gestion des Opérations de Trésorerie
- Création d'opérations (dépenses, recettes, remises en banque, opérations manuelles)
- Mise à jour automatique des soldes
- Historique des mouvements
- Gestion des méthodes de paiement (espèces, chèque, virement, traite)

### Gestion des Soldes
- Solde primaire et secondaire par station
- Suivi des montants par méthode de paiement (traites, chèques, espèces)
- Calcul automatique des retenues
- Historique complet des mouvements

### Remises en Banque
- Création de remises en banque
- Gestion des lignes (chèques, traites, espèces)
- Suivi du statut (en attente, validé, rejeté, annulé)
- Gestion des rejets de chèques

### Catégories
- Classification des opérations
- Types : dépense, recette, les deux
- Gestion par station

## 📝 API Endpoints

### Opérations de Trésorerie
- `POST /api/tresorerie` - Créer une opération
- `GET /api/tresorerie` - Liste des opérations (**`station_id` et `user_id` obligatoires** en query ; filtres optionnels : `solde_type` = `primaire` \| `secondaire`, `type_operation`, pagination `page` / `limit`, etc.)
- `GET /api/tresorerie/:id` - Détails d'une opération
- `PUT /api/tresorerie/:id` - Mettre à jour une opération
- `DELETE /api/tresorerie/:id` - Annuler une opération

### Soldes
- `GET /api/tresorerie/soldes/list` - Liste des soldes
- `GET /api/tresorerie/soldes/station/:station_id` - Soldes par station
- `GET /api/tresorerie/soldes/:id` - Détails d'un solde

### Catégories
- `POST /api/tresorerie/categories` - Créer une catégorie
- `GET /api/tresorerie/categories` - Liste des catégories
- `GET /api/tresorerie/categories/:id` - Détails d'une catégorie
- `PUT /api/tresorerie/categories/:id` - Mettre à jour une catégorie
- `DELETE /api/tresorerie/categories/:id` - Désactiver une catégorie

### Remises en Banque
- `POST /api/tresorerie/remises-banque` - Créer une remise
- `GET /api/tresorerie/remises-banque` - Liste des remises
- `GET /api/tresorerie/remises-banque/:id` - Détails d'une remise
- `PUT /api/tresorerie/remises-banque/:id` - Mettre à jour une remise
- `POST /api/tresorerie/remises-banque/lignes/:ligne_id/rejeter` - Rejeter une ligne

## 🗄️ Base de Données

### Tables Créées
- `categorie_tresorerie`
- `solde_tresorerie`
- `remise_banque`
- `tresorerie`
- `remise_banque_ligne`
- `historique_solde`

### Index et Performance
- Index sur les colonnes fréquemment utilisées
- Contraintes de clés étrangères pour l'intégrité
- Index unique sur (station_id, type_solde) pour les soldes

## 📋 Attributs Ajoutés

Les modèles incluent automatiquement :
- `created_at` : Date de création
- `updated_at` : Date de mise à jour (sauf pour HistoriqueSolde)

## 🔒 Sécurité

- Validation des données avec Sequelize
- Contraintes de clés étrangères
- Transactions pour garantir l'intégrité des données
- Gestion des erreurs complète

## 📈 Performance

- Index sur les colonnes fréquemment utilisées
- Relations optimisées
- Pagination pour les listes
- Requêtes optimisées avec includes

