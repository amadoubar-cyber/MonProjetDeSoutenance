const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre de l\'article est requis'],
    trim: true,
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  excerpt: {
    type: String,
    required: false,
    trim: true,
    maxlength: [500, 'L\'extrait ne peut pas dépasser 500 caractères']
  },
  content: {
    type: String,
    required: [true, 'Le contenu est requis'],
    trim: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'auteur est requis']
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: [
      'tri_selectif',
      'recyclage',
      'compostage',
      'reduction_dechets',
      'environnement',
      'reglementation',
      'conseils_pratiques',
      'actualites'
    ]
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  featuredImage: {
    filename: String,
    originalName: String,
    path: String,
    alt: String
  },
  images: [{
    filename: String,
    originalName: String,
    path: String,
    alt: String,
    caption: String
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  publishedAt: Date,
  readingTime: {
    type: Number, // en minutes
    default: 1
  },
  views: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  shares: {
    type: Number,
    default: 0
  },
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: {
      type: String,
      required: true,
      maxlength: [1000, 'Le commentaire ne peut pas dépasser 1000 caractères']
    },
    isApproved: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  relatedArticles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Article'
  }],
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    type: String,
    size: Number
  }]
}, {
  timestamps: true
});

// Index pour les recherches et le SEO
// slug: 1 est déjà indexé par unique: true
articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ category: 1 });
articleSchema.index({ tags: 1 });
articleSchema.index({ isFeatured: 1, publishedAt: -1 });
articleSchema.index({ title: 'text', content: 'text', excerpt: 'text' });


// Middleware pour calculer le temps de lecture
articleSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(/\s+/).length;
    this.readingTime = Math.ceil(wordCount / wordsPerMinute);
  }
  next();
});

// Méthode pour incrémenter les vues
articleSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Méthode pour ajouter un commentaire
articleSchema.methods.addComment = function(userId, content) {
  this.comments.push({
    user: userId,
    content: content
  });
  return this.save();
};

// Méthode statique pour rechercher des articles
articleSchema.statics.search = function(query, options = {}) {
  const searchQuery = {
    status: 'published',
    $text: { $search: query }
  };
  
  if (options.category) {
    searchQuery.category = options.category;
  }
  
  if (options.tags && options.tags.length > 0) {
    searchQuery.tags = { $in: options.tags };
  }
  
  return this.find(searchQuery, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' }, publishedAt: -1 })
    .populate('author', 'firstName lastName')
    .limit(options.limit || 10);
};

// Méthode statique pour obtenir les articles populaires
articleSchema.statics.getPopular = function(limit = 5) {
  return this.find({ status: 'published' })
    .sort({ views: -1, likes: -1 })
    .populate('author', 'firstName lastName')
    .limit(limit);
};

// Méthode statique pour obtenir les articles récents
articleSchema.statics.getRecent = function(limit = 5) {
  return this.find({ status: 'published' })
    .sort({ publishedAt: -1 })
    .populate('author', 'firstName lastName')
    .limit(limit);
};

// Hook pre-save pour générer automatiquement le slug si manquant
articleSchema.pre('save', function(next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Supprimer les caractères spéciaux
      .replace(/\s+/g, '-') // Remplacer les espaces par des tirets
      .replace(/-+/g, '-') // Remplacer les tirets multiples par un seul
      .trim('-'); // Supprimer les tirets en début/fin
  }
  next();
});

module.exports = mongoose.model('Article', articleSchema);



