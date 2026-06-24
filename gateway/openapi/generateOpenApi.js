/**
 * Génère gateway/docs/openapi.js à partir des app.js et routes/*.js de tous les modules.
 * Usage: node gateway/openapi/generateOpenApi.js
 */
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '../..');
const OUT_FILE = path.join(__dirname, '../docs/openapi.js');
/** Hôte affiché dans Swagger UI (surcharge : SWAGGER_HOST dans gateway/.env) */
const SWAGGER_HOST = (process.env.SWAGGER_HOST || '192.168.100.9').trim();

function buildServers() {
    const h = SWAGGER_HOST;
    return [
        { url: `http://${h}:4000`, description: 'Gateway ERP (recommandé)' },
        { url: `http://${h}:3000`, description: 'Users (direct)' },
        { url: `http://${h}:3002`, description: 'Parametre (direct)' },
        { url: `http://${h}:3003`, description: 'Clients (direct)' },
        { url: `http://${h}:3004`, description: 'Products (direct)' },
        { url: `http://${h}:3005`, description: 'Fournisseurs (direct)' },
        { url: `http://${h}:3006`, description: 'Documents (direct)' },
        { url: `http://${h}:3007`, description: 'Paiements (direct)' },
        { url: `http://${h}:3008`, description: 'Stocks (direct)' },
        { url: `http://${h}:3009`, description: 'Trésorerie (direct)' },
        { url: `http://${h}:3010`, description: 'Parametrage (direct)' }
    ];
}

const MODULES = [
    { tag: 'Users', dir: 'client' },
    { tag: 'Parametre', dir: 'parametre' },
    { tag: 'Clients', dir: 'module-client' },
    { tag: 'Products', dir: 'products' },
    { tag: 'Fournisseurs', dir: 'module-fournisseur' },
    { tag: 'Documents', dir: 'module-document' },
    { tag: 'Paiements', dir: 'module-paiement' },
    { tag: 'Stocks', dir: 'stocks' },
    { tag: 'Tresorerie', dir: 'module-tresorerie' },
    { tag: 'Parametrage', dir: 'module-parametrage' }
];

const MANUAL_PATHS = [
    {
        tag: 'Gateway',
        method: 'get',
        fullPath: '/',
        summary: 'Statut gateway et liste des proxies'
    },
    {
        tag: 'Gateway',
        method: 'get',
        fullPath: '/test',
        summary: 'Test gateway'
    },
    {
        tag: 'Uploads',
        method: 'post',
        fullPath: '/api/uploadfile',
        summary: 'Upload fichier (Laravel uploadsFiles — port 8000)',
        description: 'Service Laravel séparé. Non proxifié par défaut sur le gateway.'
    }
];

function readFileSafe(filePath) {
    try {
        return fs.readFileSync(filePath, 'utf8');
    } catch {
        return '';
    }
}

function normalizeOpenApiPath(routePath) {
    let p = routePath.trim();
    if (!p.startsWith('/')) p = `/${p}`;
    return p.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
}

function joinPaths(base, routePath) {
    if (!routePath || routePath === '/') {
        return base.endsWith('/') ? base.slice(0, -1) : base;
    }
    const b = base.endsWith('/') ? base.slice(0, -1) : base;
    const r = routePath.startsWith('/') ? routePath : `/${routePath}`;
    return `${b}${r}`.replace(/\/{2,}/g, '/');
}

function scanRouterMethods(content) {
    const routes = [];
    const re = /router\.(get|post|put|patch|delete)\(\s*['"`]([^'"`]+)['"`]/gi;
    let m;
    while ((m = re.exec(content))) {
        routes.push({ method: m[1].toLowerCase(), path: m[2] });
    }
    return routes;
}

function parseAppJs(moduleDir) {
    const appPath = path.join(moduleDir, 'app.js');
    const content = readFileSafe(appPath);
    if (!content) return { mounts: [], appRoutes: [] };

    const apiConstMatch = content.match(/const\s+API\s*=\s*['"]([^'"]+)['"]/);
    const apiConst = apiConstMatch ? apiConstMatch[1] : '';

    const varToRouteFile = {};
    const reqRe = /(?:const|let|var)\s+(\w+)\s*=\s*require\(['"]\.\/routes\/([^'"]+)['"]\)/g;
    let m;
    while ((m = reqRe.exec(content))) {
        const routeFile = m[2].endsWith('.js') ? m[2] : `${m[2]}.js`;
        varToRouteFile[m[1]] = path.join(moduleDir, 'routes', routeFile);
    }

    const mounts = [];

    const useStrRe = /app\.use\(\s*['"]([^'"]+)['"]\s*,\s*(\w+)/g;
    while ((m = useStrRe.exec(content))) {
        const routesFile = varToRouteFile[m[2]];
        if (routesFile && fs.existsSync(routesFile)) {
            mounts.push({ base: m[1], routesFile });
        }
    }

    const useTplRe = /app\.use\(\`\$\{API\}([^`]+)\`\s*,\s*(\w+)/g;
    while ((m = useTplRe.exec(content))) {
        const routesFile = varToRouteFile[m[2]];
        if (routesFile && fs.existsSync(routesFile)) {
            mounts.push({ base: `${apiConst}${m[1]}`, routesFile });
        }
    }

    const appRoutes = [];
    const appMethodRe = /app\.(get|post|put|patch|delete)\(\s*['"]([^'"]+)['"]/g;
    while ((m = appMethodRe.exec(content))) {
        if (m[2] === '/health' || m[2] === '/') continue;
        appRoutes.push({ method: m[1].toLowerCase(), fullPath: m[2] });
    }

    return { mounts, appRoutes };
}

function addPathEntry(paths, fullPath, method, tag, summary) {
    const oaPath = normalizeOpenApiPath(fullPath);
    if (!paths[oaPath]) paths[oaPath] = {};
    if (paths[oaPath][method]) {
        const existing = paths[oaPath][method];
        if (!existing.tags.includes(tag)) existing.tags.push(tag);
        return;
    }
    paths[oaPath][method] = {
        tags: [tag],
        summary: summary || `${method.toUpperCase()} ${oaPath}`,
        responses: defaultResponses()
    };
}

function defaultResponses() {
    return {
        200: { description: 'Succès' },
        201: { description: 'Créé' },
        400: { description: 'Requête invalide' },
        404: { description: 'Non trouvé' },
        500: { description: 'Erreur serveur' }
    };
}

function deepMergeObjects(target, source) {
    if (!source || typeof source !== 'object') return target;
    for (const key of Object.keys(source)) {
        if (
            source[key] &&
            typeof source[key] === 'object' &&
            !Array.isArray(source[key]) &&
            target[key] &&
            typeof target[key] === 'object' &&
            !Array.isArray(target[key])
        ) {
            deepMergeObjects(target[key], source[key]);
        } else {
            target[key] = source[key];
        }
    }
    return target;
}

function applySpecEnrichments(spec) {
    const enrichmentsDir = path.join(__dirname, 'enrichments');
    if (!fs.existsSync(enrichmentsDir)) return spec;

    spec.components = spec.components || { schemas: {} };
    spec.components.schemas = spec.components.schemas || {};

    for (const file of fs.readdirSync(enrichmentsDir)) {
        if (!file.endsWith('.js')) continue;
        const enrichment = require(path.join(enrichmentsDir, file));

        if (Array.isArray(enrichment.tags)) {
            for (const tag of enrichment.tags) {
                if (!spec.tags.some((t) => t.name === tag.name)) {
                    spec.tags.push(tag);
                }
            }
        }

        if (enrichment.components?.schemas) {
            Object.assign(spec.components.schemas, enrichment.components.schemas);
        }

        if (enrichment.paths) {
            for (const [routePath, methods] of Object.entries(enrichment.paths)) {
                const oaPath = normalizeOpenApiPath(routePath);
                if (!spec.paths[oaPath]) spec.paths[oaPath] = {};
                for (const [method, operation] of Object.entries(methods)) {
                    const base = spec.paths[oaPath][method] || {
                        tags: operation.tags || ['Documents'],
                        summary: operation.summary,
                        responses: defaultResponses()
                    };
                    spec.paths[oaPath][method] = deepMergeObjects(base, operation);
                }
            }
        }
    }

    return spec;
}

function buildSpec() {
    const paths = {};
    const tags = [
        { name: 'Gateway', description: 'Gateway ERP (port 4000)' },
        { name: 'Users', description: 'Auth & utilisateurs (client — port 3000)' },
        { name: 'Parametre', description: 'Paramètres station (port 3002)' },
        { name: 'Clients', description: 'Clients métier (port 3003)' },
        { name: 'Products', description: 'Produits (port 3004)' },
        { name: 'Fournisseurs', description: 'Fournisseurs (port 3005)' },
        { name: 'Documents', description: 'Documents commerciaux (port 3006)' },
        { name: 'Paiements', description: 'Paiements (port 3007)' },
        { name: 'Stocks', description: 'Stocks, entrepôts, mouvements (port 3008)' },
        { name: 'Tresorerie', description: 'Trésorerie (port 3009)' },
        { name: 'Parametrage', description: 'Paramétrage avancé (port 3010)' },
        { name: 'Uploads', description: 'Fichiers Laravel (port 8000)' }
    ];

    for (const manual of MANUAL_PATHS) {
        addPathEntry(paths, manual.fullPath, manual.method, manual.tag, manual.summary);
        if (manual.description) {
            paths[normalizeOpenApiPath(manual.fullPath)][manual.method].description = manual.description;
        }
    }

    let routeCount = 0;

    for (const mod of MODULES) {
        const moduleDir = path.join(REPO_ROOT, mod.dir);
        const { mounts, appRoutes } = parseAppJs(moduleDir);

        for (const ar of appRoutes) {
            addPathEntry(paths, ar.fullPath, ar.method, mod.tag, `${ar.method.toUpperCase()} ${ar.fullPath}`);
            routeCount++;
        }

        for (const mount of mounts) {
            const content = readFileSafe(mount.routesFile);
            const routes = scanRouterMethods(content);
            for (const r of routes) {
                const full = joinPaths(mount.base, r.path);
                addPathEntry(paths, full, r.method, mod.tag, `${r.method.toUpperCase()} ${full}`);
                routeCount++;
            }
        }
    }

    return applySpecEnrichments({
        openapi: '3.0.3',
        info: {
            title: 'ERP Backend — API complète',
            version: '1.0.0',
            description:
                `Documentation agrégée de **tous les modules** ERP (${routeCount} opérations). ` +
                'Point d\'entrée recommandé : **gateway** `http://' + SWAGGER_HOST + ':4000`. ' +
                'Régénérer : `npm run generate:openapi` dans le dossier gateway.'
        },
        servers: buildServers(),
        tags,
        paths,
        components: { schemas: {} }
    });
}

function main() {
    const spec = buildSpec();
    const pathCount = Object.keys(spec.paths).length;
    const opCount = Object.values(spec.paths).reduce((n, p) => n + Object.keys(p).length, 0);

    const out = `/** Auto-généré — ne pas éditer à la main. Source: gateway/openapi/generateOpenApi.js */\nmodule.exports = ${JSON.stringify(spec, null, 2)};\n`;
    fs.writeFileSync(OUT_FILE, out, 'utf8');
    console.log(`✅ OpenAPI généré : ${OUT_FILE}`);
    console.log(`   ${pathCount} chemins, ${opCount} opérations`);
}

main();
