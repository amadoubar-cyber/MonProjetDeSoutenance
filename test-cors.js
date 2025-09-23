const fetch = require('node-fetch');

async function testCORS() {
  console.log('🧪 Test de la configuration CORS...\n');
  
  try {
    // Simuler une requête depuis localhost:3001
    const response = await fetch('http://localhost:5000/api/test', {
      method: 'GET',
      headers: {
        'Origin': 'http://localhost:3001',
        'Content-Type': 'application/json'
      }
    });

    console.log(`📡 Statut: ${response.status} ${response.statusText}`);
    console.log(`📡 Headers CORS:`);
    console.log(`   Access-Control-Allow-Origin: ${response.headers.get('access-control-allow-origin')}`);
    console.log(`   Access-Control-Allow-Methods: ${response.headers.get('access-control-allow-methods')}`);
    console.log(`   Access-Control-Allow-Headers: ${response.headers.get('access-control-allow-headers')}`);
    console.log(`   Access-Control-Allow-Credentials: ${response.headers.get('access-control-allow-credentials')}`);
    
    const data = await response.text();
    console.log(`📡 Réponse: ${data}`);
    
    if (response.ok) {
      console.log('✅ CORS configuré correctement pour localhost:3001');
    } else {
      console.log('❌ Problème avec la configuration CORS');
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test CORS:', error.message);
  }
}

// Exécuter le test
testCORS().catch(console.error);
