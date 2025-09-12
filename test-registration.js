const mongoose = require('mongoose');
const User = require('./server/models/User');

// Connexion à MongoDB
mongoose.connect('mongodb://localhost:27017/gestion-dechets', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ Connexion à MongoDB réussie');
  
  try {
    // Test de création d'utilisateur
    const testUser = new User({
      firstName: 'Test',
      lastName: 'User',
      email: 'test3@example.com',
      password: 'password123',
      phone: '+224123456791'
    });
    
    await testUser.save();
    console.log('✅ Utilisateur créé avec succès:', testUser.getPublicProfile());
    
    // Test de récupération
    const foundUser = await User.findOne({ email: 'test3@example.com' });
    console.log('✅ Utilisateur trouvé:', foundUser.getPublicProfile());
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    mongoose.connection.close();
  }
})
.catch(err => {
  console.error('❌ Erreur de connexion MongoDB:', err);
});









