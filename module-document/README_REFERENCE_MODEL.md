# Gestion des Modèles de Référence Externe

Ce document décrit le système de gestion des modèles de référence externe (`ref_externe`) pour les documents.

## 📋 Modèles Disponibles

Le système supporte 5 modèles de référence différents :

1. **Modèle 1** → `FAC-00000X` (ex: FAC-000001)
2. **Modèle 2** → `FAC-2026-00000X` (ex: FAC-2026-000001)
3. **Modèle 3** → `2026-00000X` (ex: 2026-000001)
4. **Modèle 4** → `202600000X` (ex: 2026000001)
5. **Modèle 5** → `00000X` (ex: 000001)

## 🗄️ Structure de la Base de Données

### Table `reference_model_config`

```sql
CREATE TABLE `reference_model_config` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `model_type` int(11) NOT NULL DEFAULT 1 COMMENT 'Type de modèle (1-5)',
  `current_counter` int(11) NOT NULL DEFAULT 0 COMMENT 'Compteur actuel pour générer les références',
  `prefix` varchar(50) DEFAULT NULL COMMENT 'Préfixe optionnel (ex: FAC)',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_model_type` (`model_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

## 🚀 Installation

1. **Exécuter le script SQL** pour créer la table :
   ```bash
   # Exécuter le fichier SQL dans votre base de données
   module-document/database/create_reference_model_config.sql
   ```

2. **Supprimer le trigger SQL** qui génère automatiquement `ref_externe` :
   ```bash
   # Exécuter le fichier SQL pour supprimer le trigger
   module-document/database/remove_ref_externe_trigger.sql
   ```
   ⚠️ **Important** : Le trigger SQL `generate_ref_externe` doit être supprimé car la génération est maintenant gérée entièrement par le backend.

3. **La configuration par défaut** (Modèle 1) sera créée automatiquement.

## 📡 API Endpoints

### 1. Récupérer la Configuration Actuelle

**GET** `/api/documents/reference-model/config`

**Réponse :**
```json
{
  "success": true,
  "message": "Configuration du modèle de référence récupérée avec succès",
  "data": {
    "id": 1,
    "model_type": 1,
    "current_counter": 5,
    "prefix": "FAC",
    "created_at": "2026-02-11T10:00:00.000Z",
    "updated_at": "2026-02-11T10:00:00.000Z"
  }
}
```

### 2. Mettre à Jour le Modèle

**PUT** `/api/documents/reference-model/config`

**Body :**
```json
{
  "model_type": 2,
  "prefix": "FAC"
}
```

**Paramètres :**
- `model_type` (obligatoire) : Entier entre 1 et 5
- `prefix` (optionnel) : Préfixe pour les modèles 1 et 2 (par défaut "FAC")

**Réponse :**
```json
{
  "success": true,
  "message": "Configuration du modèle de référence mise à jour avec succès",
  "data": {
    "id": 1,
    "model_type": 2,
    "current_counter": 5,
    "prefix": "FAC",
    "updated_at": "2026-02-11T10:30:00.000Z"
  }
}
```

### 3. Réinitialiser le Compteur

**POST** `/api/documents/reference-model/reset-counter`

**Body :**
```json
{
  "counter": 0
}
```

**Paramètres :**
- `counter` (optionnel) : Nouvelle valeur du compteur (par défaut 0)

**Réponse :**
```json
{
  "success": true,
  "message": "Compteur de référence réinitialisé à 0",
  "data": {
    "id": 1,
    "model_type": 1,
    "current_counter": 0,
    "prefix": "FAC"
  }
}
```

## 🔄 Fonctionnement

### Génération Automatique

Lors de la création d'un nouveau document (via `POST /api/documents`), la fonction `generateRefExterne()` est appelée automatiquement pour :

1. Récupérer la configuration active du modèle
2. Incrémenter le compteur
3. Générer la référence selon le modèle sélectionné
4. Sauvegarder le nouveau compteur

**Note** : Si `ref_externe` est fourni dans le body de la requête, il sera utilisé tel quel. Sinon, la référence sera générée automatiquement selon le modèle configuré.

### Exemple de Génération

Si le modèle 2 est actif avec un compteur à 5 :

1. Le compteur passe à 6
2. La référence générée sera : `FAC-2026-000006`
3. Le compteur est sauvegardé à 6

## ⚙️ Utilisation dans le Code

### Fonction Helper

```javascript
const generateRefExterne = async (transaction = null) => {
    // Récupère la configuration active
    // Incrémente le compteur
    // Génère la référence selon le modèle
    // Retourne la référence générée
}
```

### Utilisation dans le Contrôleur

```javascript
// Dans createDocument()
const refExterne = await generateRefExterne(transaction);
const document = await Document.create({
    ref_externe: refExterne,
    // ... autres champs
}, { transaction });
```

## 📝 Notes Importantes

1. **Compteur Séquentiel** : Le compteur s'incrémente automatiquement à chaque création de document
2. **Format du Compteur** : Le compteur est formaté avec 6 chiffres (ex: 000001, 000002, etc.)
3. **Année Dynamique** : Pour les modèles 2, 3 et 4, l'année est récupérée dynamiquement depuis `new Date().getFullYear()`
4. **Préfixe** : Le préfixe est utilisé uniquement pour les modèles 1 et 2
5. **Transaction** : La génération de référence utilise une transaction pour garantir la cohérence du compteur

## 🔧 Maintenance

### Changer de Modèle

Pour changer le modèle de référence :

```bash
# Exemple : Passer au modèle 2
curl -X PUT http://localhost:3006/api/documents/reference-model/config \
  -H "Content-Type: application/json" \
  -d '{"model_type": 2, "prefix": "FAC"}'
```

### Réinitialiser le Compteur

```bash
# Réinitialiser à 0
curl -X POST http://localhost:3006/api/documents/reference-model/reset-counter \
  -H "Content-Type: application/json" \
  -d '{"counter": 0}'
```

## 🐛 Dépannage

### Problème : Le compteur ne s'incrémente pas

**Solution :** Vérifier que la table `reference_model_config` existe et contient une configuration.

### Problème : Format de référence incorrect

**Solution :** Vérifier que le `model_type` est valide (1-5) et que le `prefix` est défini pour les modèles 1 et 2.

### Problème : Erreur de transaction

**Solution :** S'assurer que toutes les opérations de génération de référence sont effectuées dans la même transaction que la création du document.
