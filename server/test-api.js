const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testAPI() {
  try {
    console.log('🧪 Test de l\'API...');
    
    // Test de connexion
    const response = await fetch('http://localhost:5000/api/users', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token' // Token de test
      }
    });
    
    console.log('📊 Status:', response.status);
    console.log('📋 Headers:', response.headers.raw());
    
    const data = await response.text();
    console.log('📄 Response:', data);
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

testAPI();
