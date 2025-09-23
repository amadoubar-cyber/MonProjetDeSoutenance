const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function debugComplete() {
  try {
    console.log('🔍 Diagnostic complet du problème...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Vérifier tous les utilisateurs dans la base
    const allUsers = await User.find({}, '-password').sort({ createdAt: -1 });
    console.log(`📊 Total utilisateurs dans la base: ${allUsers.length}`);
    
    if (allUsers.length === 0) {
      console.log('❌ AUCUN UTILISATEUR DANS LA BASE !');
      console.log('💡 Créons des utilisateurs...\n');
      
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
          isActive: true,
          emailVerified: true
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

    // 2. Afficher tous les utilisateurs
    const usersAfter = await User.find({}, '-password').sort({ createdAt: -1 });
    console.log(`👥 Utilisateurs dans la base (${usersAfter.length}):`);
    usersAfter.forEach((user, index) => {
      const status = user.isActive ? '✅' : '❌';
      console.log(`   ${index + 1}. ${status} ${user.firstName} ${user.lastName} (${user.email}) - ${user.role}`);
    });
    console.log('');

    // 3. Vérifier spécifiquement les admins
    const adminUsers = await User.find({ role: 'admin' }, '-password');
    console.log(`👑 Admins trouvés: ${adminUsers.length}`);
    adminUsers.forEach((admin, index) => {
      console.log(`   ${index + 1}. ${admin.firstName} ${admin.lastName} (${admin.email})`);
      console.log(`      - Actif: ${admin.isActive ? 'Oui' : 'Non'}`);
      console.log(`      - Email vérifié: ${admin.emailVerified ? 'Oui' : 'Non'}`);
      console.log(`      - ID: ${admin._id}`);
    });
    console.log('');

    // 4. Créer un token pour l'admin
    const adminUser = adminUsers[0];
    if (!adminUser) {
      console.log('❌ Aucun admin trouvé !');
      return;
    }

    const token = jwt.sign(
      { userId: adminUser._id, role: adminUser.role },
      process.env.JWT_SECRET || 'votre_secret_jwt_super_securise',
      { expiresIn: '1h' }
    );

    console.log(`🔑 Token créé pour: ${adminUser.email}`);
    console.log(`🔑 Token: ${token.substring(0, 50)}...`);
    console.log(`🔑 Payload décodé:`, jwt.decode(token));
    console.log('');

    // 5. Tester l'API /api/users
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

    // 6. Tester l'API /api/admin/users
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

    // 7. Instructions
    console.log('\n🎯 Instructions:');
    console.log('1. Vérifiez que le serveur est démarré: npm start (dans server/)');
    console.log('2. Regardez les logs du serveur pour voir les requêtes reçues');
    console.log('3. Relancez ce script: node debug-complete.js');
    console.log('4. Si l\'API fonctionne ici mais pas dans le navigateur, vérifiez:');
    console.log('   - La console du navigateur pour les erreurs');
    console.log('   - Le token dans localStorage');
    console.log('   - Les requêtes réseau dans l\'onglet Network');
    
  } catch (error) {
    console.error('❌ Erreur lors du diagnostic:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter le diagnostic
debugComplete().catch(console.error);
