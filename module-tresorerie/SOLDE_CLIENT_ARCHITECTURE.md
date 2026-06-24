# Architecture du calcul de `solde_client`

## Vue d'ensemble

Le `solde_client` est un solde calculé qui agrège plusieurs sources de données pour donner une vue complète de la situation financière d'un client.

## Formule de calcul

```
solde_client = solde_avance 
             + SUM(montant WHERE type_paiement='debit' AND depuis_avoir=1)  -- paiements avoir (augmente)
             - SUM(montant WHERE type_paiement='credit' AND depuis_avoir=0 AND document_id IS NOT NULL AND type_operation != 'avance_espece')  -- paiements facture (diminue)
```

**Note** : Les avances (`type_operation='avance_espece'`) sont exclues des paiements facture car elles sont déjà incluses dans `solde_avance`.

## Composants

### 1. `solde_avance`
- **Source** : `erp_tresorerie.solde_avance_client`
- **Description** : Somme de tous les soldes d'avance pour le client (toutes stations confondues)
- **Impact** : Augmente le `solde_client`

### 2. Paiements avoir
- **Source** : `erp_tresorerie.tresorerie`
- **Conditions** : `type_paiement = 'debit'` ET `depuis_avoir = 1`
- **Description** : Paiements provenant d'avoirs (crédits clients)
- **Impact** : **Augmente** le `solde_client` (le client reçoit de l'argent)

### 3. Paiements facture
- **Source** : `erp_tresorerie.tresorerie`
- **Conditions** : `type_paiement = 'credit'` ET `depuis_avoir = 0` ET `document_id IS NOT NULL` ET `type_operation != 'avance_espece'`
- **Description** : Paiements de factures/documents (exclut les avances qui sont déjà dans `solde_avance`)
- **Impact** : **Diminue** le `solde_client` (le client paie une facture)
- **Note importante** : Les avances (`type_operation='avance_espece'`) sont exclues car elles sont déjà comptées dans `solde_avance` et ne doivent pas être soustraites deux fois

## Implémentation

### Fonction MySQL : `calculate_solde_client`

La fonction `calculate_solde_client(client_id)` calcule le solde en temps réel en interrogeant :
1. `solde_avance_client` pour le solde d'avance
2. `tresorerie` pour les paiements avoir et facture

### Triggers de synchronisation

Les triggers suivants mettent à jour automatiquement `solde_client` dans `erp_client.clients` :

1. **`sync_solde_client_after_solde_avance_insert`** : Après INSERT dans `solde_avance_client`
2. **`sync_solde_client_after_solde_avance_update`** : Après UPDATE dans `solde_avance_client`
3. **`sync_solde_client_after_solde_avance_delete`** : Après DELETE dans `solde_avance_client`
4. **`sync_solde_client_after_tresorerie_insert`** : Après INSERT dans `tresorerie`
5. **`sync_solde_client_after_tresorerie_update`** : Après UPDATE dans `tresorerie` (gère aussi le changement de `client_id`)
6. **`sync_solde_client_after_tresorerie_delete`** : Après DELETE dans `tresorerie`

## Installation

Exécuter le script SQL :
```sql
source module-tresorerie/database/add_solde_client_with_triggers.sql
```

## Utilisation

Le `solde_client` est automatiquement synchronisé à chaque modification dans :
- `solde_avance_client`
- `tresorerie`

Il est disponible dans le modèle Sequelize `Client` et peut être récupéré via les APIs du module client.

## Exemples

### Exemple 1 : Client avec solde positif
- `solde_avance` = 1000.00
- Paiements avoir = 500.00
- Paiements facture = 300.00
- **`solde_client`** = 1000 + 500 - 300 = **1200.00**

### Exemple 2 : Client avec solde négatif
- `solde_avance` = 200.00
- Paiements avoir = 100.00
- Paiements facture = 500.00
- **`solde_client`** = 200 + 100 - 500 = **-200.00**

## Notes importantes

1. **Performance** : Les triggers appellent la fonction `calculate_solde_client` qui effectue des requêtes SQL. Pour de grandes quantités de données, cela peut impacter les performances.

2. **Cohérence** : Le `solde_client` est toujours calculé en temps réel via la fonction, garantissant la cohérence des données.

3. **Migration** : Après l'exécution du script, tous les clients existants auront leur `solde_client` calculé et synchronisé.
