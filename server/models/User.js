const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true,
    maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères']
  },
  lastName: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email invalide']
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est requis'],
    minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^[\+]?[0-9\s\-\(\)]{8,20}$/, 'Numéro de téléphone invalide (8-20 caractères)']
  },
  address: {
    street: String,
    city: String,
    postalCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  role: {
    type: String,
    enum: ['citizen', 'admin', 'collector'],
    default: 'citizen'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  avatar: {
    type: String,
    default: null
  },
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    },
    language: {
      type: String,
      default: 'fr'
    }
  }
}, {
  timestamps: true
});

// Index pour les recherches
// email: 1 est déjà indexé par unique: true
userSchema.index({ role: 1 });
userSchema.index({ 'address.coordinates': '2dsphere' });

// Middleware pour hasher le mot de passe avant sauvegarde
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    console.log('🔑 Comparaison du mot de passe...');
    console.log('🔑 Mot de passe candidat:', candidatePassword ? 'Fourni' : 'Non fourni');
    console.log('🔑 Mot de passe hashé:', this.password ? 'Présent' : 'Absent');
    
    const result = await bcrypt.compare(candidatePassword, this.password);
    console.log('🔑 Résultat de la comparaison:', result);
    return result;
  } catch (error) {
    console.error('❌ Erreur dans comparePassword:', error);
    return false;
  }
};

// Méthode pour obtenir les données publiques de l'utilisateur
userSchema.methods.getPublicProfile = function() {
  try {
    const userObject = this.toObject();
    delete userObject.password;
    return userObject;
  } catch (error) {
    console.error('Erreur dans getPublicProfile:', error);
    // Retourner un objet simple en cas d'erreur
    return {
      _id: this._id,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phone: this.phone,
      role: this.role,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
};

module.exports = mongoose.model('User', userSchema);




