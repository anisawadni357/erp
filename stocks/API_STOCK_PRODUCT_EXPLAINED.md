# API GET /api/stock/product/:product_id - Explication détaillée

## Tables utilisées

Cette API cherche dans **plusieurs tables** dans l'ordre suivant :

### 1. Table `stock.products` (erp_stocks.products)
- **Recherche 1** : Cherche un produit avec `id = product_id` (où product_id est le paramètre de l'URL)
- **Recherche 2** : Si non trouvé, cherche un produit avec `product_id = product_id` (où product_id est le champ qui référence erp_product.products)

### 2. Table `stock` (erp_stocks.stock)
- **Recherche directe** : Cherche directement dans stock avec `product_id = product_id`
- Cette recherche permet de trouver des stocks même si le produit n'existe pas dans stock.products

### 3. Table `erp_product.products` (vérification)
- Si le produit n'est trouvé nulle part, vérifie s'il existe dans erp_product.products pour donner des informations utiles

## Comportement de l'API

### Cas 1 : Produit trouvé dans stock.products avec ID
```
product_id = 5 (ID dans stock.products)
→ Trouve le produit dans stock.products avec id=5
→ Cherche les stocks dans stock avec product_id=5
→ Retourne les stocks
```

### Cas 2 : Produit trouvé dans stock.products avec product_id
```
product_id = 170 (ID dans erp_product.products)
→ Ne trouve pas avec id=170 dans stock.products
→ Trouve le produit dans stock.products avec product_id=170
→ Cherche les stocks dans stock avec product_id=<id_du_produit_trouvé>
→ Retourne les stocks
```

### Cas 3 : Produit trouvé directement dans stock
```
product_id = 5
→ Ne trouve pas dans stock.products
→ Trouve directement des stocks dans stock avec product_id=5
→ Retourne les stocks (même si le produit n'existe pas dans stock.products)
```

### Cas 4 : Produit introuvable
```
product_id = 999
→ Ne trouve pas dans stock.products
→ Ne trouve pas dans stock
→ Vérifie dans erp_product.products
→ Retourne 404 avec informations détaillées
```

## Structure des tables

### Table `stock.products`
```sql
id (PK)              -- ID du produit dans stock
product_id           -- ID du produit dans erp_product.products (peut être null)
ref_interne          -- Référence interne
nom                  -- Nom du produit
```

### Table `stock`
```sql
id (PK)
entrepot_id          -- ID de l'entrepôt
product_id           -- ID du produit dans stock.products (référence stock.products.id)
quantity             -- Quantité en stock
```

## Exemple de requête et réponse

### Requête
```bash
GET /api/stock/product/5
```

### Réponse si trouvé
```json
{
  "success": true,
  "message": "Stocks récupérés avec succès",
  "data": {
    "product_id": 5,
    "stock_product_id": 5,
    "product": {
      "id": 5,
      "product_id": 170,
      "ref_interne": "REF-001",
      "nom": "pontallon cargo"
    },
    "total_quantity": 100.000,
    "stocks_by_entrepot": [
      {
        "entrepot_id": 1,
        "entrepot_nom": "Entrepôt principal",
        "quantity": 100.000
      }
    ],
    "nombre_entrepots": 1,
    "table_source": "stock.products puis stock (produit trouvé dans stock.products)"
  }
}
```

## Logs de débogage

L'API génère des logs détaillés pour comprendre ce qui se passe :
- `🔍 Recherche des stocks pour product_id X...`
- `✅ Produit trouvé dans stock.products...`
- `⚠️ Produit non trouvé...`
- `📊 Stocks trouvés...`

Consultez les logs du serveur pour voir exactement où le produit est recherché et trouvé.
