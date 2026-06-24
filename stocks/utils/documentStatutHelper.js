const { QueryTypes } = require('sequelize');

/**
 * Libellé du statut : statut_documents.titre pour le document documents.id
 * (jointure documents.statut_id → statut_documents.id).
 */
async function getStatutTitreFromDocumentId(documentId) {
    const { sequelizeDocument } = require('../models');
    if (documentId == null || documentId === '') return null;
    const id = Number(documentId);
    if (!Number.isFinite(id) || id <= 0) return null;

    const docDb = process.env.DB_DOCUMENT_NAME || 'erp_document';
    try {
        const rows = await sequelizeDocument.query(
            `SELECT sd.titre AS statut
             FROM \`${docDb}\`.documents d
             INNER JOIN \`${docDb}\`.statut_documents sd ON d.statut_id = sd.id
             WHERE d.id = :documentId
             LIMIT 1`,
            { replacements: { documentId: id }, type: QueryTypes.SELECT }
        );
        return rows && rows[0] && rows[0].statut != null ? String(rows[0].statut).trim() : null;
    } catch (e) {
        console.warn('[getStatutTitreFromDocumentId]', e.message);
        return null;
    }
}

module.exports = { getStatutTitreFromDocumentId };
