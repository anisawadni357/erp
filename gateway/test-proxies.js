// Script de test pour vérifier tous les proxies du gateway
const http = require('http');

const HOST = '127.0.0.1';
const PORT = 4000;

const tests = [
    { name: 'Route de base', path: '/' },
    { name: 'Route de test', path: '/test' },
    { name: 'API Documents (GET /api/documents/4)', path: '/api/documents/4' },
    { name: 'API Clients', path: '/api/clients' },
    { name: 'API Products', path: '/api/products' },
    { name: 'API Fournisseurs', path: '/api/fornisseurs' },
    { name: 'API Paiements', path: '/api/paiements' },
    { name: 'API Settings', path: '/api/settings' },
];

console.log(`\n🔍 Test des proxies du Gateway sur http://${HOST}:${PORT}\n`);
console.log('='.repeat(70));

let completed = 0;
const total = tests.length;

tests.forEach((test, index) => {
    setTimeout(() => {
        const req = http.get(`http://${HOST}:${PORT}${test.path}`, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                const status = res.statusCode >= 200 && res.statusCode < 300 ? '✅' : '⚠️';
                console.log(`${status} ${test.name}`);
                console.log(`   URL: http://${HOST}:${PORT}${test.path}`);
                console.log(`   Status: ${res.statusCode}`);
                if (data.length > 0) {
                    try {
                        const json = JSON.parse(data);
                        console.log(`   Réponse: ${JSON.stringify(json).substring(0, 100)}...`);
                    } catch (e) {
                        console.log(`   Réponse: ${data.substring(0, 100)}...`);
                    }
                }
                console.log('');
                
                completed++;
                if (completed === total) {
                    console.log('='.repeat(70));
                    console.log(`✅ Tests terminés: ${completed}/${total}\n`);
                }
            });
        });
        
        req.on('error', (err) => {
            console.log(`❌ ${test.name}`);
            console.log(`   URL: http://${HOST}:${PORT}${test.path}`);
            console.log(`   Erreur: ${err.message}`);
            console.log('');
            
            completed++;
            if (completed === total) {
                console.log('='.repeat(70));
                console.log(`✅ Tests terminés: ${completed}/${total}\n`);
            }
        });
        
        req.setTimeout(5000, () => {
            console.log(`⏱️  ${test.name} - Timeout`);
            console.log(`   URL: http://${HOST}:${PORT}${test.path}`);
            console.log('');
            
            completed++;
            if (completed === total) {
                console.log('='.repeat(70));
                console.log(`✅ Tests terminés: ${completed}/${total}\n`);
            }
            req.destroy();
        });
    }, index * 200); // Délai entre chaque requête
});



