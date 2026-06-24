# Implémentation de `solde_client` dans le Backend

## Vue d'ensemble

La mise à jour de `solde_client` est maintenant gérée directement dans le code backend (contrôleurs) plutôt que via des triggers SQL. Cela permet un meilleur contrôle et une meilleure traçabilité.

## Logique de calcul

```
solde_client = solde_avance 
             + SUM(montant WHERE type_paiement='debit' AND depuis_avoir=1)  -- paiements avoir (augmente)
             - SUM(montant WHERE type_paiement='credit' AND depuis_avoir=0)  -- paiements facture (diminue)
```

## Fonction helper : `updateSoldeClient`

Une fonction utilitaire `updateSoldeClient(clientId, transaction, requestId)` a été créée dans `tresorerieController.js` pour :
1. Récupérer `solde_avance` depuis `erp_client.clients`
2. Calculer la somme des paiements avoir (`debit`, `depuis_avoir=1`)
3. Calculer la somme des paiements facture (`credit`, `depuis_avoir=0`, `document_id IS NOT NULL`)
4. Recalculer `solde_client` selon la formule
5. Mettre à jour `solde_client` dans `erp_client.clients`

## Intégration dans les APIs

### 1. POST `/api/tresorerie` (createTresorerie)

**Déclenchement** : Après la création d'une opération de trésorerie

**Conditions** :
- `client_id` est présent
- ET (`type_paiement='debit'` ET `depuis_avoir=1`) OU (`type_paiement='credit'` ET `depuis_avoir=0`)

**Action** : Appelle `updateSoldeClient()` pour recalculer et mettre à jour `solde_client`

### 2. PUT `/api/tresorerie/:id` (updateTresorerie)

**Déclenchement** : Après la mise à jour d'une opération de trésorerie

**Conditions** :
- `client_id` est présent (ancien ou nouveau)
- ET c'est un paiement avoir ou facture (ancien ou nouveau)

**Action** : 
- Met à jour `solde_client` pour l'ancien `client_id` si nécessaire
- Met à jour `solde_client` pour le nouveau `client_id` si différent ou si les conditions ont changé

### 3. DELETE `/api/tresorerie/:id` (deleteTresorerie)

**Déclenchement** : Après l'annulation d'une opération de trésorerie

**Conditions** :
- `client_id` est présent
- ET c'était un paiement avoir ou facture

**Action** : Appelle `updateSoldeClient()` pour recalculer `solde_client` (le paiement étant annulé, il sera exclu du calcul)

## Exemples

### Exemple 1 : Création d'un paiement avoir

```json
POST /api/tresorerie
{
  "client_id": 181,
  "type_paiement": "debit",
  "depuis_avoir": true,
  "montant": 500.00,
  ...
}
```

**Résultat** : `solde_client` augmente de 500.00

### Exemple 2 : Création d'un paiement facture

```json
POST /api/tresorerie
{
  "client_id": 181,
  "type_paiement": "credit",
  "depuis_avoir": false,
  "document_id": 123,
  "montant": 300.00,
  ...
}
```

**Résultat** : `solde_client` diminue de 300.00

## Avantages de cette approche

1. **Contrôle total** : La logique est dans le code, facile à déboguer et modifier
2. **Traçabilité** : Les logs permettent de suivre chaque mise à jour
3. **Gestion d'erreurs** : Les erreurs de mise à jour de `solde_client` n'empêchent pas la création de l'opération de trésorerie
4. **Cohérence** : Le calcul est toujours basé sur toutes les données actuelles (recalcul complet)

## Notes importantes

1. **Avances en espèce** : Les avances (`type_operation='avance_espece'`) ne déclenchent pas la mise à jour de `solde_client` car elles sont déjà comptées dans `solde_avance`

2. **Transactions** : Toutes les mises à jour de `solde_client` sont effectuées dans la même transaction que l'opération de trésorerie pour garantir la cohérence

3. **Performance** : Le recalcul complet peut être coûteux pour les clients avec beaucoup de paiements. Si nécessaire, une approche incrémentale peut être implémentée.

4. **Synchronisation** : `solde_avance` doit être synchronisé depuis `solde_avance_client` avant que `solde_client` soit calculé (géré par les triggers existants)
