const express = require('express');
const router = express.Router();
const CollectionSchedule = require('../models/CollectionSchedule');
const Report = require('../models/Report');
const { authenticate } = require('../middleware/auth');

// @route   GET /api/collection-history
// @desc    Récupérer l'historique des collectes
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, dateFrom, dateTo } = req.query;
    
    // Construire le filtre
    const filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (dateFrom || dateTo) {
      filter.collectionDate = {};
      if (dateFrom) {
        filter.collectionDate.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        filter.collectionDate.$lte = new Date(dateTo);
      }
    }

    // Récupérer les signalements collectés
    const reports = await Report.find({
      ...filter,
      status: { $in: ['collected', 'resolved'] }
    })
    .populate('reporter', 'firstName lastName email')
    .sort({ collectionDate: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    // Compter le total
    const total = await Report.countDocuments({
      ...filter,
      status: { $in: ['collected', 'resolved'] }
    });

    res.json({
      reports,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'historique:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET /api/collection-history/stats
// @desc    Récupérer les statistiques de collecte
// @access  Private
router.get('/stats', authenticate, async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    
    const filter = {};
    if (dateFrom || dateTo) {
      filter.collectionDate = {};
      if (dateFrom) {
        filter.collectionDate.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        filter.collectionDate.$lte = new Date(dateTo);
      }
    }

    const stats = await Report.aggregate([
      { $match: { ...filter, status: { $in: ['collected', 'resolved'] } } },
      {
        $group: {
          _id: null,
          totalCollected: { $sum: 1 },
          totalWeight: { $sum: '$weight' || 0 },
          avgCollectionTime: { $avg: '$collectionTime' || 0 }
        }
      }
    ]);

    const monthlyStats = await Report.aggregate([
      { $match: { ...filter, status: { $in: ['collected', 'resolved'] } } },
      {
        $group: {
          _id: {
            year: { $year: '$collectionDate' },
            month: { $month: '$collectionDate' }
          },
          count: { $sum: 1 },
          totalWeight: { $sum: '$weight' || 0 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      stats: stats[0] || { totalCollected: 0, totalWeight: 0, avgCollectionTime: 0 },
      monthlyStats
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST /api/collection-history
// @desc    Marquer un signalement comme collecté
// @access  Private (Admin seulement)
router.post('/', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    const { reportId, collectionDate, weight, notes } = req.body;

    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: 'Signalement non trouvé' });
    }

    report.status = 'collected';
    report.collectionDate = collectionDate || new Date();
    report.weight = weight;
    report.collectionNotes = notes;
    report.collectedBy = req.user.id;

    await report.save();

    res.json({ message: 'Signalement marqué comme collecté', report });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du signalement:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
