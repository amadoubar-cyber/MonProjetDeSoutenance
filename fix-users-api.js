const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function fixUsersAPI() {
  try {
    console.log('🔧 Correction du problème d\'API utilisateurs...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Vérifier et corriger les utilisateurs admin
    let adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.log('⚠️  Aucun admin trouvé. Création d\'un admin...');
      
      const hashedPassword = await bcrypt.hash('admin123', 12);
      adminUser = new User({
        firstName: 'Admin',
        lastName: 'System',
        email: 'admin@example.com',
        password: hashedPassword,
        phone: '+224123456789',
        address: {
          street: 'Centre Ville',
          city: 'Labé',
          country: 'Guinée',
          coordinates: {
            lat: 11.3167,
            lng: -12.2833
          }
        },
        role: 'admin',
        isActive: true,
        emailVerified: true
      });

      await adminUser.save();
      console.log('✅ Admin créé: admin@example.com / admin123');
    } else {
      // S'assurer que l'admin est actif
      if (!adminUser.isActive) {
        console.log('⚠️  Admin inactif trouvé. Activation...');
        adminUser.isActive = true;
        adminUser.emailVerified = true;
        await adminUser.save();
        console.log('✅ Admin activé');
      } else {
        console.log(`✅ Admin actif trouvé: ${adminUser.email}`);
      }
    }

    // 2. Créer des utilisateurs de test s'il n'y en a pas assez
    const totalUsers = await User.countDocuments();
    console.log(`📊 Utilisateurs totaux: ${totalUsers}`);

    if (totalUsers < 4) {
      console.log('⚠️  Peu d\'utilisateurs. Création d\'utilisateurs de test...');
      
      const testUsers = [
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
        },
        {
          firstName: 'Ibrahim',
          lastName: 'Diallo',
          email: 'ibrahim.diallo@example.com',
          password: await bcrypt.hash('password123', 12),
          phone: '+224555666777',
          address: {
            street: 'Quartier Centre',
            city: 'Labé',
            country: 'Guinée'
          },
          role: 'collector',
          isActive: true
        }
      ];

      for (const userData of testUsers) {
        const existingUser = await User.findOne({ email: userData.email });
        if (!existingUser) {
          const user = new User(userData);
          await user.save();
          console.log(`✅ Utilisateur créé: ${userData.firstName} ${userData.lastName}`);
        }
      }
    }

    // 3. Afficher les statistiques finales
    const stats = {
      total: await User.countDocuments(),
      admins: await User.countDocuments({ role: 'admin', isActive: true }),
      citizens: await User.countDocuments({ role: 'citizen', isActive: true }),
      collectors: await User.countDocuments({ role: 'collector', isActive: true })
    };

    console.log('\n📊 Statistiques finales:');
    console.log(`   Total: ${stats.total}`);
    console.log(`   Admins actifs: ${stats.admins}`);
    console.log(`   Citoyens actifs: ${stats.citizens}`);
    console.log(`   Collecteurs actifs: ${stats.collectors}`);

    // 4. Créer un token de test
    const token = jwt.sign(
      { userId: adminUser._id, role: adminUser.role },
      process.env.JWT_SECRET || 'votre_secret_jwt_super_securise',
      { expiresIn: '1h' }
    );

    console.log('\n🔑 Informations de connexion:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Mot de passe: admin123`);
    console.log(`   Token: ${token.substring(0, 50)}...`);

    // 5. Tester l'API si le serveur est démarré
    console.log('\n📡 Test de l\'API (si le serveur est démarré)...');
    
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ API fonctionne !');
        console.log(`📊 Utilisateurs retournés: ${data.users?.length || 0}`);
        
        if (data.users && data.users.length > 0) {
          console.log('👥 Utilisateurs dans la réponse:');
          data.users.forEach((user, index) => {
            console.log(`   ${index + 1}. ${user.firstName} ${user.lastName} (${user.email}) - ${user.role}`);
          });
        }
      } else {
        const errorData = await response.json();
        console.log('❌ Erreur API:');
        console.log(`   Statut: ${response.status}`);
        console.log(`   Message: ${errorData.message}`);
      }
    } catch (error) {
      console.log('⚠️  Serveur non démarré ou erreur de connexion:');
      console.log(`   Message: ${error.message}`);
      console.log('💡 Démarrez le serveur avec: npm start (dans server/)');
    }

    console.log('\n🎯 Instructions pour tester:');
    console.log('1. Démarrez le serveur: npm start (dans server/)');
    console.log('2. Démarrez le client: npm start (dans client/)');
    console.log('3. Connectez-vous avec admin@example.com / admin123');
    console.log('4. Allez dans Administration > Utilisateurs');
    console.log('5. Les utilisateurs devraient maintenant s\'afficher !');
    console.log('6. Vérifiez les logs du serveur pour voir les détails');

    console.log('\n✨ Correction terminée ! Le problème devrait être résolu.');
    
  } catch (error) {
    console.error('❌ Erreur lors de la correction:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter la correction
fixUsersAPI().catch(console.error);
