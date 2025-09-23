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

    // Validation supplémentaire
    if (!description || !category || !location || !location.coordinates) {
      return res.status(400).json({
        message: 'Données manquantes',
        details: {
          hasDescription: !!description,
          hasCategory: !!category,
          hasLocation: !!location,
          hasCoordinates: !!(location && location.coordinates)
        }
      });
    }

    // Préparer les données des images
    const images = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size
    })) : [];

    // Vérifier et parser les coordonnées
    const lat = parseFloat(location.coordinates.lat);
    const lng = parseFloat(location.coordinates.lng);
    
    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({
        message: 'Coordonnées invalides',
        details: {
          lat: location.coordinates.lat,
          lng: location.coordinates.lng,
          parsedLat: lat,
          parsedLng: lng
        }
      });
    }

    // Créer le signalement
    const report = new Report({
      reporter: req.user._id,
      description,
      category,
      location: {
        address: location.address,
        coordinates: {
          lat,
          lng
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
      .populate('comments.user', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Ajouter les compteurs de réactions pour chaque signalement
    const reportsWithReactions = reports.map(report => {
      const reactionCounts = {
        like: report.reactions.filter(r => r.type === 'like').length,
        dislike: report.reactions.filter(r => r.type === 'dislike').length,
        confirm: report.reactions.filter(r => r.type === 'confirm').length,
        duplicate: report.reactions.filter(r => r.type === 'duplicate').length
      };
      
      return {
        ...report.toObject(),
        reactions: reactionCounts
      };
    });

    const total = await Report.countDocuments(filter);

    res.json({
      reports: reportsWithReactions,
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
      .populate('adminNotes.addedBy', 'firstName lastName')
      .populate('comments.user', 'firstName lastName');

    if (!report) {
      return res.status(404).json({
        message: 'Signalement non trouvé'
      });
    }

    // Ajouter les compteurs de réactions
    const reactionCounts = {
      like: report.reactions.filter(r => r.type === 'like').length,
      dislike: report.reactions.filter(r => r.type === 'dislike').length,
      confirm: report.reactions.filter(r => r.type === 'confirm').length,
      duplicate: report.reactions.filter(r => r.type === 'duplicate').length
    };

    const reportWithReactions = {
      ...report.toObject(),
      reactions: reactionCounts
    };

    res.json({ report: reportWithReactions });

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

// @route   POST /api/reports/:id/comments
// @desc    Ajouter un commentaire à un signalement
// @access  Private
router.post('/:id/comments', authenticate, [
  body('content').trim().isLength({ min: 1, max: 500 }).withMessage('Le commentaire doit contenir entre 1 et 500 caractères')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    // Vérifier que l'ID est valide
    if (!req.params.id || req.params.id === 'undefined' || req.params.id === 'null') {
      return res.status(400).json({ message: 'ID du signalement invalide' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    const comment = {
      user: req.user._id,
      content: req.body.content
    };

    report.comments.push(comment);
    await report.save();

    // Populate le commentaire avec les informations de l'utilisateur
    await report.populate('comments.user', 'firstName lastName');

    res.json({
      message: 'Commentaire ajouté avec succès',
      comment: report.comments[report.comments.length - 1]
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout du commentaire:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST /api/reports/:id/reactions
// @desc    Ajouter ou modifier une réaction à un signalement
// @access  Private
router.post('/:id/reactions', authenticate, [
  body('type').isIn(['like', 'dislike', 'confirm', 'duplicate']).withMessage('Type de réaction invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    const { type } = req.body;
    const userId = req.user._id;

    // Vérifier si l'utilisateur a déjà réagi
    const existingReactionIndex = report.reactions.findIndex(
      reaction => reaction.user.toString() === userId.toString()
    );

    if (existingReactionIndex !== -1) {
      // Mettre à jour la réaction existante
      report.reactions[existingReactionIndex].type = type;
    } else {
      // Ajouter une nouvelle réaction
      report.reactions.push({
        user: userId,
        type: type
      });
    }

    await report.save();

    // Compter les réactions
    const reactionCounts = {
      like: report.reactions.filter(r => r.type === 'like').length,
      dislike: report.reactions.filter(r => r.type === 'dislike').length,
      confirm: report.reactions.filter(r => r.type === 'confirm').length,
      duplicate: report.reactions.filter(r => r.type === 'duplicate').length
    };

    res.json({
      message: 'Réaction ajoutée avec succès',
      reactionCounts,
      userReaction: type
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout de la réaction:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE /api/reports/:id/reactions
// @desc    Supprimer la réaction d'un utilisateur
// @access  Private
router.delete('/:id/reactions', authenticate, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    const userId = req.user._id;
    report.reactions = report.reactions.filter(
      reaction => reaction.user.toString() !== userId.toString()
    );

    await report.save();

    // Compter les réactions
    const reactionCounts = {
      like: report.reactions.filter(r => r.type === 'like').length,
      dislike: report.reactions.filter(r => r.type === 'dislike').length,
      confirm: report.reactions.filter(r => r.type === 'confirm').length,
      duplicate: report.reactions.filter(r => r.type === 'duplicate').length
    };

    res.json({
      message: 'Réaction supprimée avec succès',
      reactionCounts
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de la réaction:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET /api/reports/:id/comments
// @desc    Récupérer les commentaires d'un signalement
// @access  Public
router.get('/:id/comments', async (req, res) => {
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

// @route   GET /api/reports/:id/reactions
// @desc    Récupérer les réactions d'un signalement
// @access  Public
router.get('/:id/reactions', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id).select('reactions');
    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    const reactionCounts = {
      like: report.reactions.filter(r => r.type === 'like').length,
      dislike: report.reactions.filter(r => r.type === 'dislike').length,
      confirm: report.reactions.filter(r => r.type === 'confirm').length,
      duplicate: report.reactions.filter(r => r.type === 'duplicate').length
    };

    res.json({
      reactionCounts,
      totalReactions: report.reactions.length
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des réactions:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST /api/reports/:id/mark-duplicate
// @desc    Marquer un signalement comme doublon
// @access  Private
router.post('/:id/mark-duplicate', authenticate, [
  body('originalReportId').isMongoId().withMessage('ID du signalement original invalide')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { originalReportId } = req.body;
    const duplicateReportId = req.params.id;

    // Vérifier que les deux signalements existent
    const [duplicateReport, originalReport] = await Promise.all([
      Report.findById(duplicateReportId),
      Report.findById(originalReportId)
    ]);

    if (!duplicateReport || !originalReport) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    // Marquer comme doublon
    duplicateReport.isDuplicate = true;
    duplicateReport.originalReport = originalReportId;
    await duplicateReport.save();

    // Ajouter à la liste des doublons du signalement original
    originalReport.duplicateReports.push(duplicateReportId);
    await originalReport.save();

    res.json({
      message: 'Signalement marqué comme doublon avec succès'
    });

  } catch (error) {
    console.error('Erreur lors du marquage comme doublon:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST /api/reports/:id/collect
// @desc    Marquer un signalement comme collecté
// @access  Private (Admin only)
router.post('/:id/collect', authenticate, async (req, res) => {
  try {
    const reportId = req.params.id;
    
    // Vérifier que le signalement existe
    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    // Marquer comme collecté
    report.status = 'resolved';
    report.collectedAt = new Date();
    report.collectedBy = req.user.id;
    
    await report.save();

    res.json({
      message: 'Signalement marqué comme collecté',
      report: {
        id: report._id,
        status: report.status,
        collectedAt: report.collectedAt,
        collectedBy: report.collectedBy
      }
    });

  } catch (error) {
    console.error('Erreur lors du marquage comme collecté:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;



