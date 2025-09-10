const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Schéma User
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  address: {
    street: { type: String },
    city: { type: String },
    zipCode: { type: String },
    country: { type: String }
  },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets');
    console.log('✅ MongoDB connecté');

    // Vérifier si un admin existe déjà
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('✅ Un administrateur existe déjà:', existingAdmin.email);
      return;
    }

    // Créer un compte admin
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const admin = new User({
      firstName: 'Admin',
      lastName: 'Système',
      email: 'admin@gestion-dechets.com',
      password: hashedPassword,
      phone: '+224 123 456 789',
      address: {
        street: 'Conakry, Guinée',
        city: 'Conakry',
        country: 'Guinée'
      },
      role: 'admin'
    });

    await admin.save();
    console.log('✅ Compte administrateur créé avec succès !');
    console.log('📧 Email: admin@gestion-dechets.com');
    console.log('🔑 Mot de passe: admin123');
    
    // Afficher tous les utilisateurs
    const allUsers = await User.find({}, { password: 0 });
    console.log('\n📋 Tous les utilisateurs dans la base de données:');
    allUsers.forEach(user => {
      console.log(`- ${user.firstName} ${user.lastName} (${user.email}) - Rôle: ${user.role}`);
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnexion de MongoDB');
  }
}

createAdmin();

