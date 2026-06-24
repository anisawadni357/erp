-- Ajouter la table data_export_mapping sur une base existante (ex. erp_parametrage).
-- Exécuter après data_export_format.

CREATE TABLE IF NOT EXISTS data_export_mapping (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    export_format_id INT NOT NULL,
    champ_source VARCHAR(255) NOT NULL,
    colonne_fichier VARCHAR(255) NOT NULL,
    transformation VARCHAR(255) NULL,
    ordre INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_dem_export_format FOREIGN KEY (export_format_id) REFERENCES data_export_format (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    KEY idx_dem_format (export_format_id),
    KEY idx_dem_format_ordre (export_format_id, ordre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
