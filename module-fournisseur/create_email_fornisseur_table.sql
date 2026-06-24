-- Requête SQL pour créer la table email_fornisseur
CREATE TABLE IF NOT EXISTS email_fornisseur (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    fornisseur_id INT NOT NULL,
    station_id INT NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Clé étrangère vers la table fornisseurs
    FOREIGN KEY (fornisseur_id) REFERENCES fornisseurs(id) ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Index pour optimiser les requêtes
    INDEX idx_fornisseur_id (fornisseur_id),
    INDEX idx_user_id (user_id),
    INDEX idx_station_id (station_id),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
