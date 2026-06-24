/**
 * Types autorisés pour param_table.type (alignés sur l’UI).
 * Anciennes valeurs (varchar, double, select) : acceptées et normalisées en base.
 */
const PARAM_TYPE_OPTIONS = [
    { value: 'texte', label: 'Texte' },
    { value: 'texte_long', label: 'Texte long' },
    { value: 'nombre', label: 'Nombre' },
    { value: 'devise', label: 'Devise' },
    { value: 'pourcentage', label: 'Pourcentage' },
    { value: 'date', label: 'Date' },
    { value: 'liste', label: 'Liste' },
    { value: 'relation', label: 'Relation' },
    { value: 'bool', label: 'Booléen' },
    { value: 'email', label: 'E-mail' }
];

const PARAM_TYPES = PARAM_TYPE_OPTIONS.map((o) => o.value);

const LEGACY_PARAM_TYPE_ALIASES = {
    varchar: 'texte',
    double: 'nombre',
    select: 'liste'
};

const PARAM_TYPES_LEGACY = ['varchar', 'double', 'date', 'select'];

function isValidParamType(value) {
    if (value === undefined || value === null) return false;
    const s = String(value).trim();
    if (s.length === 0 || s.length > 64) return false;
    const key = s.toLowerCase();
    if (LEGACY_PARAM_TYPE_ALIASES[key] !== undefined) {
        return true;
    }
    return PARAM_TYPES.includes(key);
}

/** Valeur à persister (toujours une des clés canoniques PARAM_TYPES). */
function resolveStoredParamType(input) {
    if (input === undefined || input === null) return 'texte';
    const s = String(input).trim();
    if (s === '') return 'texte';
    const key = s.toLowerCase();
    if (LEGACY_PARAM_TYPE_ALIASES[key] !== undefined) {
        return LEGACY_PARAM_TYPE_ALIASES[key];
    }
    if (PARAM_TYPES.includes(key)) {
        return key;
    }
    return 'texte';
}

module.exports = {
    PARAM_TYPES,
    PARAM_TYPE_OPTIONS,
    PARAM_TYPES_LEGACY,
    LEGACY_PARAM_TYPE_ALIASES,
    resolveStoredParamType,
    isValidParamType
};
