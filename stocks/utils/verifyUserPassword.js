const bcrypt = require('bcrypt');
const { QueryTypes } = require('sequelize');

function sanitizeIdent(name, fallback) {
    const raw = name != null && String(name).trim() !== '' ? String(name) : fallback;
    return String(raw).replace(/[^a-zA-Z0-9_]/g, '');
}

function isMissingSchemaOrTable(err) {
    if (!err) return false;
    const code = err.parent?.code || err.original?.code || err.code;
    const errno = err.parent?.errno || err.original?.errno || err.errno;
    return code === 'ER_NO_SUCH_TABLE' || code === 'ER_BAD_DB_ERROR' || errno === 1146 || errno === 1049;
}

/**
 * Vérifie le mot de passe d'un utilisateur (bcrypt).
 * Par défaut : table `users` dans la base `erp_user` (comme le module client).
 * Si la table n'existe pas, essaie `users.user_user` (Django / autre).
 *
 * Env : DB_USERS_NAME, DB_USERS_USER_TABLE, DB_USERS_PASSWORD_COLUMN
 */
async function verifyUserPassword(sequelizeUsers, userId, plainPassword) {
    if (!sequelizeUsers || userId == null || plainPassword == null || String(plainPassword) === '') {
        return false;
    }
    const uid = parseInt(userId, 10);
    if (!Number.isFinite(uid) || uid < 1) return false;

    const colPassword = sanitizeIdent(process.env.DB_USERS_PASSWORD_COLUMN, 'password');

    const explicitDb = process.env.DB_USERS_NAME != null && String(process.env.DB_USERS_NAME).trim() !== '';
    const explicitTable = process.env.DB_USERS_USER_TABLE != null && String(process.env.DB_USERS_USER_TABLE).trim() !== '';

    const attempts = [];
    if (explicitDb && explicitTable) {
        attempts.push({
            db: sanitizeIdent(process.env.DB_USERS_NAME, 'erp_user'),
            table: sanitizeIdent(process.env.DB_USERS_USER_TABLE, 'users')
        });
    }
    attempts.push({ db: 'erp_user', table: 'users' });
    attempts.push({ db: 'users', table: 'user_user' });

    const seen = new Set();
    const ordered = attempts.filter((a) => {
        const k = `${a.db}.${a.table}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });

    let lastDbError = null;

    for (const { db, table } of ordered) {
        try {
            const rows = await sequelizeUsers.query(
                `SELECT \`${colPassword}\` AS pwd FROM \`${db}\`.\`${table}\` WHERE id = :id LIMIT 1`,
                { replacements: { id: uid }, type: QueryTypes.SELECT }
            );
            const row = rows && rows[0];
            // La table existe : pas d'autre candidat (évite de matcher un autre id sur une autre table)
            if (!row || row.pwd == null || String(row.pwd).trim() === '') {
                return false;
            }
            const hash = String(row.pwd);
            try {
                return await bcrypt.compare(String(plainPassword), hash);
            } catch {
                return false;
            }
        } catch (err) {
            if (isMissingSchemaOrTable(err)) {
                lastDbError = err;
                continue;
            }
            throw err;
        }
    }

    if (lastDbError) {
        const wrap = new Error(
            `Aucune table utilisateur trouvée (essayé : ${ordered.map((o) => `${o.db}.${o.table}`).join(', ')}). ` +
                'Définissez DB_USERS_NAME et DB_USERS_USER_TABLE dans stocks/.env si votre schéma diffère.'
        );
        wrap.cause = lastDbError;
        throw wrap;
    }

    return false;
}

module.exports = { verifyUserPassword };
