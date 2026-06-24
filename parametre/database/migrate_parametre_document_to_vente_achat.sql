-- Migration : ancien schéma parametre_document (type_document_id + colonnes d'affichage)
--               → nouveau schéma (parent seul + table vente_achat).
--
-- Prérequis si ancien schéma détecté :
--   1) Sauvegarde de la base
--   2) create_vente_achat.sql (table vente_achat)
--   3) Ce script
--
-- Si parametre_document n'a plus type_document_id : rien à faire (message affiché).
-- Pour prix_achat_produit / base_calcul_prix_achat : add_prix_achat_parametre_document.sql

USE erp_parametre;

SET @db = DATABASE();

SET @has_old_schema = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = @db
      AND TABLE_NAME = 'parametre_document'
      AND COLUMN_NAME = 'type_document_id'
);

-- ---------------------------------------------------------------------------
-- Ancien schéma : copier les lignes vers vente_achat puis supprimer les colonnes
-- ---------------------------------------------------------------------------
SET @sql_insert = IF(
    @has_old_schema > 0,
    'INSERT INTO `vente_achat` (
      `parametre_document_id`, `station_id`, `type_document_id`,
      `aff_montant_totaux`, `aff_inf_contact`, `aff_courte_desp`, `aff_num_bn_liv`,
      `note`, `label`, `couleur`, `date_paiement`, `nb_date`, `insr_orig_artcl`, `insr_qr_cd`
    )
    SELECT
      pd.`id`, pd.`station_id`, pd.`type_document_id`,
      pd.`aff_montant_totaux`, pd.`aff_inf_contact`, pd.`aff_courte_desp`, pd.`aff_num_bn_liv`,
      pd.`note`, pd.`label`, pd.`couleur`, pd.`date_paiement`, pd.`nb_date`, pd.`insr_orig_artcl`, pd.`insr_qr_cd`
    FROM `parametre_document` pd
    WHERE pd.`type_document_id` IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM `vente_achat` v
        WHERE v.`parametre_document_id` = pd.`id`
          AND v.`type_document_id` = pd.`type_document_id`
      )',
    'SELECT ''Migration vente_achat : parametre_document est déjà au nouveau schéma (pas de type_document_id). Aucun INSERT.'' AS message'
);
PREPARE stmt_insert FROM @sql_insert;
EXECUTE stmt_insert;
DEALLOCATE PREPARE stmt_insert;

-- DROP colonnes une par une (ignorer si déjà absentes)
SET @drop_type = IF(
    @has_old_schema > 0,
    'ALTER TABLE `parametre_document` DROP COLUMN `type_document_id`',
    'SELECT 1'
);
PREPARE s1 FROM @drop_type;
EXECUTE s1;
DEALLOCATE PREPARE s1;

SET @cols_to_drop = 'aff_montant_totaux,aff_inf_contact,aff_courte_desp,aff_num_bn_liv,note,label,couleur,date_paiement,nb_date,insr_orig_artcl,insr_qr_cd';
-- MySQL ne permet pas DROP en boucle simple ; on utilise des blocs conditionnels par colonne

SET @c = 'aff_montant_totaux';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'aff_inf_contact';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'aff_courte_desp';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'aff_num_bn_liv';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'note';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'label';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'couleur';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'date_paiement';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'nb_date';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'insr_orig_artcl';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'insr_qr_cd';
SET @exists = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'parametre_document' AND COLUMN_NAME = @c);
SET @sql = IF(@exists > 0, CONCAT('ALTER TABLE `parametre_document` DROP COLUMN `', @c, '`'), 'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SELECT IF(
    @has_old_schema > 0,
    'Migration terminée : données copiées vers vente_achat, colonnes obsolètes supprimées de parametre_document.',
    'Aucune action : parametre_document est déjà au nouveau schéma.'
) AS resultat;
