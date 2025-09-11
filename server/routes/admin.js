const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const Report = require('../models/Report');
const CollectionSchedule = require('../models/CollectionSchedule');
const Article = require('../models/Article');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Middleware pour vérifier que l'utilisateur est admin
router.use(authenticate);
router.use(authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Obtenir les statistiques du tableau de bord
// @access  Private (Admin)
router.get('/dashboard', async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    // Statistiques générales
    const [
      totalUsers,
      totalReports,
      activeReports, // Signalements non résolus
      totalArticles,
      totalSchedules,
      pendingReports,
      completedSchedules,
      newUsersThisMonth,
      reportsThisWeek
    ] = await Promise.all([
      User.countDocuments(),
      Report.countDocuments(), // Total de tous les signalements
      Report.countDocuments({ status: { $ne: 'resolved' } }), // Signalements actifs (non résolus)
      Article.countDocuments(),
      CollectionSchedule.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      CollectionSchedule.countDocuments({ status: 'completed' }),
      User.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Report.countDocuments({ createdAt: { $gte: startOfWeek } })
    ]);

    // Statistiques des signalements par catégorie (seulement les actifs)
    const reportsByCategory = await Report.aggregate([
      {
        $match: {
          status: { $ne: 'resolved' } // Seulement les signalements non résolus
        }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Statistiques des signalements par statut
    const reportsByStatus = await Report.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Statistiques des collectes par type de déchet
    const collectionsByWasteType = await CollectionSchedule.aggregate([
      {
        $group: {
          _id: '$wasteType',
          count: { $sum: 1 },
          totalWeight: { $sum: '$collectionData.weight' }
        }
      }
    ]);

    // Articles les plus populaires
    const popularArticles = await Article.find({ status: 'published' })
      .sort({ views: -1, likes: -1 })
      .limit(5)
      .select('title views likes publishedAt');

    // Signalements récents
    const recentReports = await Report.find()
      .populate('reporter', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title category status createdAt location');

    // Collectes du jour
    const todayCollections = await CollectionSchedule.getTodayCollections();

    console.log('📊 Statistiques du dashboard:', {
      totalUsers,
      totalReports,
      activeReports,
      totalArticles,
      totalSchedules,
      pendingReports,
      completedSchedules,
      newUsersThisMonth,
      reportsThisWeek
    });

    res.json({
      statistics: {
        totalUsers,
        totalReports,
        activeReports, // Signalements actifs (non résolus)
        totalArticles,
        totalSchedules,
        pendingReports,
        completedSchedules,
        newUsersThisMonth,
        reportsThisWeek
      },
      reportsByCategory,
      reportsByStatus,
      collectionsByWasteType,
      popularArticles,
      recentReports,
      todayCollections
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Obtenir la liste des utilisateurs
// @access  Private (Admin)
router.get('/users', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('role').optional().isIn(['citizen', 'admin', 'collector']),
  query('search').optional().isString()
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Construire le filtre
    const filter = {};

    if (req.query.role) {
      filter.role = req.query.role;
    }

    if (req.query.search) {
      filter.$or = [
        { firstName: { $regex: req.query.search, $options: 'i' } },
        { lastName: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/admin/users/:id/role
// @desc    Modifier le rôle d'un utilisateur
// @access  Private (Admin)
router.put('/users/:id/role', [
  body('role').isIn(['citizen', 'admin', 'collector']).withMessage('Rôle invalide')
], async (req, res) => {
  try {
    const { role } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé'
      });
    }

    user.role = role;
    await user.save();

    res.json({
      message: 'Rôle modifié avec succès',
      user: user.getPublicProfile()
    });

  } catch (error) {
    console.error('Erreur lors de la modification du rôle:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Activer/désactiver un utilisateur
// @access  Private (Admin)
router.put('/users/:id/status', [
  body('isActive').isBoolean().withMessage('Statut invalide')
], async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé'
      });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      message: `Utilisateur ${isActive ? 'activé' : 'désactivé'} avec succès`,
      user: user.getPublicProfile()
    });

  } catch (error) {
    console.error('Erreur lors de la modification du statut:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/admin/reports
// @desc    Obtenir tous les signalements pour l'administration
// @access  Private (Admin)
router.get('/reports', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('status').optional().isIn(['pending', 'in_progress', 'resolved', 'rejected']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  query('category').optional().isString()
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Construire le filtre
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    const reports = await Report.find(filter)
      .populate('reporter', 'firstName lastName email')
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

// @route   PUT /api/admin/reports/:id/status
// @desc    Modifier le statut d'un signalement
// @access  Private (Admin)
router.put('/reports/:id/status', [
  body('status').isIn(['pending', 'in_progress', 'resolved', 'rejected']).withMessage('Statut invalide'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('assignedTo').optional().isMongoId(),
  body('note').optional().isString()
], async (req, res) => {
  try {
    const { status, priority, assignedTo, note } = req.body;

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        message: 'Signalement non trouvé'
      });
    }

    report.status = status;
    if (priority) report.priority = priority;
    if (assignedTo) report.assignedTo = assignedTo;

    // Ajouter une note administrative
    if (note) {
      report.adminNotes.push({
        note,
        addedBy: req.user._id
      });
    }

    // Si résolu, ajouter les détails de résolution
    if (status === 'resolved') {
      report.resolution = {
        description: note || 'Signalement résolu',
        resolvedAt: new Date(),
        resolvedBy: req.user._id
      };
    }

    await report.save();
    await report.populate('reporter', 'firstName lastName');
    await report.populate('assignedTo', 'firstName lastName');

    res.json({
      message: 'Statut modifié avec succès',
      report
    });

  } catch (error) {
    console.error('Erreur lors de la modification du statut:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/admin/statistics/reports
// @desc    Obtenir les statistiques détaillées des signalements
// @access  Private (Admin)
router.get('/statistics/reports', [
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601()
], async (req, res) => {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 jours par défaut
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

    const statistics = await Report.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          pendingReports: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          inProgressReports: {
            $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
          },
          resolvedReports: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          },
          rejectedReports: {
            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
          },
          averageResolutionTime: {
            $avg: {
              $cond: [
                { $eq: ['$status', 'resolved'] },
                { $subtract: ['$resolution.resolvedAt', '$createdAt'] },
                null
              ]
            }
          }
        }
      }
    ]);

    // Statistiques par catégorie
    const categoryStats = await Report.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Statistiques par mois
    const monthlyStats = await Report.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      statistics: statistics[0] || {
        totalReports: 0,
        pendingReports: 0,
        inProgressReports: 0,
        resolvedReports: 0,
        rejectedReports: 0,
        averageResolutionTime: 0
      },
      categoryStats,
      monthlyStats
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/admin/statistics/collections
// @desc    Obtenir les statistiques détaillées des collectes
// @access  Private (Admin)
router.get('/statistics/collections', [
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601()
], async (req, res) => {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

    const statistics = await CollectionSchedule.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          totalCollections: { $sum: 1 },
          completedCollections: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelledCollections: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          },
          totalWeight: { $sum: '$collectionData.weight' },
          totalVolume: { $sum: '$collectionData.volume' },
          totalContainers: { $sum: '$collectionData.containersCollected' },
          averageWeight: { $avg: '$collectionData.weight' },
          averageDuration: {
            $avg: {
              $cond: [
                { $and: ['$actualStartTime', '$actualEndTime'] },
                { $subtract: ['$actualEndTime', '$actualStartTime'] },
                null
              ]
            }
          }
        }
      }
    ]);

    res.json({
      statistics: statistics[0] || {
        totalCollections: 0,
        completedCollections: 0,
        cancelledCollections: 0,
        totalWeight: 0,
        totalVolume: 0,
        totalContainers: 0,
        averageWeight: 0,
        averageDuration: 0
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques de collecte:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;











