const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets')
.then(() => console.log('✅ MongoDB connecté'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Route de test simple
app.post('/test-simple', async (req, res) => {
  try {
    console.log('📝 Données reçues:', req.body);
    
    const { firstName, lastName, email, password, phone } = req.body;
    
    // Créer l'utilisateur
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      phone
    });
    
    console.log('💾 Sauvegarde...');
    await user.save();
    console.log('✅ Sauvegardé');
    
    // Générer token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'fallback-secret', {
      expiresIn: '7d'
    });
    
    console.log('✅ Token généré');
    
    res.json({
      message: 'Succès',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({
      message: 'Erreur',
      error: error.message
    });
  }
});

const PORT = 5002;
app.listen(PORT, () => {
  console.log(`🚀 Test server sur port ${PORT}`);
});









