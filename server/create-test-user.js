const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function createTestUser() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets');
    console.log('✅ Connexion à MongoDB réussie');
    
    // Créer un utilisateur de test
    const testUser = new User({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      password: 'password123',
      phone: '+224123456789'
    });
    
    await testUser.save();
    console.log('✅ Utilisateur de test créé avec succès');
    console.log('📧 Email: test@example.com');
    console.log('🔑 Mot de passe: password123');
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    mongoose.connection.close();
  }
}

createTestUser();









