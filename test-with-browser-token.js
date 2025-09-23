const fetch = require('node-fetch');

async function testWithBrowserToken() {
  console.log('🌐 Test avec le token du navigateur...\n');
  
  console.log('📋 Instructions:');
  console.log('1. Ouvrez votre navigateur et allez sur la page d\'administration des utilisateurs');
  console.log('2. Ouvrez la console du navigateur (F12)');
  console.log('3. Tapez: localStorage.getItem("token")');
  console.log('4. Copiez le token qui s\'affiche');
  console.log('5. Collez-le ici et appuyez sur Entrée\n');
  
  // Simuler l'attente d'une entrée utilisateur
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Collez votre token ici: ', async (token) => {
    if (!token || token.trim() === '') {
      console.log('❌ Aucun token fourni');
      rl.close();
      return;
    }
    
    console.log(`\n🔑 Token reçu: ${token.substring(0, 50)}...`);
    
    try {
      // Tester l'API /api/users
      console.log('\n📡 Test de l\'API /api/users...');
      
      const response = await fetch('http://localhost:5000/api/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token.trim()}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`📡 Statut: ${response.status} ${response.statusText}`);
      console.log(`📡 Headers:`, Object.fromEntries(response.headers.entries()));

      const responseText = await response.text();
      console.log(`📡 Réponse brute:`, responseText);

      if (response.ok) {
        try {
          const data = JSON.parse(responseText);
          console.log('✅ API fonctionne !');
          console.log(`📊 Utilisateurs retournés: ${data.users?.length || 0}`);
          
          if (data.users && data.users.length > 0) {
            console.log('👥 Utilisateurs dans la réponse:');
            data.users.forEach((user, index) => {
              console.log(`   ${index + 1}. ${user.firstName} ${user.lastName} (${user.email}) - ${user.role}`);
            });
          } else {
            console.log('⚠️  Aucun utilisateur dans la réponse API !');
          }
        } catch (parseError) {
          console.log('❌ Erreur de parsing JSON:', parseError.message);
          console.log('📄 Réponse brute:', responseText);
        }
      } else {
        console.log('❌ Erreur API:');
        console.log(`   Statut: ${response.status}`);
        console.log(`   Réponse: ${responseText}`);
      }
    } catch (error) {
      console.log('❌ Erreur de connexion:');
      console.log(`   Message: ${error.message}`);
      console.log('💡 Vérifiez que le serveur est démarré sur le port 5000');
    }
    
    rl.close();
  });
}

// Exécuter le test
testWithBrowserToken().catch(console.error);
