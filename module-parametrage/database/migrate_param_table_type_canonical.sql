-- Optionnel : aligner défaut SQL et anciennes valeurs sur les types canoniques (voir utils/paramTypes.js)
-- Exécuter une fois après déploiement du front / API.

ALTER TABLE param_table
    MODIFY COLUMN type VARCHAR(64) NOT NULL DEFAULT 'texte';

UPDATE param_table SET type = 'texte' WHERE type = 'varchar';
UPDATE param_table SET type = 'nombre' WHERE type = 'double';
UPDATE param_table SET type = 'liste' WHERE type = 'select';
