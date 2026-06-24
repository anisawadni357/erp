/**
 * Helpers pour champs_ajoutes (champs personnalisés document).
 */

function normalizeChampsAjoutesInput(champs) {
    if (!Array.isArray(champs)) return [];
    const byNom = new Map();
    let ordreAuto = 0;
    for (const item of champs) {
        if (!item || typeof item !== 'object') continue;
        const nom = String(item.nom ?? '').trim();
        if (!nom) continue;
        const ordreRaw = item.ordre;
        const ordre =
            ordreRaw !== undefined && ordreRaw !== null && !Number.isNaN(parseInt(ordreRaw, 10))
                ? parseInt(ordreRaw, 10)
                : ordreAuto++;
        const valeur =
            item.valeur === undefined || item.valeur === null ? null : String(item.valeur);
        byNom.set(nom, { nom, valeur, ordre });
    }
    return Array.from(byNom.values());
}

async function createChampsAjoutesForDocument(ChampAjoute, documentId, champs, transaction) {
    const rows = normalizeChampsAjoutesInput(champs);
    const created = [];
    for (const row of rows) {
        const record = await ChampAjoute.create(
            {
                document_id: documentId,
                nom: row.nom,
                valeur: row.valeur,
                ordre: row.ordre
            },
            { transaction }
        );
        created.push(record);
    }
    return created;
}

async function replaceChampsAjoutesForDocument(ChampAjoute, documentId, champs, transaction) {
    await ChampAjoute.destroy({ where: { document_id: documentId }, transaction });
    return createChampsAjoutesForDocument(ChampAjoute, documentId, champs, transaction);
}

function buildIncludeChampsAjoutes(ChampAjoute) {
    return {
        model: ChampAjoute,
        as: 'champs_ajoutes',
        required: false,
        separate: true,
        order: [
            ['ordre', 'ASC'],
            ['id', 'ASC']
        ]
    };
}

module.exports = {
    normalizeChampsAjoutesInput,
    createChampsAjoutesForDocument,
    replaceChampsAjoutesForDocument,
    buildIncludeChampsAjoutes
};
