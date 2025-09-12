const express = require('express');
const { body, validationResult, query } = require('express-validator');
const CollectionZone = require('../models/CollectionZone');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/collection-zones
// @desc    Obtenir toutes les zones de collecte
// @access  Public
router.get('/', [
  query('type').optional().isIn(['residential', 'commercial', 'industrial', 'mixed']),
  query('lat').optional().isFloat({ min: -90, max: 90 }),
  query('lng').optional().isFloat({ min: -180, max: 180 }),
  query('radius').optional().isFloat({ min: 0.1, max: 50 })
], async (req, res) => {
  try {
    const filter = { isActive: true };

    // Filtre par type
    if (req.query.type) {
      filter.type = req.query.type;
    }

    // Filtre géographique
    if (req.query.lat && req.query.lng) {
      const lat = parseFloat(req.query.lat);
      const lng = parseFloat(req.query.lng);
      const radius = parseFloat(req.query.radius) || 10; // 10km par défaut

      filter['center'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lng, lat]
          },
          $maxDistance: radius * 1000 // Conversion en mètres
        }
      };
    }

    const zones = await CollectionZone.find(filter)
      .populate('createdBy', 'firstName lastName')
      .populate('assignedCollectors.collector', 'firstName lastName')
      .select('-boundaries.coordinates'); // Exclure les coordonnées détaillées pour les performances

    res.json({ zones });

  } catch (error) {
    console.error('Erreur lors de la récupération des zones:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/collection-zones/:id
// @desc    Obtenir une zone de collecte par ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const zone = await CollectionZone.findById(req.params.id)
      .populate('createdBy', 'firstName lastName')
      .populate('assignedCollectors.collector', 'firstName lastName');

    if (!zone) {
      return res.status(404).json({
        message: 'Zone de collecte non trouvée'
      });
    }

    res.json({ zone });

  } catch (error) {
    console.error('Erreur lors de la récupération de la zone:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/collection-zones
// @desc    Créer une nouvelle zone de collecte
// @access  Private (Admin/Collector)
router.post('/', authenticate, authorize('admin', 'collector'), [
  body('name').trim().isLength({ min: 3, max: 100 }).withMessage('Le nom doit contenir entre 3 et 100 caractères'),
  body('description').optional().trim().isLength({ max: 500 }),
  body('type').isIn(['residential', 'commercial', 'industrial', 'mixed']).withMessage('Type de zone invalide'),
  body('center.lat').isFloat({ min: -90, max: 90 }).withMessage('Latitude invalide'),
  body('center.lng').isFloat({ min: -180, max: 180 }).withMessage('Longitude invalide'),
  body('collectionSchedule.frequency').isIn(['daily', 'weekly', 'biweekly', 'monthly']).withMessage('Fréquence invalide'),
  body('collectionSchedule.days').isArray().withMessage('Les jours doivent être un tableau'),
  body('collectionSchedule.time.start').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure de début invalide'),
  body('collectionSchedule.time.end').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure de fin invalide')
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

    const {
      name,
      description,
      type,
      boundaries,
      center,
      collectionPoints,
      collectionSchedule
    } = req.body;

    // Créer la zone de collecte
    const zone = new CollectionZone({
      name,
      description,
      type,
      boundaries,
      center,
      collectionPoints: collectionPoints || [],
      collectionSchedule,
      createdBy: req.user._id
    });

    await zone.save();
    await zone.populate('createdBy', 'firstName lastName');

    res.status(201).json({
      message: 'Zone de collecte créée avec succès',
      zone
    });

  } catch (error) {
    console.error('Erreur lors de la création de la zone:', error);
    res.status(500).json({
      message: 'Erreur serveur lors de la création'
    });
  }
});

// @route   PUT /api/collection-zones/:id
// @desc    Mettre à jour une zone de collecte
// @access  Private (Admin/Collector)
router.put('/:id', authenticate, authorize('admin', 'collector'), [
  body('name').optional().trim().isLength({ min: 3, max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('type').optional().isIn(['residential', 'commercial', 'industrial', 'mixed']),
  body('center.lat').optional().isFloat({ min: -90, max: 90 }),
  body('center.lng').optional().isFloat({ min: -180, max: 180 })
], async (req, res) => {
  try {
    const zone = await CollectionZone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({
        message: 'Zone de collecte non trouvée'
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

    const allowedUpdates = ['name', 'description', 'type', 'boundaries', 'center', 'collectionPoints', 'collectionSchedule', 'isActive'];
    const updates = {};

    // Filtrer les champs autorisés
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedZone = await CollectionZone.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('createdBy', 'firstName lastName');

    res.json({
      message: 'Zone de collecte mise à jour avec succès',
      zone: updatedZone
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la zone:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/collection-zones/:id
// @desc    Supprimer une zone de collecte
// @access  Private (Admin)
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const zone = await CollectionZone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({
        message: 'Zone de collecte non trouvée'
      });
    }

    // Marquer comme inactive au lieu de supprimer
    zone.isActive = false;
    await zone.save();

    res.json({
      message: 'Zone de collecte supprimée avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de la zone:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/collection-zones/:id/assign-collector
// @desc    Assigner un collecteur à une zone
// @access  Private (Admin)
router.post('/:id/assign-collector', authenticate, authorize('admin'), [
  body('collectorId').isMongoId().withMessage('ID de collecteur invalide')
], async (req, res) => {
  try {
    const { collectorId } = req.body;

    const zone = await CollectionZone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({
        message: 'Zone de collecte non trouvée'
      });
    }

    // Vérifier si le collecteur est déjà assigné
    const existingAssignment = zone.assignedCollectors.find(
      assignment => assignment.collector.toString() === collectorId && assignment.isActive
    );

    if (existingAssignment) {
      return res.status(400).json({
        message: 'Ce collecteur est déjà assigné à cette zone'
      });
    }

    // Ajouter l'assignation
    zone.assignedCollectors.push({
      collector: collectorId,
      assignedAt: new Date(),
      isActive: true
    });

    await zone.save();
    await zone.populate('assignedCollectors.collector', 'firstName lastName');

    res.json({
      message: 'Collecteur assigné avec succès',
      zone
    });

  } catch (error) {
    console.error('Erreur lors de l\'assignation du collecteur:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/collection-zones/:id/unassign-collector/:collectorId
// @desc    Retirer un collecteur d'une zone
// @access  Private (Admin)
router.delete('/:id/unassign-collector/:collectorId', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { collectorId } = req.params;

    const zone = await CollectionZone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({
        message: 'Zone de collecte non trouvée'
      });
    }

    // Marquer l'assignation comme inactive
    const assignment = zone.assignedCollectors.find(
      assignment => assignment.collector.toString() === collectorId && assignment.isActive
    );

    if (!assignment) {
      return res.status(404).json({
        message: 'Assignation non trouvée'
      });
    }

    assignment.isActive = false;
    await zone.save();

    res.json({
      message: 'Collecteur retiré avec succès'
    });

  } catch (error) {
    console.error('Erreur lors du retrait du collecteur:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/collection-zones/nearby/:lat/:lng
// @desc    Trouver les zones proches d'un point
// @access  Public
router.get('/nearby/:lat/:lng', [
  query('radius').optional().isFloat({ min: 0.1, max: 50 })
], async (req, res) => {
  try {
    const lat = parseFloat(req.params.lat);
    const lng = parseFloat(req.params.lng);
    const radius = parseFloat(req.query.radius) || 5; // 5km par défaut

    const zones = await CollectionZone.findZonesContaining(lat, lng)
      .populate('createdBy', 'firstName lastName')
      .select('-boundaries.coordinates');

    res.json({ zones });

  } catch (error) {
    console.error('Erreur lors de la recherche des zones proches:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;














