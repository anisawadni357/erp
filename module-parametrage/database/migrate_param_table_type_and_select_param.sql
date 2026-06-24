-- À exécuter sur une base qui a déjà les tables sans `type` ni `select_param`

ALTER TABLE param_table
    ADD COLUMN type ENUM('varchar', 'double', 'date', 'select') NOT NULL DEFAULT 'varchar'
    AFTER libelle_champ;

CREATE TABLE IF NOT EXISTS select_param (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    libelle VARCHAR(500) NOT NULL,
    code VARCHAR(255) NULL,
    couleur VARCHAR(64) NULL,
    param_table_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_select_param_table (param_table_id),
    CONSTRAINT fk_select_param_param_table
        FOREIGN KEY (param_table_id) REFERENCES param_table (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
