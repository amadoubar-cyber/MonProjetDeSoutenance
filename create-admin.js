const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Schéma utilisateur (copié du serveur)
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, default: 'citizen' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Hash du mot de passe avant sauvegarde
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets');
    console.log('✅ Connecté à MongoDB');

    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ email: 'admin@labe.gn' });
    if (existingAdmin) {
      console.log('⚠️  Admin existe déjà avec cet email');
      return;
    }

    // Créer l'admin
    const admin = new User({
      firstName: 'Admin',
      lastName: 'Labe',
      email: 'admin@labe.gn',
      password: 'admin123', // Le mot de passe sera hashé automatiquement
      phone: '+224 123 456 789',
      role: 'admin',
      isActive: true
    });

    await admin.save();
    console.log('✅ Admin créé avec succès !');
    console.log('📧 Email: admin@labe.gn');
    console.log('🔑 Mot de passe: admin123');
    console.log('👤 Rôle: admin');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

// Exécuter le script
createAdmin();
