const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connexion à MongoDB réussie'))
.catch(err => console.error('❌ Erreur de connexion MongoDB:', err));

// Générer un token JWT
const generateToken = (userId) => {
  console.log('🔑 Génération du token pour userId:', userId);
  console.log('🔑 JWT_SECRET:', process.env.JWT_SECRET ? 'Défini' : 'Non défini');
  console.log('🔑 JWT_EXPIRE:', process.env.JWT_EXPIRE || 'Non défini');
  
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Route de test d'inscription
app.post('/test-register', [
  body('firstName').trim().isLength({ min: 2, max: 50 }).withMessage('Le prénom doit contenir entre 2 et 50 caractères'),
  body('lastName').trim().isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères'),
  body('email').isEmail().normalizeEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  body('phone').optional().isLength({ min: 8, max: 20 }).withMessage('Numéro de téléphone invalide (8-20 caractères)')
], async (req, res) => {
  try {
    console.log('📝 Début de l\'inscription avec les données:', req.body);
    
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Erreurs de validation:', errors.array());
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { firstName, lastName, email, password, phone, address } = req.body;
    console.log('📝 Données extraites:', { firstName, lastName, email, phone });

    // Vérifier si l'utilisateur existe déjà
    console.log('🔍 Vérification de l\'existence de l\'utilisateur...');
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ Utilisateur existe déjà');
      return res.status(400).json({
        message: 'Un compte avec cet email existe déjà'
      });
    }
    console.log('✅ Utilisateur n\'existe pas, on peut continuer');

    // Créer le nouvel utilisateur
    console.log('👤 Création du nouvel utilisateur...');
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      phone,
      address
    });

    console.log('💾 Sauvegarde de l\'utilisateur...');
    await user.save();
    console.log('✅ Utilisateur sauvegardé avec succès');

    // Générer le token
    console.log('🔑 Génération du token...');
    const token = generateToken(user._id);
    console.log('✅ Token généré');

    console.log('📤 Récupération du profil public...');
    const publicProfile = user.getPublicProfile();
    console.log('✅ Profil public récupéré');

    console.log('🎉 Inscription réussie, envoi de la réponse...');
    res.status(201).json({
      message: 'Compte créé avec succès',
      token,
      user: publicProfile
    });

  } catch (error) {
    console.error('❌ Erreur lors de l\'inscription:', error);
    console.error('❌ Stack trace:', error.stack);
    res.status(500).json({
      message: 'Erreur serveur lors de l\'inscription',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne'
    });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur de debug démarré sur le port ${PORT}`);
  console.log(`📱 Mode: ${process.env.NODE_ENV || 'development'}`);
});









