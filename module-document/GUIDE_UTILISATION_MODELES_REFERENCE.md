# Guide d'Utilisation des Modèles de Référence

Ce guide explique comment utiliser les modèles de référence pour générer automatiquement les `ref_externe` des documents.

## 📋 Vue d'ensemble

Le système permet de choisir parmi 5 modèles de référence différents lors de la création d'un document. Chaque modèle génère un format de référence unique.

## 🔢 Modèles Disponibles

| Modèle | Format | Exemple |
|--------|--------|---------|
| **1** | `FAC-00000X` | `FAC-000001` |
| **2** | `FAC-2026-00000X` | `FAC-2026-000001` |
| **3** | `2026-00000X` | `2026-000001` |
| **4** | `202600000X` | `2026000001` |
| **5** | `00000X` | `000001` |

## 🚀 Processus Complet

### Étape 1: Récupérer les modèles disponibles

Avant de créer un document, vous pouvez récupérer tous les modèles disponibles :

```bash
GET /api/documents/reference-model/all
```

**Réponse :**
```json
{
  "success": true,
  "message": "Tous les modèles de référence récupérés avec succès",
  "data": [
    {
      "id": 1,
      "model_type": 1,
      "current_counter": 5,
      "prefix": "FAC",
      "description": "Modèle 1: FAC-00000X",
      "created_at": "2026-02-11T10:00:00.000Z",
      "updated_at": "2026-02-11T10:00:00.000Z"
    },
    {
      "id": 2,
      "model_type": 2,
      "current_counter": 3,
      "prefix": "FAC",
      "description": "Modèle 2: FAC-2026-00000X",
      "created_at": "2026-02-11T10:00:00.000Z",
      "updated_at": "2026-02-11T10:00:00.000Z"
    },
    ...
  ]
}
```

### Étape 2: Créer un document avec un modèle spécifique

Lors de la création d'un document, vous pouvez spécifier le modèle de référence à utiliser :

```bash
POST /api/documents
Content-Type: application/json

{
  "user_id": 4,
  "station_id": 8,
  "type_document_id": 8,
  "statut_id": 9,
  "reference_model_type": 2,  // ← Choisir le modèle 2
  "date": "2026-02-11",
  "date_livraison": "2026-02-11",
  "total_ht": "1000.000",
  "total_tva": "200.000",
  "total_ttc": "1200.000",
  "timbre_fiscal": "0.600",
  "net_payer": "1200.600",
  "lignes_document": [
    {
      "libelle": "Produit Test",
      "qnt": 1,
      "prix_ht": "1000.000",
      "tva": 20,
      "product_id": 170,
      "taxe_id": 39
    }
  ]
}
```

**Réponse :**
```json
{
  "success": true,
  "message": "Document créé avec succès",
  "data": {
    "document": {
      "id": 300,
      "ref_externe": "FAC-2026-000004",  // ← Généré selon le modèle 2
      "reference_model_type": 2,          // ← Modèle utilisé stocké dans le document
      "date": "2026-02-11T00:00:00.000Z",
      ...
    }
  }
}
```

## 📝 Comportement Détaillé

### Cas 1: Modèle spécifié dans la requête

Si vous fournissez `reference_model_type` dans le body :

```json
{
  "reference_model_type": 3,
  ...
}
```

- Le système génère `ref_externe` selon le modèle 3
- Le compteur du modèle 3 est incrémenté
- Le document stocke `reference_model_type: 3`

### Cas 2: Aucun modèle spécifié

Si vous ne fournissez pas `reference_model_type` :

```json
{
  // Pas de reference_model_type
  ...
}
```

- Le système utilise le modèle par défaut (premier modèle trouvé, généralement le modèle 1)
- Le compteur du modèle par défaut est incrémenté
- Le document stocke le modèle utilisé dans `reference_model_type`

### Cas 3: ref_externe fourni manuellement

Si vous fournissez `ref_externe` dans la requête :

```json
{
  "ref_externe": "CUSTOM-REF-001",
  "reference_model_type": 2,
  ...
}
```

- Le `ref_externe` fourni est utilisé tel quel
- Le `reference_model_type` fourni est stocké dans le document
- **Aucun compteur n'est incrémenté** (car la référence est fournie manuellement)

## 🔄 Compteurs Indépendants

Chaque modèle a son propre compteur indépendant :

- **Modèle 1** : Compteur séparé (ex: 5, 6, 7...)
- **Modèle 2** : Compteur séparé (ex: 3, 4, 5...)
- **Modèle 3** : Compteur séparé (ex: 10, 11, 12...)
- etc.

Cela signifie que vous pouvez avoir :
- Document A avec `FAC-000005` (modèle 1, compteur 5)
- Document B avec `FAC-2026-000003` (modèle 2, compteur 3)
- Document C avec `2026-000010` (modèle 3, compteur 10)

## 📊 Exemples d'Utilisation

### Exemple 1: Créer une facture avec le modèle 1

```bash
POST /api/documents
{
  "reference_model_type": 1,
  "type_document_id": 11,  // Facture
  "user_id": 4,
  "statut_id": 9,
  ...
}
```

**Résultat :** `ref_externe: "FAC-000001"` (si c'est le premier document avec modèle 1)

### Exemple 2: Créer une facture avec le modèle 2 (avec année)

```bash
POST /api/documents
{
  "reference_model_type": 2,
  "type_document_id": 11,  // Facture
  "user_id": 4,
  "statut_id": 9,
  ...
}
```

**Résultat :** `ref_externe: "FAC-2026-000001"` (si c'est le premier document avec modèle 2 en 2026)

### Exemple 3: Créer un document sans spécifier de modèle

```bash
POST /api/documents
{
  // Pas de reference_model_type
  "type_document_id": 8,
  "user_id": 4,
  "statut_id": 9,
  ...
}
```

**Résultat :** Utilise le modèle par défaut (généralement modèle 1)

## 🔍 Récupérer le Modèle d'un Document

Lorsque vous récupérez un document, vous pouvez voir quel modèle a été utilisé :

```bash
GET /api/documents/300
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "document": {
      "id": 300,
      "ref_externe": "FAC-2026-000004",
      "reference_model_type": 2,  // ← Modèle utilisé
      ...
    }
  }
}
```

## ⚙️ Gestion des Compteurs

### Réinitialiser un compteur

Si vous voulez réinitialiser le compteur d'un modèle :

```bash
POST /api/documents/reference-model/reset-counter
{
  "counter": 0,
  "model_type": 2  // Optionnel, réinitialise le modèle spécifié
}
```

### Mettre à jour le modèle par défaut

```bash
PUT /api/documents/reference-model/config
{
  "model_type": 2,
  "prefix": "FAC"
}
```

## ⚠️ Notes Importantes

1. **Validation** : Le `reference_model_type` doit être un entier entre 1 et 5
2. **Compteurs** : Chaque modèle maintient son propre compteur séparé
3. **Année** : Les modèles 2, 3 et 4 utilisent l'année actuelle dynamiquement
4. **Stockage** : Le modèle utilisé est toujours stocké dans `reference_model_type` du document
5. **Préfixe** : Les modèles 1 et 2 utilisent le préfixe (par défaut "FAC")

## 🐛 Dépannage

### Problème : Le modèle n'est pas appliqué

**Solution :** Vérifiez que :
- Le `reference_model_type` est un entier entre 1 et 5
- La table `reference_model_config` contient les modèles (exécutez le script SQL)
- Le `ref_externe` n'est pas fourni manuellement dans la requête

### Problème : Le compteur ne s'incrémente pas

**Solution :** 
- Chaque modèle a son propre compteur
- Si vous utilisez le modèle 1, seul le compteur du modèle 1 s'incrémente
- Vérifiez le compteur du bon modèle avec `GET /api/documents/reference-model/all`

### Problème : Format de référence incorrect

**Solution :**
- Vérifiez que le modèle existe dans `reference_model_config`
- Vérifiez que le `prefix` est défini pour les modèles 1 et 2
- L'année est récupérée automatiquement depuis `new Date().getFullYear()`
