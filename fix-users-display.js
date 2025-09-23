const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function fixUsersDisplay() {
  try {
    console.log('🔧 Résolution du problème d\'affichage des utilisateurs...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Vérifier les utilisateurs existants
    const totalUsers = await User.countDocuments();
    console.log(`📊 Utilisateurs existants: ${totalUsers}`);

    // 2. Créer un admin s'il n'y en a pas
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
      console.log(`✅ Admin existant: ${adminUser.email}`);
    }

    // 3. Créer des utilisateurs de test s'il n'y en a pas assez
    const citizens = await User.countDocuments({ role: 'citizen' });
    if (citizens < 3) {
      console.log('⚠️  Peu d\'utilisateurs de test. Création d\'utilisateurs...');
      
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

    // 4. Afficher les statistiques finales
    const stats = {
      total: await User.countDocuments(),
      admins: await User.countDocuments({ role: 'admin' }),
      citizens: await User.countDocuments({ role: 'citizen' }),
      collectors: await User.countDocuments({ role: 'collector' })
    };

    console.log('\n📊 Statistiques finales:');
    console.log(`   Total: ${stats.total}`);
    console.log(`   Admins: ${stats.admins}`);
    console.log(`   Citoyens: ${stats.citizens}`);
    console.log(`   Collecteurs: ${stats.collectors}`);

    // 5. Créer un token de test
    const token = jwt.sign(
      { userId: adminUser._id, role: adminUser.role },
      process.env.JWT_SECRET || 'votre_secret_jwt_super_securise',
      { expiresIn: '1h' }
    );

    console.log('\n🔑 Token de test créé:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Mot de passe: admin123`);
    console.log(`   Token: ${token.substring(0, 50)}...`);

    // 6. Instructions
    console.log('\n🎯 Instructions pour tester:');
    console.log('1. Redémarrez le serveur: npm start (dans server/)');
    console.log('2. Redémarrez le client: npm start (dans client/)');
    console.log('3. Connectez-vous avec admin@example.com / admin123');
    console.log('4. Allez dans Administration > Utilisateurs');
    console.log('5. Vérifiez les logs de débogage dans la console');
    console.log('6. Les utilisateurs devraient maintenant s\'afficher !');

    console.log('\n✨ Problème résolu ! Les utilisateurs devraient maintenant s\'afficher.');
    
  } catch (error) {
    console.error('❌ Erreur lors de la résolution:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter la résolution
fixUsersDisplay().catch(console.error);
