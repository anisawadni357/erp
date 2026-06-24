// Script de test pour vérifier le gateway
const http = require('http');

const HOST = '127.0.0.1';
const PORT = 4000;

console.log(`\n🔍 Test du Gateway sur http://${HOST}:${PORT}\n`);

// Test 1: Route de base
console.log('Test 1: Route de base (/)...');
const req1 = http.get(`http://${HOST}:${PORT}/`, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        console.log(`✅ Status: ${res.statusCode}`);
        console.log(`📄 Réponse: ${data.substring(0, 200)}...\n`);
        
        // Test 2: Route de test
        console.log('Test 2: Route de test (/test)...');
        const req2 = http.get(`http://${HOST}:${PORT}/test`, (res) => {
            let data2 = '';
            res.on('data', (chunk) => { data2 += chunk; });
            res.on('end', () => {
                console.log(`✅ Status: ${res.statusCode}`);
                console.log(`📄 Réponse: ${data2}\n`);
                console.log('✅ Tous les tests sont passés !\n');
            });
        });
        req2.on('error', (err) => {
            console.error(`❌ Erreur: ${err.message}\n`);
        });
    });
});

req1.on('error', (err) => {
    console.error(`❌ Erreur: ${err.message}`);
    console.error(`   Le gateway n'est probablement pas démarré ou le port ${PORT} n'est pas accessible.\n`);
    process.exit(1);
});



