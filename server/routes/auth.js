const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const emailService = require('../services/emailService');

const router = express.Router();

// Générer un token JWT
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @route   POST /api/auth/register
// @desc    Enregistrer un nouvel utilisateur
// @access  Public
router.post('/register', async (req, res) => {
  try {
    console.log('📝 Début de l\'inscription avec les données:', req.body);
    
    const { firstName, lastName, email, password, phone, address } = req.body;
    
    // Validation simple
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        message: 'Prénom, nom, email et mot de passe sont requis'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }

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

// @route   POST /api/auth/login
// @desc    Connexion utilisateur
// @access  Public
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Début de la connexion avec les données:', req.body);
    
    const { email, password } = req.body;
    
    // Validation simple
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email et mot de passe sont requis'
      });
    }

    console.log('🔍 Recherche de l\'utilisateur...');
    // Trouver l'utilisateur
    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ Utilisateur non trouvé');
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect'
      });
    }
    console.log('✅ Utilisateur trouvé');

    console.log('🔑 Vérification du mot de passe...');
    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log('❌ Mot de passe incorrect');
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect'
      });
    }
    console.log('✅ Mot de passe correct');

    // Vérifier si le compte est actif
    if (!user.isActive) {
      console.log('❌ Compte désactivé');
      return res.status(401).json({
        message: 'Votre compte a été désactivé'
      });
    }

    console.log('🔑 Génération du token...');
    // Générer le token
    const token = generateToken(user._id);
    console.log('✅ Token généré');

    console.log('📤 Récupération du profil public...');
    const publicProfile = user.getPublicProfile();
    console.log('✅ Profil public récupéré');

    console.log('🎉 Connexion réussie, envoi de la réponse...');
    res.json({
      message: 'Connexion réussie',
      token,
      user: publicProfile
    });

  } catch (error) {
    console.error('❌ Erreur lors de la connexion:', error);
    console.error('❌ Stack trace:', error.stack);
    res.status(500).json({
      message: 'Erreur serveur lors de la connexion',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Erreur interne'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Obtenir les informations de l'utilisateur connecté
// @access  Private
router.get('/me', authenticate, async (req, res) => {
  try {
    res.json({
      user: req.user.getPublicProfile()
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/auth/profile
// @desc    Mettre à jour le profil utilisateur
// @access  Private
router.put('/profile', authenticate, [
  body('firstName').optional().trim().isLength({ min: 2, max: 50 }),
  body('lastName').optional().trim().isLength({ min: 2, max: 50 }),
  body('phone').optional().isLength({ min: 8, max: 20 }).withMessage('Numéro de téléphone invalide (8-20 caractères)'),
  body('preferences.notifications.email').optional().isBoolean(),
  body('preferences.notifications.sms').optional().isBoolean()
], async (req, res) => {
  try {
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const allowedUpdates = ['firstName', 'lastName', 'phone', 'address', 'preferences'];
    const updates = {};

    // Filtrer les champs autorisés
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profil mis à jour avec succès',
      user: user.getPublicProfile()
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    res.status(500).json({
      message: 'Erreur serveur lors de la mise à jour'
    });
  }
});

// @route   POST /api/auth/change-password
// @desc    Changer le mot de passe
// @access  Private
router.post('/change-password', authenticate, [
  body('currentPassword').notEmpty().withMessage('Le mot de passe actuel est requis'),
  body('newPassword').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères')
], async (req, res) => {
  try {
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Récupérer l'utilisateur avec le mot de passe
    const user = await User.findById(req.user._id);
    
    // Vérifier le mot de passe actuel
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        message: 'Mot de passe actuel incorrect'
      });
    }

    // Mettre à jour le mot de passe
    user.password = newPassword;
    await user.save();

    res.json({
      message: 'Mot de passe modifié avec succès'
    });

  } catch (error) {
    console.error('Erreur lors du changement de mot de passe:', error);
    res.status(500).json({
      message: 'Erreur serveur lors du changement de mot de passe'
    });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Demander une réinitialisation de mot de passe
// @access  Public
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Email invalide')
], async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Ne pas révéler si l'email existe ou non
      return res.json({
        message: 'Si cet email existe, vous recevrez un lien de réinitialisation'
      });
    }

    // Générer un token de réinitialisation
    const resetToken = jwt.sign(
      { userId: user._id, type: 'password_reset' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Envoyer l'email avec le lien de réinitialisation
    const emailResult = await emailService.sendPasswordResetEmail(email, resetToken);
    
    if (emailResult.success) {
      console.log(`✅ Email de réinitialisation envoyé à ${email}`);
    } else {
      console.log(`❌ Erreur lors de l'envoi de l'email à ${email}:`, emailResult.error);
      // Afficher le token en console pour le développement
      console.log(`🔑 Token de réinitialisation pour ${email}: ${resetToken}`);
      console.log(`🔗 Lien de réinitialisation: ${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`);
    }

    res.json({
      message: 'Si cet email existe, vous recevrez un lien de réinitialisation'
    });

  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Réinitialiser le mot de passe avec un token
// @access  Public
router.post('/reset-password', [
  body('token').notEmpty().withMessage('Token requis'),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
], async (req, res) => {
  try {
    const { token, password } = req.body;

    // Vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'password_reset') {
      return res.status(400).json({
        message: 'Token invalide'
      });
    }

    // Trouver l'utilisateur
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(400).json({
        message: 'Utilisateur non trouvé'
      });
    }

    // Mettre à jour le mot de passe
    user.password = password;
    await user.save();

    res.json({
      message: 'Mot de passe réinitialisé avec succès'
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(400).json({
        message: 'Token invalide'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({
        message: 'Token expiré'
      });
    }
    
    console.error('Erreur lors de la réinitialisation:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;



