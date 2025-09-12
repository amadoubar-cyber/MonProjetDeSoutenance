const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets')
  .then(() => console.log('✅ Connexion à MongoDB réussie'))
  .catch(err => console.error('❌ Erreur de connexion MongoDB:', err));

// Schéma utilisateur
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  role: { type: String, default: 'citizen' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

const User = mongoose.model('User', userSchema);

// Créer un utilisateur admin
async function createAdminUser() {
  try {
    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ email: 'admin@example.com' });
    if (existingAdmin) {
      console.log('✅ Compte admin existe déjà');
      console.log('📧 Email: admin@example.com');
      console.log('🔑 Mot de passe: admin123');
      process.exit(0);
    }

    // Créer le compte admin
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'System',
      email: 'admin@example.com',
      password: 'admin123',
      phone: '+224 123 456 789',
      role: 'admin',
      isActive: true
    });

    await adminUser.save();
    console.log('✅ Compte admin créé avec succès !');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Mot de passe: admin123');
    console.log('👤 Rôle: Admin');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'admin:', error);
  } finally {
    mongoose.connection.close();
  }
}

createAdminUser();









