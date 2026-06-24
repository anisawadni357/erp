# Module Document - Microservice

Ce microservice gère la création et la gestion des documents commerciaux (factures, devis, bons de commande, etc.).

## 🚀 Installation

1. **Installer les dépendances :**
```bash
npm install
```

2. **Configuration de la base de données :**
- Copier `env.example` vers `.env`
- Modifier les paramètres de connexion à la base de données
- Exécuter le script SQL : `create_tables_document.sql`

3. **Démarrer le serveur :**
```bash
npm start
# ou en mode développement
npm run dev
```

## 📊 Structure des Modèles

### Modèles Principaux

- **Fornisseur** : Gestion des fournisseurs
- **TypeDocument** : Types de documents (Facture, Devis, etc.)
- **StatutDocument** : Statuts des documents (Brouillon, Validé, etc.)
- **Client** : Clients pour les documents
- **Document** : Documents principaux avec référence auto-générée
- **Projet** : Projets liés aux documents
- **Entreprise** : Informations entreprise
- **CoordonneBancaire** : Coordonnées bancaires
- **LigneDocument** : Lignes de détail des documents

### Relations

- Document → Client (Many-to-One)
- Document → TypeDocument (Many-to-One)
- Document → StatutDocument (Many-to-One)
- Document → Projet (One-to-Many)
- Document → Entreprise (One-to-Many)
- Document → CoordonneBancaire (One-to-Many)
- Document → LigneDocument (One-to-Many)

## 🔧 Fonctionnalités

### Génération Automatique de Références
- Format : `DOC-YY-ID` (ex: DOC-24-1234)
- Générée automatiquement lors de la création

### Calculs Automatiques
- Total HT des lignes
- Total TVA
- Total TTC
- Net à payer (TTC + Timbre fiscal)

### Triggers SQL
- Calcul automatique des totaux des lignes
- Mise à jour des totaux du document
- Génération de référence externe

## 📝 API Endpoints

Le microservice expose les endpoints suivants :

- `GET /` - Informations du service
- `GET /health` - Santé du service
- `/api/documents` - Gestion des documents
- `/api/clients` - Gestion des clients
- `/api/fornisseurs` - Gestion des fournisseurs
- `/api/type-documents` - Gestion des types de documents
- `/api/statut-documents` - Gestion des statuts

## 📧 Notifications Email

Le service inclut un système de notifications email pour :
- Création de nouveaux documents
- Changement de statut
- Rappels de paiement

## 🗄️ Base de Données

### Tables Créées
- `fornisseurs`
- `type_documents`
- `statut_documents`
- `clients_document`
- `documents`
- `projets`
- `entreprises`
- `coordonnees_bancaires`
- `lignes_document`

### Données de Base
- Types de documents prédéfinis
- Statuts de documents prédéfinis
- Index pour optimiser les performances

## 🔒 Sécurité

- Validation des données avec Sequelize
- Contraintes de clés étrangères
- Triggers pour l'intégrité des données

## 📈 Performance

- Index sur les colonnes fréquemment utilisées
- Relations optimisées
- Calculs automatiques côté base de données
