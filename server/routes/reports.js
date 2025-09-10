const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult, query } = require('express-validator');
const Report = require('../models/Report');
const { authenticate, authorize, canModify } = require('../middleware/auth');

const router = express.Router();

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
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB par défaut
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

// @route   POST /api/reports
// @desc    Créer un nouveau signalement
// @access  Private (Citoyens)
router.post('/', authenticate, upload.array('images', 5), parseFormData, [
  body('description').trim().isLength({ min: 1, max: 2000 }).withMessage('La description est requise'),
  body('category').optional().isIn(['ordures_non_ramassees', 'depotoir_sauvage', 'conteneur_plein', 'conteneur_casse', 'dechets_dangereux', 'autre']).withMessage('Catégorie invalide'),
  body('location.address').optional().notEmpty().withMessage('L\'adresse est requise'),
  body('location.coordinates.lat').optional().isFloat({ min: -90, max: 90 }).withMessage('Latitude invalide'),
  body('location.coordinates.lng').optional().isFloat({ min: -180, max: 180 }).withMessage('Longitude invalide')
], async (req, res) => {
  try {
    // Debug: Afficher les données reçues
    console.log('=== DONNÉES REÇUES ===');
    console.log('Body:', req.body);
    console.log('Files:', req.files);
    console.log('========================');
    
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('=== ERREURS DE VALIDATION ===');
      console.log(errors.array());
      console.log('=============================');
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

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
    await report.populate('reporter', 'firstName lastName email');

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

// @route   GET /api/reports
// @desc    Obtenir la liste des signalements
// @access  Public (avec filtres)
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limite invalide'),
  query('category').optional().isIn(['ordures_non_ramassees', 'depotoir_sauvage', 'conteneur_plein', 'conteneur_casse', 'dechets_dangereux', 'autre']),
  query('status').optional().isIn(['pending', 'in_progress', 'resolved', 'rejected']),
  query('lat').optional().isFloat({ min: -90, max: 90 }),
  query('lng').optional().isFloat({ min: -180, max: 180 }),
  query('radius').optional().isFloat({ min: 0.1, max: 50 })
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Construire le filtre
    const filter = { isPublic: true };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Filtre géographique
    if (req.query.lat && req.query.lng) {
      const lat = parseFloat(req.query.lat);
      const lng = parseFloat(req.query.lng);
      const radius = parseFloat(req.query.radius) || 5; // 5km par défaut

      filter['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat]
          },
          $maxDistance: radius * 1000 // Conversion en mètres
        }
      };
    }

    // Recherche textuelle
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const reports = await Report.find(filter)
      .populate('reporter', 'firstName lastName')
      .populate('assignedTo', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments(filter);

    res.json({
      reports,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des signalements:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/reports/:id
// @desc    Obtenir un signalement par ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reporter', 'firstName lastName')
      .populate('assignedTo', 'firstName lastName')
      .populate('adminNotes.addedBy', 'firstName lastName');

    if (!report) {
      return res.status(404).json({
        message: 'Signalement non trouvé'
      });
    }

    res.json({ report });

  } catch (error) {
    console.error('Erreur lors de la récupération du signalement:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/reports/:id
// @desc    Mettre à jour un signalement
// @access  Private (Propriétaire ou Admin)
router.put('/:id', authenticate, upload.array('images', 5), [
  body('description').optional().trim().isLength({ min: 10, max: 1000 }),
  body('category').optional().isIn(['ordures_non_ramassees', 'depotoir_sauvage', 'conteneur_plein', 'conteneur_casse', 'dechets_dangereux', 'autre'])
], async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        message: 'Signalement non trouvé'
      });
    }

    // Vérifier les permissions
    if (req.user.role !== 'admin' && report.reporter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Vous ne pouvez pas modifier ce signalement'
      });
    }

    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { title, description, category, tags } = req.body;

    // Mettre à jour les champs
    if (title) report.title = title;
    if (description) report.description = description;
    if (category) report.category = category;
    if (tags) report.tags = tags.split(',').map(tag => tag.trim());

    // Ajouter de nouvelles images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        size: file.size
      }));
      report.images.push(...newImages);
    }

    await report.save();
    await report.populate('reporter', 'firstName lastName');

    res.json({
      message: 'Signalement mis à jour avec succès',
      report
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du signalement:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/reports/:id
// @desc    Supprimer un signalement
// @access  Private (Propriétaire ou Admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        message: 'Signalement non trouvé'
      });
    }

    // Vérifier les permissions
    if (req.user.role !== 'admin' && report.reporter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Vous ne pouvez pas supprimer ce signalement'
      });
    }

    await Report.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Signalement supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du signalement:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/reports/user/my-reports
// @desc    Obtenir les signalements de l'utilisateur connecté
// @access  Private
router.get('/user/my-reports', authenticate, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reports = await Report.find({ reporter: req.user._id })
      .populate('assignedTo', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments({ reporter: req.user._id });

    res.json({
      reports,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des signalements:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;



