const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function createAdminUser() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie');

    // Vérifier si un admin existe déjà
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('👤 Un administrateur existe déjà:', existingAdmin.email);
      console.log('📧 Email:', existingAdmin.email);
      console.log('🔑 Mot de passe: admin123 (par défaut)');
      return;
    }

    // Créer un utilisateur admin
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
    
    console.log('✅ Utilisateur admin créé avec succès !');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Mot de passe: admin123');
    console.log('👤 Rôle: admin');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Connexion à MongoDB fermée');
  }
}

// Créer quelques utilisateurs de test
async function createTestUsers() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie');

    // Créer des utilisateurs de test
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
        role: 'collector'
      }
    ];

    for (const userData of testUsers) {
      // Vérifier si l'utilisateur existe déjà
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`👤 Utilisateur existe déjà: ${userData.email}`);
        continue;
      }

      const user = new User(userData);
      await user.save();
      console.log(`✅ Utilisateur créé: ${userData.firstName} ${userData.lastName} (${userData.email})`);
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la création des utilisateurs de test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Connexion à MongoDB fermée');
  }
}

// Fonction principale
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--admin')) {
    await createAdminUser();
  } else if (args.includes('--test-users')) {
    await createTestUsers();
  } else {
    console.log('🔧 Script de création d\'utilisateurs');
    console.log('');
    console.log('Usage:');
    console.log('  node create-admin-user.js --admin        Créer un utilisateur admin');
    console.log('  node create-admin-user.js --test-users   Créer des utilisateurs de test');
    console.log('  node create-admin-user.js --all          Créer admin + utilisateurs de test');
    console.log('');
    
    if (args.includes('--all')) {
      await createAdminUser();
      await createTestUsers();
    }
  }
}

main().catch(console.error);
