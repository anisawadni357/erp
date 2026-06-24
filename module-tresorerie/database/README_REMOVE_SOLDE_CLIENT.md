# Suppression de `solde_client` de `solde_avance_client`

## Contexte

L'attribut `solde_client` a été supprimé de la table `solde_avance_client` dans `erp_tresorerie` car il n'est plus nécessaire.

## Raison

Le calcul et le stockage de `solde_client` sont maintenant gérés entièrement dans le backend via la fonction `updateSoldeClientForClient()` dans le module client. Le `solde_client` est stocké uniquement dans `erp_client.clients`.

## Modifications effectuées

### 1. Script SQL
- **Fichier** : `remove_solde_client_from_solde_avance_client.sql`
- **Action** : Supprime la colonne `solde_client` de la table `solde_avance_client`

### 2. Modèle Sequelize
- **Fichier** : `models/solde_avance_client.js`
- **Action** : Suppression de l'attribut `solde_client` du modèle

## Instructions d'exécution

1. **Exécuter le script SQL** :
   ```sql
   -- Exécuter le script remove_solde_client_from_solde_avance_client.sql
   ```

2. **Redémarrer l'application** :
   - Le modèle Sequelize a été mis à jour, redémarrer l'application pour appliquer les changements

## Vérification

Après exécution du script, vérifier que la colonne a bien été supprimée :

```sql
DESCRIBE `erp_tresorerie`.`solde_avance_client`;
```

La colonne `solde_client` ne doit plus apparaître dans la liste.

## Note

Le `solde_client` continue d'exister et d'être mis à jour dans `erp_client.clients` via les APIs du module tresorerie.

## Erreur « Unknown column 'solde_client' in 'NEW' » (PATCH avances-espece)

Si l’API **PATCH** `/api/tresorerie/avances-espece/client/:client_id/station/:station_id` retourne :

```json
{ "success": false, "message": "Erreur lors de la mise à jour du solde avance", "error": "Unknown column 'solde_client' in 'NEW'" }
```

**Cause :** un ou plusieurs triggers sur la table `solde_avance_client` (base `erp_tresorerie`) référencent encore la colonne `solde_client`, qui a été supprimée de cette table.

**Solution efficace (recommandée) :** exécuter le script qui supprime **tous** les triggers sur `solde_avance_client` puis recrée uniquement les triggers corrects :

```bash
mysql -u VOTRE_USER -p erp_tresorerie < module-tresorerie/database/fix_solde_avance_triggers.sql
```

Sous Windows (PowerShell), depuis la racine du projet :

```powershell
Get-Content "module-tresorerie\database\fix_solde_avance_triggers.sql" | mysql -u VOTRE_USER -p erp_tresorerie
```

Ou depuis un client MySQL (Workbench, DBeaver, etc.) : ouvrir `fix_solde_avance_triggers.sql`, sélectionner la base **erp_tresorerie**, puis exécuter tout le script.

Ce script :
1. Supprime **dynamiquement** tous les triggers sur `solde_avance_client` (quel que soit leur nom).
2. Recrée uniquement les 3 triggers qui mettent à jour `erp_client.clients.solde_avance`, sans référencer `solde_client`.
