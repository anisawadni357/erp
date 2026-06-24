# API PATCH /api/products/:id - Mettre à jour valeur_unitaire

## Description
Cette API permet de mettre à jour uniquement le champ `valeur_unitaire` d'un produit existant.

## Endpoint
```
PATCH /api/products/:id
```

## Méthode HTTP
`PATCH`

## Paramètres d'URL
- `id` (requis) : ID du produit à mettre à jour

## Corps de la requête
```json
{
  "valeur_unitaire": number
}
```

### Paramètres du corps
- `valeur_unitaire` (requis) : Nombre décimal représentant la valeur unitaire du produit

## Exemple de requête
```bash
curl -X PATCH http://localhost:4000/api/products/123 \
  -H "Content-Type: application/json" \
  -d '{
    "valeur_unitaire": 150.50
  }'
```

## Réponses

### Succès (200 OK)
```json
{
  "message": "valeur_unitaire mis à jour avec succès",
  "product": {
    "id": 123,
    "nom": "Produit exemple",
    "valeur_unitaire": "150.500",
    "station_id": 1,
    "client_id": 1,
    // ... autres champs du produit avec relations
  }
}
```

### Erreur - Produit introuvable (404)
```json
{
  "message": "Produit introuvable"
}
```

### Erreur - Champ manquant (400)
```json
{
  "message": "Le champ valeur_unitaire est requis",
  "error": "valeur_unitaire doit être fourni dans le corps de la requête"
}
```

### Erreur - Valeur invalide (400)
```json
{
  "message": "valeur_unitaire doit être un nombre valide",
  "error": "Valeur reçue: invalid"
}
```

### Erreur - Serveur (500)
```json
{
  "message": "Erreur serveur",
  "error": "Message d'erreur détaillé"
}
```

## Notes importantes
- Cette API met à jour uniquement le champ `valeur_unitaire`
- Le produit retourné inclut toutes ses relations (liste_prix, informations_logistique, taxes)
- Le produit est enrichi avec les données des paramètres (unité, catégorie, marque, TVA)
- La valeur est stockée avec une précision de 3 décimales (DECIMAL(15, 3))

## Exemples d'utilisation

### Mettre à jour avec une valeur positive
```json
{
  "valeur_unitaire": 250.750
}
```

### Mettre à jour avec zéro
```json
{
  "valeur_unitaire": 0
}
```

### Mettre à jour avec une valeur décimale
```json
{
  "valeur_unitaire": 99.999
}
```
