const mongoose = require('mongoose');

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
    enum: ['pending', 'in_progress', 'resolved', 'rejected'],
    default: 'pending'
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
  collectedAt: {
    type: Date,
    default: null
  },
  collectedBy: {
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
  },
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Le commentaire ne peut pas dépasser 500 caractères']
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isEdited: {
      type: Boolean,
      default: false
    },
    editedAt: Date
  }],
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['like', 'dislike', 'confirm', 'duplicate'],
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  duplicateReports: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report'
  }],
  isDuplicate: {
    type: Boolean,
    default: false
  },
  originalReport: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report'
  }
}, {
  timestamps: true
});

// Index pour les recherches géographiques
reportSchema.index({ 'location.coordinates': '2dsphere' });
reportSchema.index({ status: 1 });
reportSchema.index({ category: 1 });
reportSchema.index({ createdAt: -1 });
reportSchema.index({ priority: 1 });

// Méthode virtuelle pour obtenir l'URL de la première image
reportSchema.virtual('imageUrl').get(function() {
  if (this.images && this.images.length > 0) {
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? 'https://gestion-dechets-api.onrender.com'
      : 'http://localhost:5000';
    return `${baseUrl}/uploads/reports/${this.images[0].filename}`;
  }
  return null;
});

// S'assurer que les champs virtuels sont inclus dans la sérialisation JSON
reportSchema.set('toJSON', { virtuals: true });
reportSchema.set('toObject', { virtuals: true });

// Méthode pour calculer la distance depuis un point
reportSchema.methods.getDistanceFrom = function(lat, lng) {
  const R = 6371; // Rayon de la Terre en km
  const dLat = (lat - this.location.coordinates.lat) * Math.PI / 180;
  const dLng = (lng - this.location.coordinates.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(this.location.coordinates.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Méthode statique pour trouver les signalements proches
reportSchema.statics.findNearby = function(lat, lng, maxDistance = 5) {
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [lng, lat]
        },
        $maxDistance: maxDistance * 1000 // Conversion en mètres
      }
    }
  });
};

module.exports = mongoose.model('Report', reportSchema);





