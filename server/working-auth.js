const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const Report = require('./models/Report');
require('dotenv').config();

const app = express();

// Configuration de multer pour l'upload d'images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/reports/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Seules les images (JPEG, PNG, GIF) sont autorisées'));
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Servir les fichiers statiques

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets')
.then(() => console.log('✅ MongoDB connecté'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Schéma utilisateur simplifié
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

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Méthode pour obtenir le profil public
userSchema.methods.getPublicProfile = function() {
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
};

const User = mongoose.model('User', userSchema);

// Schéma pour les signalements
const reportSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur qui signale est requis']
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    trim: true,
    maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères']
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: [
      'ordures_non_ramassees',
      'depotoir_sauvage',
      'conteneur_plein',
      'conteneur_casse',
      'dechets_dangereux',
      'autre'
    ]
  },
  location: {
    address: {
      type: String,
      required: [true, 'L\'adresse est requise']
    },
    coordinates: {
      lat: {
        type: Number,
        required: [true, 'La latitude est requise'],
        min: [-90, 'Latitude invalide'],
        max: [90, 'Latitude invalide']
      },
      lng: {
        type: Number,
        required: [true, 'La longitude est requise'],
        min: [-180, 'Longitude invalide'],
        max: [180, 'Longitude invalide']
      }
    }
  },
  images: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    uploadedAt: { type: Date, default: Date.now }
  }],
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'resolved', 'rejected', 'collected'],
    default: 'pending'
  },
  adminNotes: String,
  collectionNotes: String,
  collectionDate: Date,
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  collectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  adminNotes: [{
    note: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    addedAt: { type: Date, default: Date.now }
  }],
  resolution: {
    description: String,
    resolvedAt: Date,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    images: [{
      filename: String,
      originalName: String,
      path: String
    }]
  },
  estimatedResolutionDate: Date,
  tags: [String],
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Méthode virtuelle pour obtenir l'URL de la première image
reportSchema.virtual('imageUrl').get(function() {
  if (this.images && this.images.length > 0) {
    return `/uploads/reports/${this.images[0].filename}`;
  }
  return null;
});

// S'assurer que les champs virtuels sont inclus dans la sérialisation JSON
reportSchema.set('toJSON', { virtuals: true });
reportSchema.set('toObject', { virtuals: true });

const Report = mongoose.model('Report', reportSchema);

// Schéma pour les plannings de collecte
const collectionScheduleSchema = new mongoose.Schema({
  zone: {
    name: { type: String, required: true },
    description: String
  },
  wasteType: {
    type: String,
    enum: ['general', 'recyclable', 'organic', 'hazardous', 'bulky'],
    required: true
  },
  date: { type: Date, required: true },
  timeSlot: {
    start: { type: String, required: true },
    end: { type: String, required: true }
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'delayed'],
    default: 'scheduled'
  },
  assignedCollector: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: String,
  completionNotes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const CollectionSchedule = mongoose.model('CollectionSchedule', collectionScheduleSchema);

// Route de test
app.get('/api/test', (req, res) => {
  res.json({ message: 'API fonctionnelle !' });
});

// Middleware d'authentification
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Token d\'accès requis' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Token invalide' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token invalide' });
  }
};

// Routes pour les signalements
app.get('/api/reports', async (req, res) => {
  try {
    const reports = await Report.find({ isPublic: true })
      .populate('reporter', 'firstName lastName')
      .sort({ createdAt: -1 });
    
    res.json({
      reports: reports,
      total: reports.length
    });
  } catch (error) {
    console.error('Erreur lors du chargement des signalements:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/reports/:id - Récupérer un signalement par ID
app.get('/api/reports/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reporter', 'firstName lastName')
      .populate('assignedTo', 'firstName lastName')
      .populate('adminNotes.addedBy', 'firstName lastName')
      .populate('comments.user', 'firstName lastName');

    if (!report) {
      return res.status(404).json({
        message: 'Signalement non trouvé'
      });
    }

    res.json({
      report: report
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du signalement:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/reports/:id/comments - Récupérer les commentaires d'un signalement
app.get('/api/reports/:id/comments', async (req, res) => {
  try {
    // Vérifier que l'ID est valide
    if (!req.params.id || req.params.id === 'undefined' || req.params.id === 'null') {
      return res.status(400).json({ message: 'ID du signalement invalide' });
    }

    const report = await Report.findById(req.params.id)
      .populate('comments.user', 'firstName lastName')
      .select('comments');

    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    res.json({
      comments: report.comments.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des commentaires:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Middleware pour parser les données FormData avec objets imbriqués
const parseFormData = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    // Parser les données imbriquées
    const parsed = {};
    for (const [key, value] of Object.entries(req.body)) {
      if (key.includes('.')) {
        const keys = key.split('.');
        let current = parsed;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) {
            current[keys[i]] = {};
          }
          current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
      } else {
        parsed[key] = value;
      }
    }
    req.body = parsed;
  }
  next();
};

// Route pour créer un signalement
app.post('/api/reports', authenticate, upload.array('images', 5), parseFormData, async (req, res) => {
  try {
    const { description, category, location, tags } = req.body;

    // Préparer les données des images
    const images = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size
    })) : [];

    // Créer le signalement
    const report = new Report({
      reporter: req.user._id,
      description,
      category,
      location: {
        address: location.address,
        coordinates: {
          lat: parseFloat(location.coordinates.lat),
          lng: parseFloat(location.coordinates.lng)
        }
      },
      images,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : []
    });

    await report.save();
    await report.populate('reporter', 'firstName lastName');
    
    res.status(201).json({
      message: 'Signalement créé avec succès',
      report
    });

  } catch (error) {
    console.error('Erreur lors de la création du signalement:', error);
    res.status(500).json({
      message: 'Erreur serveur lors de la création du signalement'
    });
  }
});

// Routes pour les articles
app.get('/api/articles', async (req, res) => {
  try {
    const mockArticles = [
      {
        _id: '1',
        title: 'Comment bien trier ses déchets',
        excerpt: 'Guide complet pour le tri sélectif',
        content: 'Contenu de l\'article...',
        author: { firstName: 'Marie', lastName: 'Dubois' },
        category: 'Tri sélectif',
        publishedAt: new Date(),
        views: 1250,
        likes: 89
      },
      {
        _id: '2',
        title: 'Le compostage domestique',
        excerpt: 'Apprenez les bases du compostage',
        content: 'Contenu de l\'article...',
        author: { firstName: 'Jean', lastName: 'Martin' },
        category: 'Compostage',
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        views: 980,
        likes: 67
      }
    ];
    
    res.json({
      articles: mockArticles,
      total: mockArticles.length
    });
  } catch (error) {
    console.error('Erreur lors du chargement des articles:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Route pour les zones de collecte
app.get('/api/collection-zones', async (req, res) => {
  try {
    const mockZones = [
      {
        _id: '1',
        name: 'Zone Centre-ville',
        location: { lat: 9.6412, lng: -13.5784 },
        type: 'Tri sélectif',
        schedule: 'Lundi et Jeudi 8h-12h'
      },
      {
        _id: '2',
        name: 'Zone Quartier Nord',
        location: { lat: 9.6415, lng: -13.5787 },
        type: 'Compostage',
        schedule: 'Mardi et Vendredi 14h-18h'
      }
    ];
    
    res.json({
      zones: mockZones,
      total: mockZones.length
    });
  } catch (error) {
    console.error('Erreur lors du chargement des zones:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Stockage en mémoire des plannings (pour la démo)
let schedules = [
  {
    _id: '1',
    zone: { _id: '1', name: 'Zone Centre-ville' },
    date: new Date(),
    timeSlot: { start: '08:00', end: '12:00' },
    wasteType: 'general',
    status: 'scheduled',
    assignedTruck: { truckId: 'TR001', driver: { firstName: 'Moussa', lastName: 'Diallo' }, capacity: 5000, licensePlate: 'AB-123-CD' },
    notes: 'Collecte normale',
    createdBy: { firstName: 'Admin', lastName: 'System' },
    // Nouveaux champs pour le suivi
    actualStartTime: null,
    actualEndTime: null,
    completedBy: null,
    completionNotes: '',
    issues: [],
    citizenReports: []
  },
  {
    _id: '2',
    zone: { _id: '2', name: 'Zone Quartier Nord' },
    date: new Date(Date.now() + 24 * 60 * 60 * 1000),
    timeSlot: { start: '14:00', end: '18:00' },
    wasteType: 'recyclable',
    status: 'scheduled',
    assignedTruck: { truckId: 'TR002', driver: { firstName: 'Fatou', lastName: 'Camara' }, capacity: 3000, licensePlate: 'EF-456-GH' },
    notes: 'Collecte recyclage',
    createdBy: { firstName: 'Admin', lastName: 'System' },
    // Nouveaux champs pour le suivi
    actualStartTime: null,
    actualEndTime: null,
    completedBy: null,
    completionNotes: '',
    issues: [],
    citizenReports: []
  }
];

// Historique des collectes
let collectionHistory = [];

// Routes pour les plannings de collecte
app.get('/api/collection-schedule', async (req, res) => {
  try {
    res.json({
      schedules: schedules,
      total: schedules.length
    });
  } catch (error) {
    console.error('Erreur lors du chargement des plannings:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Route pour créer un planning (Admin seulement)
app.post('/api/collection-schedule', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const { zone, date, timeSlot, wasteType, assignedTruck, notes } = req.body;
    
    const schedule = {
      _id: Date.now().toString(),
      zone: { _id: zone, name: 'Zone ' + zone },
      date: new Date(date),
      timeSlot,
      wasteType,
      status: 'scheduled',
      assignedTruck,
      notes,
      createdBy: {
        firstName: req.user.firstName,
        lastName: req.user.lastName
      }
    };
    
    // Ajouter le planning à la liste
    schedules.push(schedule);
    
    res.status(201).json({
      message: 'Planning créé avec succès',
      schedule
    });
  } catch (error) {
    console.error('Erreur lors de la création du planning:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création du planning' });
  }
});

// Route pour modifier un planning (Admin seulement)
app.put('/api/collection-schedule/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const { zone, date, timeSlot, wasteType, assignedTruck, notes, status } = req.body;
    
    const scheduleIndex = schedules.findIndex(s => s._id === req.params.id);
    if (scheduleIndex === -1) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }
    
    schedules[scheduleIndex] = {
      ...schedules[scheduleIndex],
      zone: { _id: zone, name: 'Zone ' + zone },
      date: new Date(date),
      timeSlot,
      wasteType,
      status: status || 'scheduled',
      assignedTruck,
      notes,
      updatedBy: {
        firstName: req.user.firstName,
        lastName: req.user.lastName
      }
    };
    
    res.json({
      message: 'Planning modifié avec succès',
      schedule: schedules[scheduleIndex]
    });
  } catch (error) {
    console.error('Erreur lors de la modification du planning:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la modification du planning' });
  }
});

// Route pour supprimer un planning (Admin seulement)
app.delete('/api/collection-schedule/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const scheduleIndex = schedules.findIndex(s => s._id === req.params.id);
    if (scheduleIndex === -1) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }
    
    schedules.splice(scheduleIndex, 1);
    
    res.json({
      message: 'Planning supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du planning:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression du planning' });
  }
});

// ===== ROUTES DE SUIVI DES ACTIVITÉS =====

// Route pour démarrer une collecte (Agent/Admin)
app.post('/api/collection-schedule/:id/start', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'collector') {
      return res.status(403).json({ message: 'Accès refusé. Agent ou Admin requis.' });
    }

    const scheduleIndex = schedules.findIndex(s => s._id === req.params.id);
    if (scheduleIndex === -1) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }

    schedules[scheduleIndex].status = 'in_progress';
    schedules[scheduleIndex].actualStartTime = new Date();
    
    res.json({
      message: 'Collecte démarrée avec succès',
      schedule: schedules[scheduleIndex]
    });
  } catch (error) {
    console.error('Erreur lors du démarrage de la collecte:', error);
    res.status(500).json({ message: 'Erreur serveur lors du démarrage de la collecte' });
  }
});

// Route pour terminer une collecte (Agent/Admin)
app.post('/api/collection-schedule/:id/complete', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'collector') {
      return res.status(403).json({ message: 'Accès refusé. Agent ou Admin requis.' });
    }

    const { completionNotes, issues } = req.body;
    const scheduleIndex = schedules.findIndex(s => s._id === req.params.id);
    
    if (scheduleIndex === -1) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }

    schedules[scheduleIndex].status = 'completed';
    schedules[scheduleIndex].actualEndTime = new Date();
    schedules[scheduleIndex].completedBy = {
      firstName: req.user.firstName,
      lastName: req.user.lastName
    };
    schedules[scheduleIndex].completionNotes = completionNotes || '';
    schedules[scheduleIndex].issues = issues || [];

    // Ajouter à l'historique
    collectionHistory.push({
      ...schedules[scheduleIndex],
      archivedAt: new Date()
    });
    
    res.json({
      message: 'Collecte terminée avec succès',
      schedule: schedules[scheduleIndex]
    });
  } catch (error) {
    console.error('Erreur lors de la finalisation de la collecte:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la finalisation de la collecte' });
  }
});

// Route pour signaler un problème lié à un planning (Citoyen)
app.post('/api/collection-schedule/:id/report', authenticate, async (req, res) => {
  try {
    const { issue, description } = req.body;
    const scheduleIndex = schedules.findIndex(s => s._id === req.params.id);
    
    if (scheduleIndex === -1) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }

    const report = {
      id: Date.now().toString(),
      issue,
      description,
      reportedBy: {
        firstName: req.user.firstName,
        lastName: req.user.lastName
      },
      reportedAt: new Date(),
      status: 'pending'
    };

    schedules[scheduleIndex].citizenReports.push(report);
    
    res.json({
      message: 'Signalement envoyé avec succès',
      report
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi du signalement:', error);
    res.status(500).json({ message: 'Erreur serveur lors de l\'envoi du signalement' });
  }
});

// Route pour obtenir l'historique des collectes (Admin)
app.get('/api/collection-history', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    res.json({
      history: collectionHistory,
      total: collectionHistory.length
    });
  } catch (error) {
    console.error('Erreur lors du chargement de l\'historique:', error);
    res.status(500).json({ message: 'Erreur serveur lors du chargement de l\'historique' });
  }
});

// Route pour obtenir les statistiques du tableau de bord (Admin)
app.get('/api/dashboard/stats', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaySchedules = schedules.filter(s => {
      const scheduleDate = new Date(s.date);
      return scheduleDate >= today && scheduleDate < tomorrow;
    });

    const stats = {
      today: {
        total: todaySchedules.length,
        scheduled: todaySchedules.filter(s => s.status === 'scheduled').length,
        inProgress: todaySchedules.filter(s => s.status === 'in_progress').length,
        completed: todaySchedules.filter(s => s.status === 'completed').length,
        delayed: todaySchedules.filter(s => s.status === 'delayed').length
      },
      overall: {
        total: schedules.length,
        completed: schedules.filter(s => s.status === 'completed').length,
        pending: schedules.filter(s => s.status === 'scheduled').length,
        inProgress: schedules.filter(s => s.status === 'in_progress').length
      },
      reports: {
        total: schedules.reduce((acc, s) => acc + s.citizenReports.length, 0),
        pending: schedules.reduce((acc, s) => acc + s.citizenReports.filter(r => r.status === 'pending').length, 0)
      }
    };

    res.json({ stats });
  } catch (error) {
    console.error('Erreur lors du chargement des statistiques:', error);
    res.status(500).json({ message: 'Erreur serveur lors du chargement des statistiques' });
  }
});

// Route de connexion
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email et mot de passe requis'
      });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'fallback-secret', {
      expiresIn: '7d'
    });
    
    res.json({
      message: 'Connexion réussie',
      token,
      user: user.getPublicProfile()
    });
    
  } catch (error) {
    console.error('❌ Erreur de connexion:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
});

// Route d'inscription
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;
    
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        message: 'Tous les champs sont requis'
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({
        message: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: 'Un compte avec cet email existe déjà'
      });
    }
    
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      phone
    });
    
    await user.save();
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'fallback-secret', {
      expiresIn: '7d'
    });
    
    res.status(201).json({
      message: 'Compte créé avec succès',
      token,
      user: user.getPublicProfile()
    });
    
  } catch (error) {
    console.error('❌ Erreur d\'inscription:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
});

// Routes pour la gestion des utilisateurs (Admin seulement)
// GET /api/users - Récupérer tous les utilisateurs
app.get('/api/users', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/users/:id - Récupérer un utilisateur par ID
app.get('/api/users/:id', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const user = await User.findById(req.params.id, { password: 0 });
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    res.json(user);
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// PUT /api/users/:id - Modifier un utilisateur
app.put('/api/users/:id', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const { firstName, lastName, email, phone, address, role } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé' });
      }
    }

    // Mettre à jour les champs
    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.email = email || user.email;
    user.phone = phone || user.phone;
    user.address = address || user.address;
    user.role = role || user.role;

    await user.save();

    // Retourner l'utilisateur sans le mot de passe
    const { password, ...userWithoutPassword } = user.toObject();
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Erreur lors de la modification de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// DELETE /api/users/:id - Supprimer un utilisateur
app.delete('/api/users/:id', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Empêcher l'auto-suppression
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas vous supprimer vous-même' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Utilisateur supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/admin/dashboard - Dashboard admin
app.get('/api/admin/dashboard', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    // Compter les utilisateurs
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: 'admin' });
    const regularUsers = await User.countDocuments({ role: 'user' });

    // Compter les signalements
    const totalReports = await Report.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'pending' });
    const resolvedReports = await Report.countDocuments({ status: 'resolved' });
    const inProgressReports = await Report.countDocuments({ status: 'in_progress' });

    // Compter les plannings
    const totalSchedules = await CollectionSchedule.countDocuments();
    const scheduledSchedules = await CollectionSchedule.countDocuments({ status: 'scheduled' });
    const completedSchedules = await CollectionSchedule.countDocuments({ status: 'completed' });
    const cancelledSchedules = await CollectionSchedule.countDocuments({ status: 'cancelled' });

    // Statistiques des 7 derniers jours
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentReports = await Report.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    const recentSchedules = await CollectionSchedule.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Utilisateurs récents
    const recentUsers = await User.find({
      createdAt: { $gte: sevenDaysAgo }
    }).select('firstName lastName email createdAt').sort({ createdAt: -1 }).limit(5);

    // Tous les signalements récents
    const recentReportsList = await Report.find()
      .populate('reporter', 'firstName lastName email')
      .select('title description status createdAt location imageUrl')
      .sort({ createdAt: -1 })
      .limit(10);

    // Signalements des 7 derniers jours
    const recentReportsCount = await Report.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Aujourd'hui
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaySchedules = await CollectionSchedule.countDocuments({
      date: { $gte: today, $lt: tomorrow }
    });

    const todayCompleted = await CollectionSchedule.countDocuments({
      date: { $gte: today, $lt: tomorrow },
      status: 'completed'
    });

    const todayInProgress = await CollectionSchedule.countDocuments({
      date: { $gte: today, $lt: tomorrow },
      status: 'in_progress'
    });

    const todayDelayed = await CollectionSchedule.countDocuments({
      date: { $gte: today, $lt: tomorrow },
      status: 'delayed'
    });

    res.json({
      statistics: {
        today: {
          total: todaySchedules,
          completed: todayCompleted,
          inProgress: todayInProgress,
          delayed: todayDelayed
        },
        reports: {
          total: totalReports
        },
        overall: {
          total: totalSchedules,
          completed: completedSchedules,
          pending: scheduledSchedules,
          inProgress: await CollectionSchedule.countDocuments({ status: 'in_progress' })
        }
      },
      users: {
        total: totalUsers,
        admin: adminUsers,
        regular: regularUsers,
        recent: recentUsers
      },
      reports: {
        total: totalReports,
        pending: pendingReports,
        resolved: resolvedReports,
        inProgress: inProgressReports,
        recent: recentReportsCount,
        recentList: recentReportsList
      },
      schedules: {
        total: totalSchedules,
        scheduled: scheduledSchedules,
        completed: completedSchedules,
        cancelled: cancelledSchedules,
        recent: recentSchedules
      },
      summary: {
        totalUsers,
        totalReports,
        totalSchedules,
        recentReports,
        recentSchedules
      }
    });
  } catch (error) {
    console.error('Erreur lors du chargement du dashboard:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/collection-schedule - Récupérer tous les plannings
app.get('/api/collection-schedule', authenticate, async (req, res) => {
  try {
    const schedules = await CollectionSchedule.find()
      .populate('assignedCollector', 'firstName lastName email')
      .sort({ date: 1, 'timeSlot.start': 1 });

    res.json({ schedules });
  } catch (error) {
    console.error('Erreur lors de la récupération des plannings:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/reports - Récupérer tous les signalements (admin)
app.get('/api/reports', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const reports = await Report.find()
      .populate('reporter', 'firstName lastName email phone')
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (error) {
    console.error('Erreur lors de la récupération des signalements:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// PUT /api/reports/:id/status - Mettre à jour le statut d'un signalement (admin)
app.put('/api/reports/:id/status', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const { status, adminNotes } = req.body;
    const { id } = req.params;

    const report = await Report.findByIdAndUpdate(
      id,
      { 
        status,
        adminNotes: adminNotes || '',
        updatedAt: new Date(),
        processedBy: req.user._id
      },
      { new: true }
    ).populate('reporter', 'firstName lastName email phone');

    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    res.json({ 
      message: 'Statut mis à jour avec succès',
      report 
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// POST /api/reports/:id/collect - Marquer un signalement comme ramassé (admin)
app.post('/api/reports/:id/collect', authenticate, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const { collectionNotes, collectionDate } = req.body;
    const { id } = req.params;

    const report = await Report.findByIdAndUpdate(
      id,
      { 
        status: 'resolved',
        collectionNotes: collectionNotes || 'Déchet ramassé',
        collectionDate: collectionDate || new Date(),
        collectedBy: req.user._id,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('reporter', 'firstName lastName email phone');

    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    res.json({ 
      message: 'Déchet marqué comme ramassé',
      report 
    });
  } catch (error) {
    console.error('Erreur lors du marquage du déchet:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur d'authentification sur le port ${PORT}`);
});
