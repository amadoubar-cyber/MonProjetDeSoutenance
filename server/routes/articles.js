const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult, query } = require('express-validator');
const Article = require('../models/Article');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Configuration de multer pour l'upload d'images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/articles/');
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

// @route   GET /api/articles
// @desc    Obtenir tous les articles publiés
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limite invalide'),
  query('category').optional().isIn(['tri_selectif', 'recyclage', 'compostage', 'reduction_dechets', 'environnement', 'reglementation', 'conseils_pratiques', 'actualites']),
  query('search').optional().isString(),
  query('tags').optional().isString(),
  query('featured').optional().isBoolean()
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Construire le filtre
    const filter = { status: 'published' };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.featured) {
      filter.isFeatured = req.query.featured === 'true';
    }

    if (req.query.tags) {
      const tags = req.query.tags.split(',').map(tag => tag.trim().toLowerCase());
      filter.tags = { $in: tags };
    }

    // Recherche textuelle
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    let query = Article.find(filter)
      .populate('author', 'firstName lastName')
      .sort({ isPinned: -1, publishedAt: -1 })
      .skip(skip)
      .limit(limit);

    // Si recherche textuelle, trier par score de pertinence
    if (req.query.search) {
      query = query.sort({ score: { $meta: 'textScore' }, publishedAt: -1 });
    }

    const articles = await query;
    const total = await Article.countDocuments(filter);

    console.log('📚 Articles trouvés:', articles.length);
    console.log('📚 Premier article:', articles[0] ? {
      title: articles[0].title,
      content: articles[0].content?.substring(0, 100) + '...',
      status: articles[0].status
    } : 'Aucun article');

    res.json({
      articles,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des articles:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/articles/admin
// @desc    Obtenir tous les articles pour l'admin (tous statuts)
// @access  Private (Admin only)
router.get('/admin', authenticate, authorize('admin'), [
  query('page').optional().isInt({ min: 1 }).withMessage('Page invalide'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limite invalide'),
  query('status').optional().isIn(['draft', 'published', 'archived']),
  query('category').optional().isIn(['tri_selectif', 'recyclage', 'compostage', 'reduction_dechets', 'environnement', 'reglementation', 'conseils_pratiques', 'actualites']),
  query('search').optional().isString()
], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Construire le filtre (pas de restriction sur le statut pour l'admin)
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    // Recherche textuelle
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    let query = Article.find(filter)
      .populate('author', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Si recherche textuelle, trier par score de pertinence
    if (req.query.search) {
      query = query.sort({ score: { $meta: 'textScore' }, createdAt: -1 });
    }

    const articles = await query;
    const total = await Article.countDocuments(filter);

    res.json({
      articles,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des articles admin:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET /api/articles/featured
// @desc    Obtenir les articles mis en avant
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const articles = await Article.find({
      status: 'published',
      isFeatured: true
    })
    .populate('author', 'firstName lastName')
    .sort({ publishedAt: -1 })
    .limit(5);

    res.json({ articles });

  } catch (error) {
    console.error('Erreur lors de la récupération des articles mis en avant:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/articles/popular
// @desc    Obtenir les articles populaires
// @access  Public
router.get('/popular', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const articles = await Article.getPopular(limit);

    res.json({ articles });

  } catch (error) {
    console.error('Erreur lors de la récupération des articles populaires:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/articles/recent
// @desc    Obtenir les articles récents
// @access  Public
router.get('/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const articles = await Article.getRecent(limit);

    res.json({ articles });

  } catch (error) {
    console.error('Erreur lors de la récupération des articles récents:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/articles/categories
// @desc    Obtenir les catégories disponibles
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Article.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ categories });

  } catch (error) {
    console.error('Erreur lors de la récupération des catégories:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   GET /api/articles/:slug
// @desc    Obtenir un article par son slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const article = await Article.findOne({ 
      slug: req.params.slug,
      status: 'published'
    })
    .populate('author', 'firstName lastName')
    .populate('comments.user', 'firstName lastName')
    .populate('relatedArticles', 'title slug excerpt featuredImage');

    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
      });
    }

    // Incrémenter les vues
    await article.incrementViews();

    res.json({ article });

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'article:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/articles
// @desc    Créer un nouvel article
// @access  Private (Admin)
router.post('/', authenticate, authorize('admin'), upload.fields([
  { name: 'featuredImage', maxCount: 1 },
  { name: 'images', maxCount: 10 }
]), [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Le titre doit contenir entre 3 et 200 caractères'),
  body('content').trim().isLength({ min: 10 }).withMessage('Le contenu doit contenir au moins 10 caractères'),
  body('category').isIn(['tri_selectif', 'recyclage', 'compostage', 'reduction_dechets', 'environnement', 'reglementation', 'conseils_pratiques', 'actualites']).withMessage('Catégorie invalide'),
  body('tags').optional().isString(),
  body('status').optional().isIn(['draft', 'published', 'archived']),
  body('isFeatured').optional().isBoolean(),
  body('isPinned').optional().isBoolean()
], async (req, res) => {
  try {
    console.log('🚀 Début de la création d\'article');
    console.log('📝 Données reçues:', req.body);
    console.log('📷 Fichiers reçus:', req.files);
    
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Erreurs de validation:', errors.array());
      return res.status(400).json({
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const {
      title,
      content,
      category,
      tags,
      status = 'published',
      isFeatured = false,
      isPinned = false,
      seo
    } = req.body;

    // Convertir les valeurs booléennes
    const isFeaturedBool = isFeatured === 'true' || isFeatured === true;
    const isPinnedBool = isPinned === 'true' || isPinned === true;
    
    console.log('🔄 Valeurs converties:');
    console.log('  - isFeatured:', isFeatured, '->', isFeaturedBool);
    console.log('  - isPinned:', isPinned, '->', isPinnedBool);

    // Préparer les données des images
    const featuredImage = req.files?.featuredImage?.[0] ? {
      filename: req.files.featuredImage[0].filename,
      originalName: req.files.featuredImage[0].originalname,
      path: req.files.featuredImage[0].path,
      alt: req.body.featuredImageAlt || ''
    } : null;

    const images = req.files?.images ? req.files.images.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      alt: '',
      caption: ''
    })) : [];

    // Générer le slug à partir du titre
    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Supprimer les caractères spéciaux
      .replace(/\s+/g, '-') // Remplacer les espaces par des tirets
      .replace(/-+/g, '-') // Remplacer les tirets multiples par un seul
      .trim('-'); // Supprimer les tirets en début/fin
    
    // Vérifier l'unicité du slug
    let slug = baseSlug;
    let counter = 1;
    while (await Article.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    console.log('🔗 Slug généré:', slug);
    console.log('🔗 Type du slug:', typeof slug);
    console.log('🔗 Slug est vide?', !slug);

    // Créer l'article
    const article = new Article({
      title,
      slug,
      content,
      category,
      tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : [],
      featuredImage,
      images,
      status,
      isFeatured: isFeaturedBool,
      isPinned: isPinnedBool,
      seo: seo || {},
      author: req.user._id,
      publishedAt: status === 'published' ? new Date() : null
    });

    console.log('💾 Sauvegarde de l\'article...');
    await article.save();
    console.log('✅ Article sauvegardé avec succès');
    
    await article.populate('author', 'firstName lastName');
    console.log('👤 Auteur peuplé:', article.author);

    console.log('🎉 Article créé avec succès:', article._id);
    res.status(201).json({
      message: 'Article créé avec succès',
      article
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'article:', error);
    res.status(500).json({
      message: 'Erreur serveur lors de la création'
    });
  }
});

// @route   PUT /api/articles/:id
// @desc    Mettre à jour un article
// @access  Private (Admin)
router.put('/:id', authenticate, authorize('admin'), upload.fields([
  { name: 'featuredImage', maxCount: 1 },
  { name: 'images', maxCount: 10 }
]), [
  body('title').optional().trim().isLength({ min: 10, max: 200 }),
  body('excerpt').optional().trim().isLength({ min: 50, max: 500 }),
  body('content').optional().trim().isLength({ min: 100 }),
  body('category').optional().isIn(['tri_selectif', 'recyclage', 'compostage', 'reduction_dechets', 'environnement', 'reglementation', 'conseils_pratiques', 'actualites']),
  body('status').optional().isIn(['draft', 'published', 'archived']),
  body('isFeatured').optional().isBoolean(),
  body('isPinned').optional().isBoolean()
], async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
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

    const {
      title,
      excerpt,
      content,
      category,
      tags,
      status,
      isFeatured,
      isPinned,
      seo
    } = req.body;

    // Mettre à jour les champs
    if (title) article.title = title;
    if (excerpt) article.excerpt = excerpt;
    if (content) article.content = content;
    if (category) article.category = category;
    if (tags) article.tags = tags.split(',').map(tag => tag.trim().toLowerCase());
    if (status !== undefined) {
      article.status = status;
      if (status === 'published' && !article.publishedAt) {
        article.publishedAt = new Date();
      }
    }
    if (isFeatured !== undefined) article.isFeatured = isFeatured;
    if (isPinned !== undefined) article.isPinned = isPinned;
    if (seo) article.seo = { ...article.seo, ...seo };

    // Mettre à jour les images
    if (req.files?.featuredImage?.[0]) {
      article.featuredImage = {
        filename: req.files.featuredImage[0].filename,
        originalName: req.files.featuredImage[0].originalname,
        path: req.files.featuredImage[0].path,
        alt: req.body.featuredImageAlt || article.featuredImage?.alt || ''
      };
    }

    if (req.files?.images) {
      const newImages = req.files.images.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        alt: '',
        caption: ''
      }));
      article.images.push(...newImages);
    }

    await article.save();
    await article.populate('author', 'firstName lastName');

    res.json({
      message: 'Article mis à jour avec succès',
      article
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'article:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   DELETE /api/articles/:id
// @desc    Supprimer un article
// @access  Private (Admin)
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
      });
    }

    await Article.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Article supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de l\'article:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/articles/:id/comments
// @desc    Ajouter un commentaire à un article
// @access  Private
router.post('/:id/comments', authenticate, [
  body('content').trim().isLength({ min: 10, max: 1000 }).withMessage('Le commentaire doit contenir entre 10 et 1000 caractères')
], async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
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

    const { content } = req.body;

    await article.addComment(req.user._id, content);
    await article.populate('comments.user', 'firstName lastName');

    res.json({
      message: 'Commentaire ajouté avec succès',
      article
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout du commentaire:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

// @route   POST /api/articles/:id/like
// @desc    Liker un article
// @access  Private
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
      });
    }

    article.likes += 1;
    await article.save();

    res.json({
      message: 'Article liké avec succès',
      likes: article.likes
    });

  } catch (error) {
    console.error('Erreur lors du like:', error);
    res.status(500).json({
      message: 'Erreur serveur'
    });
  }
});

module.exports = router;













