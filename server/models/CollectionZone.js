const mongoose = require('mongoose');

const collectionZoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom de la zone est requis'],
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
  },
  type: {
    type: String,
    required: [true, 'Le type de zone est requis'],
    enum: ['residential', 'commercial', 'industrial', 'mixed']
  },
  boundaries: {
    type: {
      type: String,
      enum: ['Polygon', 'MultiPolygon'],
      required: true
    },
    coordinates: {
      type: [[[Number]]], // Pour Polygon
      required: true
    }
  },
  center: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  collectionPoints: [{
    name: String,
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    type: {
      type: String,
      enum: ['container', 'dumpster', 'recycling_center', 'collection_point']
    },
    capacity: Number,
    isActive: { type: Boolean, default: true }
  }],
  assignedCollectors: [{
    collector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }
  }],
  collectionSchedule: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'biweekly', 'monthly'],
      required: true
    },
    days: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    time: {
      start: String, // Format HH:MM
      end: String    // Format HH:MM
    },
    wasteTypes: [{
      type: String,
      enum: ['general', 'recyclable', 'organic', 'hazardous', 'bulky']
    }]
  },
  statistics: {
    totalCollections: { type: Number, default: 0 },
    lastCollection: Date,
    averageWeight: Number,
    complaints: { type: Number, default: 0 }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index géographique pour les recherches spatiales
collectionZoneSchema.index({ 'boundaries': '2dsphere' });
collectionZoneSchema.index({ 'center': '2dsphere' });
collectionZoneSchema.index({ type: 1 });
collectionZoneSchema.index({ isActive: 1 });

// Méthode pour vérifier si un point est dans la zone
collectionZoneSchema.methods.containsPoint = function(lat, lng) {
  // Implémentation simplifiée - dans un vrai projet, utiliser une librairie comme Turf.js
  // pour les calculs géographiques complexes
  return true; // Placeholder
};

// Méthode statique pour trouver les zones contenant un point
collectionZoneSchema.statics.findZonesContaining = function(lat, lng) {
  return this.find({
    'boundaries': {
      $geoIntersects: {
        $geometry: {
          type: 'Point',
          coordinates: [lng, lat]
        }
      }
    },
    isActive: true
  });
};

module.exports = mongoose.model('CollectionZone', collectionZoneSchema);
















