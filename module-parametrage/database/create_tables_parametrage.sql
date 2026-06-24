-- Schéma complet module paramétrage (nouvelle base). Encodage : utf8mb4

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS ref_data_module (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(32) NOT NULL,
    libelle VARCHAR(500) NULL,
    table_db VARCHAR(255) NULL,
    ordre SMALLINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_ref_data_module_code (code),
    INDEX idx_ref_data_module_table (table_db)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_module_settings (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    module_id INT NOT NULL,
    champs_perso_actifs TINYINT(1) NOT NULL DEFAULT 0,
    groupes_actifs TINYINT(1) NOT NULL DEFAULT 0,
    tags_actifs TINYINT(1) NOT NULL DEFAULT 0,
    variantes_actives TINYINT(1) NOT NULL DEFAULT 0,
    max_champs_perso INT NULL,
    historisation TINYINT(1) NOT NULL DEFAULT 0,
    filtres_avances TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_data_module_settings_station_module (station_id, module_id),
    CONSTRAINT fk_data_module_settings_module FOREIGN KEY (module_id) REFERENCES ref_data_module (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_data_module_settings_station (station_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_module_usage (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    module_id INT NOT NULL,
    promo_declenchement TINYINT(1) NOT NULL DEFAULT 0,
    promo_exclusion TINYINT(1) NOT NULL DEFAULT 0,
    promo_regroupement TINYINT(1) NOT NULL DEFAULT 0,
    tarif_regles TINYINT(1) NOT NULL DEFAULT 0,
    tarif_generation_prix TINYINT(1) NOT NULL DEFAULT 0,
    reporting_bi TINYINT(1) NOT NULL DEFAULT 0,
    reporting_exports TINYINT(1) NOT NULL DEFAULT 0,
    workflow_validations TINYINT(1) NOT NULL DEFAULT 0,
    workflow_automatisations TINYINT(1) NOT NULL DEFAULT 0,
    recherche_simple TINYINT(1) NOT NULL DEFAULT 0,
    recherche_avancee TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_data_module_usage_station_module (station_id, module_id),
    CONSTRAINT fk_data_module_usage_module FOREIGN KEY (module_id) REFERENCES ref_data_module (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_data_module_usage_station (station_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS param_table (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    table_db_id INT NOT NULL,
    champ_db VARCHAR(255) NOT NULL,
    libelle_champ VARCHAR(500) NULL,
    type VARCHAR(64) NOT NULL DEFAULT 'texte',
    ordre SMALLINT NOT NULL DEFAULT 0,
    groupe VARCHAR(255) NULL,
    description TEXT NULL,
    placeholder VARCHAR(500) NULL,
    valeur_defaut TEXT NULL,
    obligatoire TINYINT(1) NOT NULL DEFAULT 0,
    actif TINYINT(1) NOT NULL DEFAULT 1,
    unique_value TINYINT(1) NOT NULL DEFAULT 0,
    lecture_seule TINYINT(1) NOT NULL DEFAULT 0,
    utilise_dans VARCHAR(500) NULL,
    options_json JSON NULL,
    display_json JSON NULL,
    api_json JSON NULL,
    usage_json JSON NULL,
    station_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_param_table_station_table_champ (station_id, table_db_id, champ_db),
    INDEX idx_param_table_station_user (station_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coordinate_param (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    param_table_id INT NOT NULL,
    station_id INT NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id INT NOT NULL,
    valeur TEXT NULL,
    valeur_json JSON NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_coordinate_param_table (param_table_id),
    INDEX idx_coordinate_param_station_entity (station_id, entity_type, entity_id),
    CONSTRAINT fk_coordinate_param_param_table
        FOREIGN KEY (param_table_id) REFERENCES param_table (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS param_rule (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    table_db_id INT NOT NULL,
    champ_source VARCHAR(255) NOT NULL,
    operateur VARCHAR(64) NOT NULL,
    valeur_comparaison TEXT NULL,
    action VARCHAR(64) NOT NULL,
    champ_cible VARCHAR(255) NULL,
    priorite INT NOT NULL DEFAULT 0,
    statut VARCHAR(32) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_param_rule_station_table_id (station_id, table_db_id),
    CONSTRAINT fk_param_rule_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS param_audit_log (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    table_db_id INT NOT NULL,
    logged_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    user_id INT NOT NULL,
    action VARCHAR(64) NOT NULL,
    objet VARCHAR(500) NULL,
    ancienne_valeur TEXT NULL,
    nouvelle_valeur TEXT NULL,
    source VARCHAR(255) NULL,
    INDEX idx_param_audit_station_table_id (station_id, table_db_id),
    INDEX idx_param_audit_logged (logged_at),
    INDEX idx_param_audit_user (user_id),
    CONSTRAINT fk_param_audit_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_import_format (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    table_db_id INT NOT NULL,
    nom VARCHAR(255) NOT NULL,
    extension VARCHAR(32) NULL,
    description TEXT NULL,
    config_json JSON NULL,
    actif TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_import_format_station_table_id (station_id, table_db_id),
    CONSTRAINT fk_import_format_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_import_mapping (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    import_format_id INT NOT NULL,
    colonne_fichier VARCHAR(255) NOT NULL,
    champ_cible VARCHAR(255) NOT NULL,
    transformation VARCHAR(255) NULL,
    CONSTRAINT fk_import_mapping_format FOREIGN KEY (import_format_id) REFERENCES data_import_format (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_import_mapping_format (import_format_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_export_format (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    table_db_id INT NOT NULL,
    nom VARCHAR(255) NOT NULL,
    type VARCHAR(64) NOT NULL,
    config_json JSON NULL,
    actif TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_export_format_station_table_id (station_id, table_db_id),
    CONSTRAINT fk_export_format_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS data_export_destination (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    table_db_id INT NULL,
    table_db VARCHAR(255) NOT NULL,
    export_format_id INT NOT NULL,
    type_destination VARCHAR(64) NOT NULL,
    config_json JSON NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_export_dest_format FOREIGN KEY (export_format_id) REFERENCES data_export_format (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_export_dest_station_table (station_id, table_db),
    INDEX idx_export_dest_station_table_id (station_id, table_db_id),
    CONSTRAINT fk_export_dest_table_db_id FOREIGN KEY (table_db_id) REFERENCES ref_data_module (id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
