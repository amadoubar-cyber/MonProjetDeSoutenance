const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('uploads'));

// Connexion à MongoDB
mongoose.connect('mongodb://localhost:27017/gestion-dechets')
.then(() => console.log('✅ MongoDB connecté'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Schéma utilisateur
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'citizen' }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Schéma signalement
const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  location: {
    address: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  images: [{
    filename: String,
    originalName: String,
    path: String
  }],
  status: { type: String, default: 'pending' }
}, { timestamps: true });

// Méthode virtuelle pour imageUrl
reportSchema.virtual('imageUrl').get(function() {
  if (this.images && this.images.length > 0) {
    return `/uploads/reports/${this.images[0].filename}`;
  }
  return null;
});

reportSchema.set('toJSON', { virtuals: true });

const Report = mongoose.model('Report', reportSchema);

// Configuration multer
const storage = multer.diskStorage({
  destination: 'uploads/reports/',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'Serveur fonctionnel !' });
});

// GET /api/reports - Récupérer tous les signalements
app.get('/api/reports', async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    res.json({
      reports: reports,
      total: reports.length
    });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// POST /api/reports - Créer un signalement
app.post('/api/reports', upload.array('images', 5), async (req, res) => {
  try {
    const { description, category, address, latitude, longitude } = req.body;
    
    // Créer un utilisateur par défaut si nécessaire
    let user = await User.findOne({ email: 'test@example.com' });
    if (!user) {
      user = new User({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: 'password123'
      });
      await user.save();
    }
    
    const report = new Report({
      reporter: user._id,
      description,
      category,
      location: {
        address: address || 'Labé, Guinée',
        coordinates: {
          lat: parseFloat(latitude) || 11.3167,
          lng: parseFloat(longitude) || -12.2833
        }
      },
      images: req.files ? req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path
      })) : []
    });
    
    await report.save();
    await report.populate('reporter', 'firstName lastName');
    
    res.status(201).json({
      message: 'Signalement créé avec succès',
      report
    });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur simple sur le port ${PORT}`);
});


