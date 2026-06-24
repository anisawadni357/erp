# Synchronisation du solde_avance depuis erp_tresorerie vers erp_client

## Vue d'ensemble

Le champ `solde_avance` dans la table `clients` de `erp_client` est maintenant synchronisé avec les données de `solde_avance_client` dans `erp_tresorerie`. Cette synchronisation permet d'afficher le solde total des avances d'un client dans toutes les APIs du module client.

## Architecture

### 1. Table `solde_avance_client` (erp_tresorerie)
- Stocke le solde des avances par **client** et par **station**
- Relation: `client_id` → `erp_client.clients.id`
- Un client peut avoir plusieurs entrées (une par station)

### 2. Table `clients` (erp_client)
- Contient un champ `solde_avance` qui représente la **somme totale** de tous les soldes pour ce client (toutes stations confondues)
- Ce champ est synchronisé automatiquement via des triggers MySQL

## Mécanismes de synchronisation

### A. Synchronisation automatique via triggers MySQL

Des triggers MySQL dans `erp_tresorerie` mettent à jour automatiquement `erp_client.clients.solde_avance` :

1. **`sync_solde_avance_to_client_after_insert`** : Après INSERT dans `solde_avance_client`
2. **`sync_solde_avance_to_client_after_update`** : Après UPDATE dans `solde_avance_client`
3. **`sync_solde_avance_to_client_after_delete`** : Après DELETE dans `solde_avance_client`

**Calcul du solde total** : Les triggers calculent la somme de tous les `solde_avance` pour un client donné (toutes stations confondues) :
```sql
SELECT COALESCE(SUM(solde_avance), 0)
FROM erp_tresorerie.solde_avance_client
WHERE client_id = NEW.client_id
```

### B. Synchronisation dans les contrôleurs

Les fonctions suivantes dans `module-tresorerie/controllers/avanceEspeceController.js` synchronisent également le solde :

1. **`createAvanceEspece`** : Après création/mise à jour de `solde_avance_client`
2. **`updateSoldeAvanceClient`** : Après chaque PATCH (mise à jour manuelle du solde ou de la note)

**IMPORTANT** : La synchronisation dans `updateSoldeAvanceClient` se fait **TOUJOURS**, même si seul `note_avance` est modifié. Cela garantit que le `solde_avance` dans `erp_client.clients` est toujours à jour avec la somme totale de tous les soldes pour ce client.

Ces synchronisations garantissent la cohérence même si les triggers ne sont pas activés.

### C. Enrichissement dans les APIs GET du module client

Les APIs GET du module client enrichissent automatiquement les réponses avec le `solde_avance` depuis `erp_tresorerie` :

- **`GET /api/clients`** : Liste tous les clients actifs
- **`GET /api/clients/station/:station_id`** : Liste les clients d'une station
- **`GET /api/clients/station/:station_id/archive`** : Liste les clients archivés d'une station
- **`GET /api/clients/:id`** : Détails d'un client

**Fonction helper** : `enrichClientsWithSoldeAvance(clients, station_id)`
- Récupère le `solde_avance` depuis `erp_tresorerie.solde_avance_client` pour le client et la station spécifiés
- Enrichit les objets client avec `solde_avance`, `note_avance`, et `date_derniere_maj_avance`

## Installation

### 1. Créer les triggers MySQL

Exécuter le script SQL :
```bash
mysql -u root -p < module-tresorerie/database/sync_solde_avance_to_client.sql
```

Ce script :
- Crée les 3 triggers de synchronisation
- Synchronise toutes les valeurs existantes dans `erp_client.clients`

### 2. Vérifier les triggers

```sql
USE erp_tresorerie;
SHOW TRIGGERS LIKE 'sync_solde_avance%';
```

## Utilisation

### Dans les APIs GET du module client

Les APIs retournent automatiquement le `solde_avance` enrichi :

```json
{
  "id": 181,
  "nom_prenom": "topomére",
  "solde_avance": 254.748,
  "note_avance": "Avance en espèce de 254.748 TND",
  "date_derniere_maj_avance": "2026-02-13T10:11:05.000Z",
  ...
}
```

### Calcul du solde

- **Dans `erp_client.clients`** : Somme totale de tous les soldes pour ce client (toutes stations confondues)
- **Dans les APIs GET** : Solde spécifique pour le client et la station demandée (depuis `erp_tresorerie.solde_avance_client`)

## Notes importantes

1. **Performance** : Les triggers MySQL garantissent une synchronisation en temps réel sans impact sur les performances des APIs
2. **Cohérence** : La synchronisation dans les contrôleurs sert de filet de sécurité si les triggers ne sont pas activés
3. **Station spécifique** : Les APIs GET enrichissent avec le solde pour la station spécifiée, tandis que `erp_client.clients.solde_avance` contient la somme totale
4. **Gestion d'erreurs** : Les erreurs de synchronisation dans les contrôleurs sont loggées mais n'interrompent pas la transaction principale

## Fichiers modifiés

- `module-client/controllers/clientController.js` : Ajout de `enrichClientsWithSoldeAvance()` et enrichissement des APIs GET
- `module-tresorerie/controllers/avanceEspeceController.js` : Ajout de la synchronisation dans `createAvanceEspece` et `updateSoldeAvanceClient`
- `module-tresorerie/database/sync_solde_avance_to_client.sql` : Script SQL pour créer les triggers et synchroniser les données existantes
