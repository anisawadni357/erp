# API - Récupérer l'ID du produit dans stock par product_id

## Endpoint

### GET /api/stock/products/by-product-id/:product_id

Récupère l'ID du produit dans la table stock (erp_stocks.products) en utilisant le `product_id` (ID du produit dans erp_product.products).

## Description

Cette API permet de trouver l'ID d'un produit dans la table stock à partir de son `product_id` (référence vers erp_product.products). Utile pour faire le lien entre les produits du module product et les produits du module stock.

## Paramètres

### URL Parameters
- `product_id` (obligatoire) : ID du produit dans erp_product.products

## Réponse en cas de succès

```json
{
  "success": true,
  "message": "Produit trouvé",
  "data": {
    "stock_product_id": 5,
    "product_id": 170,
    "ref_interne": "REF-001",
    "nom": "pontallon cargo"
  }
}
```

### Champs de la réponse
- `stock_product_id` : ID du produit dans la table stock (erp_stocks.products)
- `product_id` : ID du produit dans erp_product.products (identique au paramètre fourni)
- `ref_interne` : Référence interne du produit
- `nom` : Nom du produit

## Réponse en cas d'erreur

### Produit non trouvé (404)
```json
{
  "success": false,
  "message": "Aucun produit trouvé dans stock avec product_id = 170"
}
```

### Paramètre invalide (400)
```json
{
  "success": false,
  "message": "product_id invalide (entier requis)"
}
```

### Erreur serveur (500)
```json
{
  "success": false,
  "message": "Erreur serveur",
  "error": "Message d'erreur détaillé"
}
```

## Exemples d'utilisation

### Exemple avec cURL

```bash
curl -X GET http://127.0.0.1:3008/api/stock/products/by-product-id/170
```

### Exemple avec JavaScript (fetch)

```javascript
const response = await fetch('http://127.0.0.1:3008/api/stock/products/by-product-id/170');
const result = await response.json();

if (result.success) {
  console.log('ID du produit dans stock:', result.data.stock_product_id);
  console.log('Référence interne:', result.data.ref_interne);
  console.log('Nom:', result.data.nom);
} else {
  console.error('Erreur:', result.message);
}
```

### Exemple avec axios

```javascript
const axios = require('axios');

axios.get('http://127.0.0.1:3008/api/stock/products/by-product-id/170')
  .then(response => {
    if (response.data.success) {
      console.log('ID du produit dans stock:', response.data.data.stock_product_id);
    }
  })
  .catch(error => {
    console.error('Erreur:', error.response?.data?.message || error.message);
  });
```

## Notes importantes

1. **Relation entre les tables** : 
   - `product_id` dans erp_stocks.products référence l'ID dans erp_product.products
   - Cette API retourne l'`id` (clé primaire) du produit dans erp_stocks.products

2. **Cas d'usage** :
   - Trouver l'ID stock d'un produit à partir de son ID product
   - Faire le lien entre les modules product et stock
   - Vérifier si un produit existe dans stock

3. **Performance** : 
   - La recherche utilise un index sur `product_id` pour une performance optimale

## Base URL

Par défaut : `http://127.0.0.1:3008`
