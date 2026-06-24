# 🔧 Guide de résolution : Erreur de connexion MariaDB

## Problème
```
Host 'localhost' is not allowed to connect to this MariaDB server
```

## ✅ Solutions appliquées automatiquement

### 1. Modification du code
Les fichiers suivants ont été modifiés pour forcer l'utilisation de `127.0.0.1` au lieu de `localhost` :
- `models/index.js` - Configuration Sequelize
- `models/db.js` - Configuration MySQL2

Le code convertit maintenant automatiquement `localhost` en `127.0.0.1` pour éviter les problèmes de permissions.

## 🔨 Solutions manuelles (si le problème persiste)

### Solution 1 : Vérifier le fichier .env
Assurez-vous que votre fichier `.env` contient :
```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=module_paiement
DB_PORT=3307
```

### Solution 2 : Corriger les permissions MySQL/MariaDB

1. **Connectez-vous à MySQL/MariaDB en tant qu'administrateur :**
   ```bash
   mysql -u root -p
   ```

2. **Exécutez le script SQL de correction :**
   ```bash
   mysql -u root -p < fix_mysql_permissions.sql
   ```
   
   Ou copiez-collez les commandes suivantes dans MySQL :
   ```sql
   -- Vérifier les utilisateurs existants
   SELECT user, host FROM mysql.user WHERE user = 'root';
   
   -- Créer/autoriser l'utilisateur pour localhost
   CREATE USER IF NOT EXISTS 'root'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
   
   -- Créer/autoriser l'utilisateur pour 127.0.0.1
   CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY 'votre_mot_de_passe';
   
   -- Accorder les privilèges
   GRANT ALL PRIVILEGES ON module_paiement.* TO 'root'@'localhost';
   GRANT ALL PRIVILEGES ON module_paiement.* TO 'root'@'127.0.0.1';
   GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost' WITH GRANT OPTION;
   GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION;
   
   -- Appliquer les changements
   FLUSH PRIVILEGES;
   
   -- Vérifier les permissions
   SHOW GRANTS FOR 'root'@'localhost';
   SHOW GRANTS FOR 'root'@'127.0.0.1';
   ```

   **⚠️ IMPORTANT :** Remplacez `'votre_mot_de_passe'` et `module_paiement` par vos valeurs réelles.

### Solution 3 : Vérifier la configuration MariaDB

Vérifiez le fichier de configuration MariaDB (`my.cnf` ou `my.ini`) :
```ini
[mysqld]
bind-address = 127.0.0.1
# ou
bind-address = 0.0.0.0  # pour accepter toutes les connexions
```

### Solution 4 : Redémarrer le service MariaDB

Après avoir modifié les permissions, redémarrez le service :
```bash
# Windows (Services)
net stop MySQL
net start MySQL

# Ou via Services.msc
```

## 🧪 Test de connexion

Pour tester si la connexion fonctionne maintenant :
```bash
cd module-paiement
npm start
# ou
nodemon app.js
```

Vous devriez voir :
```
✅ Connexion à la base de données établie
✅ Base de données connectée
🚀 Serveur Module Paiement lancé sur http://...
```

## 📝 Notes

- Le code a été modifié pour convertir automatiquement `localhost` en `127.0.0.1`
- Si vous utilisez un autre utilisateur que `root`, modifiez le script SQL en conséquence
- En production, évitez d'utiliser `root` et créez un utilisateur dédié avec des permissions limitées



