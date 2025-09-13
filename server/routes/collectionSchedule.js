const express = require('express');
const { body, query, validationResult } = require('express-validator');
const router = express.Router();
const CollectionSchedule = require('../models/CollectionSchedule');
const CollectionZone = require('../models/CollectionZone');
const { authenticate } = require('../middleware/auth');

// @route   GET /api/collection-schedule
// @desc    Récupérer tous les plannings de collecte avec pagination et filtres
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Log des paramètres reçus (optionnel)
    console.log('=== PARAMÈTRES REÇUS ===');
    console.log('Query params:', req.query);
    console.log('========================');

    // Validation manuelle des paramètres de pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Validation manuelle des paramètres de filtre
    const filter = {};
    
    if (req.query.zone) {
      filter.zone = req.query.zone;
    }
    
    if (req.query.status) {
      filter.status = req.query.status;
    }
    
    if (req.query.wasteType) {
      filter.wasteType = req.query.wasteType;
    }
    
    if (req.query.startDate) {
      filter.date = { $gte: new Date(req.query.startDate) };
    }
    
    if (req.query.endDate) {
      if (filter.date) {
        filter.date.$lte = new Date(req.query.endDate);
      } else {
        filter.date = { $lte: new Date(req.query.endDate) };
      }
    }

    console.log('=== FILTRE APPLIQUÉ ===');
    console.log('Filter:', JSON.stringify(filter, null, 2));
    console.log('======================');

    // Récupérer les plannings avec pagination
    const schedules = await CollectionSchedule.find(filter)
      .populate('zone', 'name type center')
      .populate('assignedTruck.driver', 'firstName lastName')
      .populate('createdBy', 'firstName lastName')
      .sort({ date: 1, timeSlot: 1 })
      .skip(skip)
      .limit(limit);

    const total = await CollectionSchedule.countDocuments(filter);

    // Log des données retournées (optionnel)
    // console.log('=== DONNÉES PLANNING RETOURNÉES ===');
    // console.log('Nombre de plannings:', schedules.length);
    // console.log('Premier planning:', schedules[0]);
    // console.log('=================================');

    res.json({
      schedules,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des plannings:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/collection-schedule/today
// @desc    Récupérer les collectes d'aujourd'hui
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
// @desc    Récupérer les plannings pour une zone spécifique
// @access  Public
router.get('/zone/:zoneId', [
  query('startDate').isISO8601().withMessage('Date de début requise'),
  query('endDate').isISO8601().withMessage('Date de fin requise')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Paramètres invalides',
        errors: errors.array()
      });
    }

    const { zoneId } = req.params;
    const { startDate, endDate } = req.query;

    const schedules = await CollectionSchedule.find({
      zone: zoneId,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    })
    .populate('zone', 'name type')
    .populate('assignedTruck.driver', 'firstName lastName')
    .sort({ date: 1, timeSlot: 1 });

    res.json({ schedules });
  } catch (error) {
    console.error('Erreur lors de la récupération des plannings par zone:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/collection-schedule
// @desc    Créer un nouveau planning de collecte
// @access  Private (Admin/Collector)
router.post('/', authenticate, (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'collector') {
    return res.status(403).json({ message: 'Accès refusé. Admin ou Collector requis.' });
  }
  next();
}, [
  body('zone').notEmpty().withMessage('Zone de collecte requise'),
  body('date').isISO8601().withMessage('Date requise'),
  body('timeSlot.start').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure de début invalide'),
  body('timeSlot.end').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure de fin invalide'),
  body('wasteType').isIn(['general', 'recyclable', 'organic', 'hazardous']).withMessage('Type de déchet invalide')
], async (req, res) => {
  try {
    console.log('=== DONNÉES POST REÇUES ===');
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('==========================');

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('=== ERREURS DE VALIDATION ===');
      console.log('Errors:', JSON.stringify(errors.array(), null, 2));
      console.log('=============================');
      return res.status(400).json({ message: 'Données invalides', errors: errors.array() });
    }

    const { zone, date, timeSlot, wasteType, assignedTruck, notes, isRecurring, recurringPattern } = req.body;

    // Rechercher ou créer la zone
    let zoneExists = await CollectionZone.findOne({ name: zone });
    if (!zoneExists) {
      // Créer une nouvelle zone avec des valeurs par défaut
      zoneExists = new CollectionZone({
        name: zone,
        description: `Zone de collecte créée automatiquement`,
        type: 'mixed',
        boundaries: { 
          type: 'Polygon', 
          coordinates: [[
            [-12.3, 11.3], 
            [-12.28, 11.3], 
            [-12.28, 11.32], 
            [-12.3, 11.32], 
            [-12.3, 11.3]
          ]]
        },
        center: { lat: 11.31, lng: -12.29 },
        population: 1000,
        wasteCapacity: 500,
        collectionDays: ['monday', 'wednesday', 'friday'],
        collectionSchedule: { 
          frequency: 'weekly', 
          days: ['monday', 'wednesday', 'friday'], 
          timeSlots: [{ 
            start: '08:00', 
            end: '12:00', 
            type: 'morning' 
          }] 
        },
        isActive: true,
        createdBy: req.user._id
      });
      await zoneExists.save();
      console.log(`✅ Nouvelle zone créée: ${zone}`);
    }

    const schedule = new CollectionSchedule({
      zone: zoneExists._id, // Utiliser l'ID de la zone trouvée/créée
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
    
    // Populate les données avant de retourner
    await schedule.populate('zone', 'name type center');
    await schedule.populate('createdBy', 'firstName lastName');

    console.log('✅ Planning créé avec succès');
    res.status(201).json({
      message: 'Planning créé avec succès',
      schedule
    });

  } catch (error) {
    console.error('Erreur lors de la création du planning:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/collection-schedule/:id
// @desc    Mettre à jour un planning de collecte
// @access  Private (Admin/Collector)
router.put('/:id', authenticate, [
  body('date').optional().isISO8601(),
  body('timeSlot.start').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('timeSlot.end').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('wasteType').optional().isIn(['general', 'recyclable', 'organic', 'hazardous']),
  body('status').optional().isIn(['scheduled', 'in_progress', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updates = req.body;

    // Vérifier que l'utilisateur a le droit de modifier ce planning
    const schedule = await CollectionSchedule.findById(id);
    if (!schedule) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }

    // Seuls les admins et les collecteurs assignés peuvent modifier
    if (req.user.role !== 'admin' && 
        (!schedule.assignedTruck || schedule.assignedTruck.driver?.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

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
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('zone', 'name type center')
     .populate('assignedTruck.driver', 'firstName lastName')
     .populate('createdBy', 'firstName lastName');

    res.json({
      message: 'Planning mis à jour avec succès',
      schedule: updatedSchedule
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du planning:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/collection-schedule/:id
// @desc    Supprimer un planning de collecte
// @access  Private (Admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const schedule = await CollectionSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }

    await CollectionSchedule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Planning supprimé avec succès' });

  } catch (error) {
    console.error('Erreur lors de la suppression du planning:', error);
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
      return res.status(404).json({ message: 'Planning non trouvé' });
    }

    // Vérifier que le collecteur est assigné à cette collecte
    if (req.user.role !== 'admin' && 
        (!schedule.assignedTruck || schedule.assignedTruck.driver?.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Vous n\'êtes pas assigné à cette collecte' });
    }

    if (schedule.status !== 'scheduled') {
      return res.status(400).json({ message: 'Cette collecte ne peut pas être démarrée' });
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
  body('collectionData.notes').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const schedule = await CollectionSchedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Planning non trouvé' });
    }

    // Vérifier que le collecteur est assigné à cette collecte
    if (req.user.role !== 'admin' && 
        (!schedule.assignedTruck || schedule.assignedTruck.driver?.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Vous n\'êtes pas assigné à cette collecte' });
    }

    if (schedule.status !== 'in_progress') {
      return res.status(400).json({ message: 'Cette collecte n\'est pas en cours' });
    }

    schedule.status = 'completed';
    schedule.actualEndTime = new Date();
    schedule.collectionData = req.body.collectionData || {};
    schedule.collectedBy = req.user._id;
    await schedule.save();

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
// @desc    Récupérer les statistiques de collecte
// @access  Private (Admin)
router.get('/statistics', authenticate, [
  query('startDate').isISO8601().withMessage('Date de début requise'),
  query('endDate').isISO8601().withMessage('Date de fin requise')
], async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Paramètres invalides',
        errors: errors.array()
      });
    }

    const { startDate, endDate } = req.query;

    // Statistiques générales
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
          totalContainers: { $sum: '$collectionData.containers' },
          averageWeight: { $avg: '$collectionData.weight' }
        }
      }
    ]);

    // Statistiques par type de déchet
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