# Module Paiement

Microservice pour la gestion des paiements dans le système ERP.

## Installation

1. Installer les dépendances :
```bash
npm install
```

2. Configurer les variables d'environnement :
```bash
cp env .env
```

3. Modifier le fichier `.env` avec vos paramètres de base de données et serveur.

4. Créer la base de données et exécuter le script SQL :
```sql
-- Créer la base de données
CREATE DATABASE IF NOT EXISTS module_paiement;

-- Utiliser la base de données
USE module_paiement;

-- Créer la table paiements
CREATE TABLE IF NOT EXISTS paiements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ref_externe VARCHAR(50) NOT NULL UNIQUE,
    date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    montant DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    mode_paiement VARCHAR(50),
    statut ENUM('en_attente', 'valide', 'refuse', 'annule') NOT NULL DEFAULT 'en_attente',
    note TEXT,
    document_id INT,
    user_id INT NOT NULL,
    station_id INT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_document_id (document_id),
    INDEX idx_user_id (user_id),
    INDEX idx_station_id (station_id),
    INDEX idx_statut (statut),
    INDEX idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Démarrage

### Mode développement
```bash
npm run dev
```

### Mode production
```bash
npm start
```

Le serveur démarre sur `http://HOST:PORT` (par défaut `http://127.0.0.1:3007`)

## API Endpoints

### Paiements

- `POST /api/paiements` - Créer un nouveau paiement
- `GET /api/paiements` - Récupérer tous les paiements (avec pagination et filtres)
- `GET /api/paiements/:id` - Récupérer un paiement par son ID
- `PUT /api/paiements/:id` - Mettre à jour un paiement
- `DELETE /api/paiements/:id` - Supprimer un paiement

### Routes utilitaires

- `GET /` - Informations sur l'API
- `GET /health` - Statut de santé du serveur

## Structure du projet

```
module-paiement/
├── app.js                 # Point d'entrée de l'application
├── package.json           # Dépendances et scripts
├── env.example            # Exemple de fichier d'environnement
├── README.md              # Documentation
├── controllers/           # Contrôleurs
│   └── paiementController.js
├── models/                # Modèles Sequelize
│   ├── index.js
│   ├── db.js
│   └── paiement.js
├── routes/                # Routes Express
│   └── paiementRoutes.js
├── utils/                 # Utilitaires
│   └── email.js
└── views/                 # Templates
    └── email/
        └── paiement-notification.hbs
```

## Exemple d'utilisation

### Créer un paiement

```bash
curl -X POST http://localhost:3007/api/paiements \
  -H "Content-Type: application/json" \
  -d '{
    "montant": 1000.00,
    "mode_paiement": "Virement",
    "statut": "en_attente",
    "note": "Paiement de facture",
    "document_id": 1,
    "user_id": 1,
    "station_id": 1
  }'
```

### Récupérer les paiements

```bash
curl http://localhost:3007/api/paiements?page=1&limit=10&statut=valide
```

## Statuts disponibles

- `en_attente` - Paiement en attente de validation
- `valide` - Paiement validé
- `refuse` - Paiement refusé
- `annule` - Paiement annulé





