const mongoose = require('mongoose');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function debugUsers() {
  try {
    console.log('🔍 Diagnostic des utilisateurs...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Compter tous les utilisateurs
    const totalUsers = await User.countDocuments();
    console.log(`📊 Nombre total d'utilisateurs dans la base: ${totalUsers}`);

    if (totalUsers === 0) {
      console.log('❌ Aucun utilisateur trouvé dans la base de données !');
      console.log('💡 Créons quelques utilisateurs de test...\n');
      
      // Créer des utilisateurs de test
      const bcrypt = require('bcryptjs');
      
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
        const user = new User(userData);
        await user.save();
        console.log(`✅ Utilisateur créé: ${userData.firstName} ${userData.lastName} (${userData.email})`);
      }
      
      console.log('\n✅ Utilisateurs de test créés !\n');
    }

    // 2. Afficher tous les utilisateurs
    const allUsers = await User.find({}, '-password').sort({ createdAt: -1 });
    console.log(`📋 Liste des ${allUsers.length} utilisateurs:`);
    console.log('─'.repeat(80));
    
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.firstName} ${user.lastName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Rôle: ${user.role}`);
      console.log(`   Actif: ${user.isActive ? 'Oui' : 'Non'}`);
      console.log(`   Créé: ${user.createdAt}`);
      console.log('─'.repeat(80));
    });

    // 3. Tester l'API
    console.log('\n🧪 Test de l\'API /api/users...');
    
    // Simuler une requête API
    const express = require('express');
    const app = express();
    const { authenticate } = require('./server/middleware/auth');
    
    // Créer un token de test pour l'admin
    const jwt = require('jsonwebtoken');
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (adminUser) {
      const testToken = jwt.sign(
        { userId: adminUser._id, role: adminUser.role },
        process.env.JWT_SECRET || 'votre_secret_jwt_super_securise',
        { expiresIn: '1h' }
      );
      
      console.log(`✅ Token de test créé pour: ${adminUser.email}`);
      console.log(`🔑 Token: ${testToken.substring(0, 50)}...`);
      
      // Tester la route
      const mockReq = {
        user: { _id: adminUser._id, role: adminUser.role }
      };
      const mockRes = {
        json: (data) => {
          console.log('📤 Réponse API simulée:');
          console.log(`   Nombre d'utilisateurs: ${data.users?.length || 0}`);
          if (data.users && data.users.length > 0) {
            console.log('   Premier utilisateur:', data.users[0].firstName, data.users[0].lastName);
          }
        },
        status: (code) => ({
          json: (data) => {
            console.log(`❌ Erreur API ${code}:`, data);
          }
        })
      };
      
      // Simuler l'appel à la route
      try {
        const users = await User.find({}, '-password').sort({ createdAt: -1 });
        mockRes.json({ users });
      } catch (error) {
        mockRes.status(500).json({ message: 'Erreur serveur' });
      }
    }

    console.log('\n🎯 Instructions pour résoudre le problème:');
    console.log('1. Vérifiez que le serveur est démarré');
    console.log('2. Vérifiez que vous êtes connecté en tant qu\'admin');
    console.log('3. Ouvrez la console du navigateur pour voir les erreurs');
    console.log('4. Testez l\'API directement avec test-admin-users.html');
    
  } catch (error) {
    console.error('❌ Erreur lors du diagnostic:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter le diagnostic
debugUsers().catch(console.error);
