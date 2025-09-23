const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function quickTest() {
  try {
    console.log('🧪 Test rapide de la gestion des utilisateurs admin...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Vérifier les utilisateurs existants
    const allUsers = await User.find({}, '-password');
    console.log(`📊 Nombre total d'utilisateurs: ${allUsers.length}`);
    
    const admins = await User.find({ role: 'admin' }, '-password');
    console.log(`👑 Nombre d'administrateurs: ${admins.length}`);
    
    const citizens = await User.find({ role: 'citizen' }, '-password');
    console.log(`👥 Nombre de citoyens: ${citizens.length}`);
    
    const collectors = await User.find({ role: 'collector' }, '-password');
    console.log(`🗑️ Nombre de collecteurs: ${collectors.length}\n`);

    // 2. Afficher les admins existants
    if (admins.length > 0) {
      console.log('👑 Administrateurs existants:');
      admins.forEach((admin, index) => {
        console.log(`   ${index + 1}. ${admin.firstName} ${admin.lastName} (${admin.email})`);
      });
      console.log('');
    }

    // 3. Créer un admin s'il n'y en a pas
    if (admins.length === 0) {
      console.log('⚠️  Aucun administrateur trouvé. Création d\'un admin de test...');
      
      const hashedPassword = await bcrypt.hash('admin123', 12);
      
      const adminUser = new User({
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
      console.log('✅ Admin créé avec succès !');
      console.log('📧 Email: admin@example.com');
      console.log('🔑 Mot de passe: admin123\n');
    }

    // 4. Créer quelques utilisateurs de test s'il n'y en a pas assez
    const totalCitizens = await User.countDocuments({ role: 'citizen' });
    if (totalCitizens < 3) {
      console.log('⚠️  Peu d\'utilisateurs de test. Création d\'utilisateurs supplémentaires...');
      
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
          role: 'citizen'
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
          role: 'citizen'
        }
      ];

      for (const userData of testUsers) {
        const existingUser = await User.findOne({ email: userData.email });
        if (!existingUser) {
          const user = new User(userData);
          await user.save();
          console.log(`✅ Utilisateur créé: ${userData.firstName} ${userData.lastName} (${userData.email})`);
        }
      }
      console.log('');
    }

    // 5. Test des permissions
    console.log('🔒 Test des permissions:');
    const adminUser = await User.findOne({ role: 'admin' });
    if (adminUser) {
      console.log(`✅ Admin trouvé: ${adminUser.firstName} ${adminUser.lastName}`);
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Rôle: ${adminUser.role}`);
      console.log(`   Actif: ${adminUser.isActive ? 'Oui' : 'Non'}`);
    }

    // 6. Statistiques finales
    const finalStats = {
      total: await User.countDocuments(),
      admins: await User.countDocuments({ role: 'admin' }),
      citizens: await User.countDocuments({ role: 'citizen' }),
      collectors: await User.countDocuments({ role: 'collector' })
    };

    console.log('\n📊 Statistiques finales:');
    console.log(`   Total utilisateurs: ${finalStats.total}`);
    console.log(`   Administrateurs: ${finalStats.admins}`);
    console.log(`   Citoyens: ${finalStats.citizens}`);
    console.log(`   Collecteurs: ${finalStats.collectors}`);

    console.log('\n🎉 Test terminé avec succès !');
    console.log('\n📝 Instructions pour tester:');
    console.log('1. Ouvrez test-admin-users.html dans votre navigateur');
    console.log('2. Connectez-vous avec admin@example.com / admin123');
    console.log('3. Testez toutes les fonctionnalités d\'administration');
    console.log('4. Ou allez directement dans l\'app > Administration > Utilisateurs');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter le test
quickTest().catch(console.error);
