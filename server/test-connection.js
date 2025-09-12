const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
  try {
    console.log('🔄 Tentative de connexion à MongoDB...');
    console.log('📍 URI:', process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets');
    console.log('✅ Connexion à MongoDB réussie !');
    
    // Test simple
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('📋 Collections disponibles:', collections.map(c => c.name));
    
    await mongoose.disconnect();
    console.log('🔌 Déconnexion réussie');
    
  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error.message);
    console.error('💡 Solutions possibles:');
    console.error('   1. Vérifiez que MongoDB est installé et démarré');
    console.error('   2. Vérifiez que le port 27017 est libre');
    console.error('   3. Vérifiez les permissions de connexion');
  }
}

testConnection();







