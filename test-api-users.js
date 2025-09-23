const fetch = require('node-fetch');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function testAPIUsers() {
  try {
    console.log('🧪 Test de l\'API /api/users...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Vérifier les utilisateurs existants
    const totalUsers = await User.countDocuments();
    console.log(`📊 Nombre d'utilisateurs dans la base: ${totalUsers}`);

    if (totalUsers === 0) {
      console.log('⚠️  Aucun utilisateur trouvé. Création d\'utilisateurs de test...\n');
      
      const testUsers = [
        {
          firstName: 'Admin',
          lastName: 'System',
          email: 'admin@example.com',
          password: await bcrypt.hash('admin123', 12),
          phone: '+224123456789',
          address: {
            street: 'Centre Ville',
            city: 'Labé',
            country: 'Guinée'
          },
          role: 'admin',
          isActive: true
        },
        {
          firstName: 'Jean',
          lastName: 'Dupont',
          email: 'jean.dupont@example.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+224123456789',
          address: {
            street: 'Rue de la Paix',
            city: 'Labé',
            country: 'Guinée'
          },
          role: 'citizen',
          isActive: true
        },
        {
          firstName: 'Marie',
          lastName: 'Martin',
          email: 'marie.martin@example.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+224987654321',
          address: {
            street: 'Avenue de la Liberté',
            city: 'Labé',
            country: 'Guinée'
          },
          role: 'citizen',
          isActive: true
        }
      ];

      for (const userData of testUsers) {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Utilisateur créé: ${userData.firstName} ${userData.lastName} (${userData.email})`);
      }
      console.log('');
    }

    // 2. Créer un token admin
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('❌ Aucun utilisateur admin trouvé !');
      return;
    }

    const token = jwt.sign(
      { userId: adminUser._id, role: adminUser.role },
      process.env.JWT_SECRET || 'votre_secret_jwt_super_securise',
      { expiresIn: '1h' }
    );

    console.log(`🔑 Token créé pour: ${adminUser.email}`);
    console.log(`🔑 Token: ${token.substring(0, 50)}...\n`);

    // 3. Tester l'API /api/users
    console.log('📡 Test de l\'API /api/users...');
    
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`📡 Statut de la réponse: ${response.status} ${response.statusText}`);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ API fonctionne correctement !');
        console.log(`📊 Nombre d'utilisateurs retournés: ${data.users?.length || 0}`);
        
        if (data.users && data.users.length > 0) {
          console.log('\n👥 Utilisateurs retournés:');
          data.users.forEach((user, index) => {
            console.log(`   ${index + 1}. ${user.firstName} ${user.lastName} (${user.email}) - ${user.role}`);
          });
        } else {
          console.log('⚠️  Aucun utilisateur retourné par l\'API');
        }
      } else {
        const errorData = await response.json();
        console.log('❌ Erreur API:');
        console.log(`   Statut: ${response.status}`);
        console.log(`   Message: ${errorData.message || 'Erreur inconnue'}`);
      }
    } catch (error) {
      console.log('❌ Erreur de connexion à l\'API:');
      console.log(`   Message: ${error.message}`);
      console.log('💡 Vérifiez que le serveur est démarré sur le port 5000');
    }

    // 4. Tester l'API /api/admin/users
    console.log('\n📡 Test de l\'API /api/admin/users...');
    
    try {
      const response = await fetch('http://localhost:5000/api/admin/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`📡 Statut de la réponse: ${response.status} ${response.statusText}`);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ API admin fonctionne correctement !');
        console.log(`📊 Nombre d'utilisateurs retournés: ${data.users?.length || 0}`);
        console.log(`📄 Pagination:`, data.pagination || 'Non disponible');
      } else {
        const errorData = await response.json();
        console.log('❌ Erreur API admin:');
        console.log(`   Statut: ${response.status}`);
        console.log(`   Message: ${errorData.message || 'Erreur inconnue'}`);
      }
    } catch (error) {
      console.log('❌ Erreur de connexion à l\'API admin:');
      console.log(`   Message: ${error.message}`);
    }

    console.log('\n🎯 Instructions pour résoudre le problème:');
    console.log('1. Vérifiez que le serveur est démarré: npm start (dans le dossier server)');
    console.log('2. Vérifiez que le client est démarré: npm start (dans le dossier client)');
    console.log('3. Ouvrez la console du navigateur pour voir les logs de débogage');
    console.log('4. Vérifiez que vous êtes connecté en tant qu\'admin');
    console.log('5. Testez avec test-admin-users.html');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter le test
testAPIUsers().catch(console.error);
