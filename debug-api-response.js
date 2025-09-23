const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function debugAPIResponse() {
  try {
    console.log('🔍 Diagnostic de la réponse API...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Vérifier les utilisateurs dans la base
    const totalUsers = await User.countDocuments();
    console.log(`📊 Utilisateurs dans la base de données: ${totalUsers}`);

    if (totalUsers === 0) {
      console.log('⚠️  Aucun utilisateur dans la base ! Création d\'utilisateurs...\n');
      
      // Créer des utilisateurs de test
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
        console.log(`✅ Utilisateur créé: ${userData.firstName} ${userData.lastName}`);
      }
      console.log('');
    }

    // 2. Afficher tous les utilisateurs
    const allUsers = await User.find({}, '-password').sort({ createdAt: -1 });
    console.log(`👥 Liste des ${allUsers.length} utilisateurs:`);
    allUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.firstName} ${user.lastName} (${user.email}) - ${user.role}`);
    });
    console.log('');

    // 3. Créer un token admin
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

    // 4. Tester l'API /api/users
    console.log('📡 Test de l\'API /api/users...');
    
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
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

    // 5. Tester l'API /api/admin/users
    console.log('\n📡 Test de l\'API /api/admin/users...');
    
    try {
      const response = await fetch('http://localhost:5000/api/admin/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`📡 Statut: ${response.status} ${response.statusText}`);

      const responseText = await response.text();
      console.log(`📡 Réponse brute:`, responseText);

      if (response.ok) {
        try {
          const data = JSON.parse(responseText);
          console.log('✅ API admin fonctionne !');
          console.log(`📊 Utilisateurs retournés: ${data.users?.length || 0}`);
          console.log(`📄 Pagination:`, data.pagination || 'Non disponible');
        } catch (parseError) {
          console.log('❌ Erreur de parsing JSON:', parseError.message);
        }
      } else {
        console.log('❌ Erreur API admin:');
        console.log(`   Statut: ${response.status}`);
        console.log(`   Réponse: ${responseText}`);
      }
    } catch (error) {
      console.log('❌ Erreur de connexion admin:');
      console.log(`   Message: ${error.message}`);
    }

    console.log('\n🎯 Instructions:');
    console.log('1. Vérifiez que le serveur est démarré: npm start (dans server/)');
    console.log('2. Relancez ce script: node debug-api-response.js');
    console.log('3. Vérifiez les logs du serveur pour voir les requêtes reçues');
    
  } catch (error) {
    console.error('❌ Erreur lors du diagnostic:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter le diagnostic
debugAPIResponse().catch(console.error);
