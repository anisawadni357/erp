# Module Stock - Microservice

Ce microservice gère le stock de l'ERP, incluant les produits, les stocks par entrepôt et les mouvements de stock.

## 🚀 Installation

1. **Installer les dépendances :**
```bash
npm install
```

2. **Configuration de la base de données :**
- Copier `env.example` vers `.env`
- Modifier les paramètres de connexion à la base de données
- Exécuter le script SQL : `database/create_tables_stock.sql` (ou `database/complete.sql` pour une base neuve)
- Si la table `stock` existe déjà sans `station_id` / `user_id`, exécuter `database/add_station_user_stock.sql`
- Les foreign keys référencent la table `products` de la base de données `erp_product`
- Si les tables existent déjà, exécuter `database/add_foreign_keys_stock_simple.sql` pour ajouter les contraintes

3. **Démarrer le serveur :**
```bash
npm start
# ou en mode développement
npm run dev
```

## 📊 Structure des Modèles

### Modèles Principaux

- **Product** : Produits avec référence interne, nom, prix d'achat et prix de vente
- **Stock** : Stock par entrepôt et produit (quantité, **`station_id`**, **`user_id`** pour traçabilité)
- **MouvementStock** : Historique des mouvements de stock (entrée, sortie, transfert, inventaire, ajustement)
- **Entrepot** : Entrepôts (existant)

### Relations

- **Stock → Product** (Many-to-One) : Plusieurs stocks peuvent référencer le même produit (via `product_id`)
  - Foreign key : `fk_stock_product` → `erp_product.products.id`
  - Contrainte unique sur `(entrepot_id, product_id)` : un produit ne peut avoir qu'un seul stock par entrepôt
- **Stock → Entrepot** (Many-to-One)
- **MouvementStock → Product** (Many-to-One) : Plusieurs mouvements peuvent référencer le même produit
  - Foreign key : `fk_mouvement_stock_product` → `erp_product.products.id`
- **MouvementStock → Entrepot** (Many-to-One)

## 🔧 Fonctionnalités

### Gestion des Produits
- **Note importante** : Les produits sont gérés via le module `product` (base de données `erp_product`)
- Ce module référence la table `products` existante du module product
- Les opérations GET sont disponibles pour consulter les produits
- Les opérations POST/PUT/DELETE doivent être effectuées via le module product
- Recherche par référence interne ou nom

### Gestion des Stocks
- Création ou mise à jour automatique du stock par entrepôt/produit
- Consultation des stocks par entrepôt ou par produit
- **Contrainte d'unicité sur (entrepot_id, product_id)** : Un produit ne peut avoir qu'un seul stock par entrepôt
- **Plusieurs stocks peuvent référencer le même produit** : Le même produit peut être en stock dans plusieurs entrepôts différents
- **Foreign key vers erp_product.products** : Garantit l'intégrité référentielle avec la table products

### Gestion des Mouvements de Stock
- Création de mouvements (entrée, sortie, transfert, inventaire, ajustement)
- Mise à jour automatique du stock lors de la création d'un mouvement
- Recalcul automatique du stock lors de la suppression d'un mouvement
- Historique complet avec stock avant/après
- Filtrage par produit, entrepôt, type, date, document

## 📡 APIs Disponibles

### Products

- `POST /api/stock/products` - Créer un produit
- `GET /api/stock/products` - Récupérer tous les produits (avec pagination et filtres)
- `GET /api/stock/products/:id` - Récupérer un produit par ID
- `PUT /api/stock/products/:id` - Mettre à jour un produit
- `DELETE /api/stock/products/:id` - Supprimer un produit

### Stock

Chaque ligne **`stock`** porte **`station_id`** et **`user_id`**. Sur les **POST / PUT**, ces champs sont **obligatoires dans le body** (entiers positifs, sans repli sur l’entrepôt). Sur les **GET** (listes, détail, quantité par produit) et **DELETE**, **`station_id` et `user_id` sont obligatoires en query string** pour filtrer / vérifier la ligne.

- `POST /api/stock` - Créer ou mettre à jour un stock (`station_id`, `user_id` **obligatoires** dans le body)
- `POST /api/stock/set-quantity` - Définir la quantité (`station_id`, `user_id` **obligatoires** dans le body)
- `POST /api/stock/transfer` - Transfert (`station_id`, `user_id` **obligatoires** dans le body ; champs `*_sortie` / `*_entree` optionnels par jambe)
- `GET /api/stock` - Liste (`?station_id=&user_id=` **obligatoires** + pagination / filtres entrepôt-produit)
- `GET /api/stock/:id` - Détail (`?station_id=&user_id=` **obligatoires**, doivent correspondre à la ligne)
- `GET /api/stock/entrepot/:entrepot_id` - Par entrepôt (`station_id`, `user_id` **obligatoires** en query)
- `GET /api/stock/product/:product_id` - Quantité totale / détail (`station_id`, `user_id` **obligatoires** en query)
- `PUT /api/stock/:id` - Mise à jour (`quantity`, `station_id`, `user_id` **obligatoires** dans le body)
- `DELETE /api/stock/:id` - Suppression (`station_id`, `user_id` **obligatoires** en query, cohérents avec la ligne)

### Mouvements Stock

Chaque ligne `mouvement_stock` porte **`station_id`** et **`user_id`** (obligatoires en base), fournis par le client.  
Sur **`POST /api/mouvements-stock`**, le body inclut `station_id` et `user_id` tels qu’envoyés (pas d’obligation d’égalité avec l’entrepôt).  
Sur **`GET`** (liste, par produit, par entrepôt), filtres optionnels : `?station_id=` et `?user_id=`.  
Sur **`POST /api/stock/transfer`**, les deux mouvements utilisent en priorité le body : `station_id` / `user_id` (appliqués aux deux jambe si les champs par jambe ne sont pas fournis), ou `station_id_sortie`, `user_id_sortie`, `station_id_entree`, `user_id_entree` ; à défaut, repli sur les `station_id` / `user_id` des entrepôts.

- `POST /api/mouvements-stock` - Créer un mouvement de stock (met à jour automatiquement le stock)
- `GET /api/mouvements-stock` - Récupérer tous les mouvements (avec pagination et filtres)
- `GET /api/mouvements-stock/:id` - Récupérer un mouvement par ID
- `GET /api/mouvements-stock/product/:product_id` - Récupérer les mouvements d'un produit (**`station_id` et `user_id` obligatoires**, en query ou dans le body)
- `GET /api/mouvements-stock/entrepot/:entrepot_id` - Récupérer les mouvements d'un entrepôt
- `DELETE /api/mouvements-stock/:id` - Supprimer un mouvement (recalcule automatiquement le stock)

## 📝 Types de Mouvements

- **BON RECEPTION** : Ajoute de la quantité au stock (réception de marchandise)
- **BON LIVRAISON** : Retire de la quantité du stock (livraison à un client, vérifie la disponibilité)
- **AVOIR** : Ajoute de la quantité au stock (retour de marchandise, avoir)
- **BON TRANSFERT** : Retire de la quantité du stock (transfert vers un autre entrepôt, vérifie la disponibilité)
- **INVENTAIRE** : Ajoute de la quantité au stock (ajustement d'inventaire)

## 🔄 Comportement Automatique

### Lors de la création d'un mouvement :
1. Vérifie que le produit et l'entrepôt existent
2. Récupère le stock actuel (ou 0 si inexistant)
3. Calcule le nouveau stock selon le type de mouvement
4. Vérifie la disponibilité pour les sorties
5. Crée le mouvement avec stock_avant et stock_apres
6. Met à jour ou crée le stock

### Lors de la suppression d'un mouvement :
1. Récupère le mouvement à supprimer
2. Récupère le stock actuel
3. Annule l'effet du mouvement (inverse l'opération)
4. Met à jour le stock
5. Supprime le mouvement

## 📋 Exemples

Voir les fichiers :
- `examples_products.json`
- `examples_stock.json`
- `examples_mouvements_stock.json`
