const express = require('express');
const { body, validationResult, query } = require('express-validator');
const CollectionSchedule = require('../models/CollectionSchedule');
const CollectionZone = require('../models/CollectionZone');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/collection-schedule
// @desc    Obtenir le planning de collecte
// @access  Public
router.get('/', [
  query('zone').optional().isMongoId().withMessage('ID de zone invalide'),
  query('date').optional().isISO8601().withMessage('Date invalide'),
  query('startDate').optional().isISO8601().withMessage('Date de début invalide'),
  query('endDate').optional().isISO8601().withMessage('Date de fin invalide'),
  query('status').optional().isIn(['scheduled', 'in_progress', 'completed', 'cancelled', 'delayed']),
  query('wasteType').optional().isIn(['general', 'recyclable', 'organic', 'hazardous', 'bulky'])
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Construire le filtre
    const filter = {};

    if (req.query.zone) {
      filter.zone = req.query.zone;
    }

    if (req.query.date) {
      const date = new Date(req.query.date);
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    if (req.query.startDate && req.query.endDate) {
      filter.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.wasteType) {
      filter.wasteType = req.query.wasteType;
    }

    const schedules = await CollectionSchedule.find(filter)
      .populate('zone', 'name type center')
      .populate('assignedTruck.driver', 'firstName lastName')
      .sort({ date: 1, 'timeSlot.start': 1 })
      .skip(skip)
      .limit(limit);

    const total = await CollectionSchedule.countDocuments(filter);

    res.json({
      schedules,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération du planning:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/collection-schedule/today
// @desc    Obtenir les collectes du jour
// @access  Public
router.get('/today', async (req, res) => {
  try {
    const schedules = await CollectionSchedule.getTodayCollections();

    res.json({ schedules });

  } catch (error) {
    console.error('Erreur lors de la récupération des collectes du jour:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/collection-schedule/zone/:zoneId
// @desc    Obtenir le planning d'une zone spécifique
// @access  Public
router.get('/zone/:zoneId', [
  query('startDate').isISO8601().withMessage('Date de début requise'),
  query('endDate').isISO8601().withMessage('Date de fin requise')
], async (req, res) => {
  try {
    const { zoneId } = req.params;
    const { startDate, endDate } = req.query;

    const schedules = await CollectionSchedule.getZoneSchedule(
      zoneId,
      new Date(startDate),
      new Date(endDate)
    );

    res.json({ schedules });

  } catch (error) {
    console.error('Erreur lors de la récupération du planning de zone:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/collection-schedule
// @desc    Créer une nouvelle collecte programmée
// @access  Private (Admin/Collector)
router.post('/', authenticate, (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'collector') {
    return res.status(403).json({ message: 'Accès refusé. Admin ou Collector requis.' });
  }
  next();
}, [
  body('zone').isMongoId().withMessage('ID de zone invalide'),
  body('date').isISO8601().withMessage('Date invalide'),
  body('timeSlot.start').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure de début invalide'),
  body('timeSlot.end').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure de fin invalide'),
  body('wasteType').isIn(['general', 'recyclable', 'organic', 'hazardous', 'bulky']).withMessage('Type de déchet invalide'),
  body('assignedTruck.truckId').optional().isString(),
  body('assignedTruck.driver').optional().isMongoId(),
  body('assignedTruck.capacity').optional().isNumeric(),
  body('assignedTruck.licensePlate').optional().isString()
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
      zone,
      date,
      timeSlot,
      wasteType,
      assignedTruck,
      notes,
      isRecurring,
      recurringPattern
    } = req.body;

    // Vérifier que la zone existe
    const zoneExists = await CollectionZone.findById(zone);
    if (!zoneExists) {
      return res.status(404).json({
        message: 'Zone de collecte non trouvée'
      });
    }

    // Créer la collecte programmée
    const schedule = new CollectionSchedule({
      zone,
      date: new Date(date),
      timeSlot,
      wasteType,
      assignedTruck: assignedTruck || {},
      notes,
      isRecurring: isRecurring || false,
      recurringPattern: recurringPattern || null,
      createdBy: req.user._id
    });

    await schedule.save();
    await schedule.populate('zone', 'name type');
    await schedule.populate('assignedTruck.driver', 'firstName lastName');

    res.status(201).json({
      message: 'Collecte programmée créée avec succès',
      schedule
    });

  } catch (error) {
    console.error('Erreur lors de la création de la collecte:', error);
    res.status(500).json({
      message: 'Erreur serveur lors de la création'
    });
  }
});

// @route   PUT /api/collection-schedule/:id
// @desc    Mettre à jour une collecte programmée
// @access  Private (Admin/Collector)
router.put('/:id', authenticate, [
  body('date').optional().isISO8601(),
  body('timeSlot.start').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('timeSlot.end').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('status').optional().isIn(['scheduled', 'in_progress', 'completed', 'cancelled', 'delayed']),
  body('wasteType').optional().isIn(['general', 'recyclable', 'organic', 'hazardous', 'bulky'])
], async (req, res) => {
  try {
    const schedule = await CollectionSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({
        message: 'Collecte programmée non trouvée'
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

    const allowedUpdates = [
      'date', 'timeSlot', 'wasteType', 'assignedTruck', 'status',
      'actualStartTime', 'actualEndTime', 'notes', 'weatherConditions',
      'collectionData', 'estimatedResolutionDate'
    ];
    const updates = {};

    // Filtrer les champs autorisés
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    // Gérer les dates spéciales
    if (updates.date) {
      updates.date = new Date(updates.date);
    }
    if (updates.actualStartTime) {
      updates.actualStartTime = new Date(updates.actualStartTime);
    }
    if (updates.actualEndTime) {
      updates.actualEndTime = new Date(updates.actualEndTime);
    }

    const updatedSchedule = await CollectionSchedule.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('zone', 'name type')
     .populate('assignedTruck.driver', 'firstName lastName');

    res.json({
      message: 'Collecte programmée mise à jour avec succès',
      schedule: updatedSchedule
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la collecte:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/collection-schedule/:id
// @desc    Supprimer une collecte programmée
// @access  Private (Admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const schedule = await CollectionSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({
        message: 'Collecte programmée non trouvée'
      });
    }

    await CollectionSchedule.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Collecte programmée supprimée avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de la collecte:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/collection-schedule/:id/start
// @desc    Démarrer une collecte
// @access  Private (Collector)
router.post('/:id/start', authenticate, async (req, res) => {
  try {
    const schedule = await CollectionSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({
        message: 'Collecte programmée non trouvée'
      });
    }

    if (schedule.status !== 'scheduled') {
      return res.status(400).json({
        message: 'Cette collecte ne peut pas être démarrée'
      });
    }

    schedule.status = 'in_progress';
    schedule.actualStartTime = new Date();

    await schedule.save();

    res.json({
      message: 'Collecte démarrée avec succès',
      schedule
    });

  } catch (error) {
    console.error('Erreur lors du démarrage de la collecte:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/collection-schedule/:id/complete
// @desc    Terminer une collecte
// @access  Private (Collector)
router.post('/:id/complete', authenticate, [
  body('collectionData.weight').optional().isNumeric(),
  body('collectionData.volume').optional().isNumeric(),
  body('collectionData.containersCollected').optional().isInt({ min: 0 }),
  body('collectionData.issues').optional().isArray()
], async (req, res) => {
  try {
    const schedule = await CollectionSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({
        message: 'Collecte programmée non trouvée'
      });
    }

    if (schedule.status !== 'in_progress') {
      return res.status(400).json({
        message: 'Cette collecte n\'est pas en cours'
      });
    }

    const { collectionData } = req.body;

    schedule.status = 'completed';
    schedule.actualEndTime = new Date();
    schedule.collectionData = collectionData || {};

    await schedule.save();
    await schedule.populate('zone', 'name type');

    res.json({
      message: 'Collecte terminée avec succès',
      schedule
    });

  } catch (error) {
    console.error('Erreur lors de la finalisation de la collecte:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/collection-schedule/statistics
// @desc    Obtenir les statistiques de collecte
// @access  Private (Admin)
router.get('/statistics', authenticate, [
  query('startDate').isISO8601().withMessage('Date de début requise'),
  query('endDate').isISO8601().withMessage('Date de fin requise')
], async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const statistics = await CollectionSchedule.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
          }
        }
      },
      {
        $group: {
          _id: null,
          totalCollections: { $sum: 1 },
          completedCollections: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          totalWeight: { $sum: '$collectionData.weight' },
          totalVolume: { $sum: '$collectionData.volume' },
          totalContainers: { $sum: '$collectionData.containersCollected' },
          averageWeight: { $avg: '$collectionData.weight' }
        }
      }
    ]);

    const wasteTypeStats = await CollectionSchedule.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
          }
        }
      },
      {
        $group: {
          _id: '$wasteType',
          count: { $sum: 1 },
          totalWeight: { $sum: '$collectionData.weight' }
        }
      }
    ]);

    res.json({
      statistics: statistics[0] || {
        totalCollections: 0,
        completedCollections: 0,
        totalWeight: 0,
        totalVolume: 0,
        totalContainers: 0,
        averageWeight: 0
      },
      wasteTypeStats
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;













