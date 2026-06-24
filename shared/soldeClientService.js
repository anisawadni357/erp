/**
 * Recalcul et persistance de `solde_client` (erp_client.clients) à partir de la trésorerie.
 * Utilisable par n'importe quel service ayant une instance Sequelize connectée au même MySQL (requêtes cross-schema).
 *
 * @param {import('sequelize').Sequelize} sequelize
 * @param {number|string} clientId
 * @param {import('sequelize').Transaction|null} [transaction]
 * @returns {Promise<number>} nouveau solde_client
 */
async function updateSoldeClientForClient(sequelize, clientId, transaction = null) {
    if (!clientId) {
        throw new Error('clientId est requis');
    }

    const clientIdNum = parseInt(clientId, 10);
    const tx = transaction || undefined;

    try {
        const [soldeData] = await sequelize.query(
            `
            SELECT solde_avance
            FROM \`erp_client\`.clients
            WHERE id = :client_id
        `,
            {
                replacements: { client_id: clientIdNum },
                transaction: tx
            }
        );

        const soldeAvance =
            soldeData && soldeData.length > 0 ? parseFloat(soldeData[0].solde_avance || 0) : 0;

        const [paiementsAvoir] = await sequelize.query(
            `
            SELECT COALESCE(SUM(montant), 0) as total
            FROM \`erp_tresorerie\`.tresorerie
            WHERE client_id = :client_id
              AND type_paiement = 'debit'
              AND CAST(depuis_avoir AS UNSIGNED) = 1
        `,
            {
                replacements: { client_id: clientIdNum },
                transaction: tx
            }
        );

        const totalPaiementsAvoir =
            paiementsAvoir && paiementsAvoir.length > 0
                ? parseFloat(paiementsAvoir[0].total || 0)
                : 0;

        const [paiementsFacture] = await sequelize.query(
            `
            SELECT COALESCE(SUM(montant), 0) as total
            FROM \`erp_tresorerie\`.tresorerie
            WHERE client_id = :client_id
              AND type_paiement = 'credit'
              AND CAST(depuis_avoir AS UNSIGNED) = 0
              AND document_id IS NOT NULL
              AND (type_operation != 'avance_espece' OR type_operation IS NULL)
        `,
            {
                replacements: { client_id: clientIdNum },
                transaction: tx
            }
        );

        const totalPaiementsFacture =
            paiementsFacture && paiementsFacture.length > 0
                ? parseFloat(paiementsFacture[0].total || 0)
                : 0;

        const nouveauSoldeClient = soldeAvance + totalPaiementsAvoir - totalPaiementsFacture;

        const [updateResult] = await sequelize.query(
            `
            UPDATE \`erp_client\`.clients
            SET solde_client = :nouveau_solde,
                updated_at = NOW()
            WHERE id = :client_id
        `,
            {
                replacements: {
                    nouveau_solde: nouveauSoldeClient,
                    client_id: clientIdNum
                },
                transaction: tx
            }
        );

        const affectedRows =
            updateResult && updateResult.affectedRows !== undefined
                ? updateResult.affectedRows
                : updateResult && updateResult.changedRows !== undefined
                  ? updateResult.changedRows
                  : 0;

        console.log(
            `[soldeClientService] client=${clientIdNum} solde=${nouveauSoldeClient} (avance=${soldeAvance}, avoir=${totalPaiementsAvoir}, facture=${totalPaiementsFacture}) rows=${affectedRows}`
        );

        return nouveauSoldeClient;
    } catch (error) {
        console.error(`[soldeClientService] Erreur client ${clientId}:`, error);
        throw error;
    }
}

module.exports = { updateSoldeClientForClient };
