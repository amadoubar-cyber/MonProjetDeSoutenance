const mongoose = require('mongoose');

const collectionScheduleSchema = new mongoose.Schema({
  zone: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CollectionZone',
    required: [true, 'La zone de collecte est requise']
  },
  date: {
    type: Date,
    required: [true, 'La date de collecte est requise']
  },
  timeSlot: {
    start: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format d\'heure invalide (HH:MM)']
    },
    end: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format d\'heure invalide (HH:MM)']
    }
  },
  wasteType: {
    type: String,
    required: [true, 'Le type de déchet est requis'],
    enum: ['general', 'recyclable', 'organic', 'hazardous', 'bulky']
  },
  assignedTruck: {
    truckId: String,
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    capacity: Number,
    licensePlate: String
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'delayed'],
    default: 'scheduled'
  },
  actualStartTime: Date,
  actualEndTime: Date,
  notes: String,
  weatherConditions: {
    temperature: Number,
    conditions: {
      type: String,
      enum: ['sunny', 'cloudy', 'rainy', 'snowy', 'stormy']
    }
  },
  collectionData: {
    weight: Number, // en kg
    volume: Number, // en m³
    containersCollected: Number,
    issues: [{
      type: String,
      enum: ['access_denied', 'container_full', 'container_damaged', 'weather_delay', 'other'],
      description: String
    }]
  },
  citizenNotifications: [{
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notificationType: {
      type: String,
      enum: ['email', 'sms', 'push']
    },
    sentAt: Date,
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed']
    }
  }],
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    frequency: {
      type: String,
      enum: ['weekly', 'biweekly', 'monthly']
    },
    dayOfWeek: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    },
    endDate: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index pour les requêtes fréquentes
collectionScheduleSchema.index({ date: 1 });
collectionScheduleSchema.index({ zone: 1, date: 1 });
collectionScheduleSchema.index({ status: 1 });
collectionScheduleSchema.index({ wasteType: 1 });
collectionScheduleSchema.index({ 'assignedTruck.driver': 1 });

// Méthode pour vérifier si la collecte est en retard
collectionScheduleSchema.methods.isOverdue = function() {
  const now = new Date();
  const scheduledEnd = new Date(this.date);
  const [hours, minutes] = this.timeSlot.end.split(':');
  scheduledEnd.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
  return now > scheduledEnd && this.status === 'scheduled';
};

// Méthode pour calculer la durée de la collecte
collectionScheduleSchema.methods.getDuration = function() {
  if (this.actualStartTime && this.actualEndTime) {
    return (this.actualEndTime - this.actualStartTime) / (1000 * 60); // en minutes
  }
  return null;
};

// Méthode statique pour obtenir le planning d'une zone pour une période
collectionScheduleSchema.statics.getZoneSchedule = function(zoneId, startDate, endDate) {
  return this.find({
    zone: zoneId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).populate('zone', 'name type').populate('assignedTruck.driver', 'firstName lastName');
};

// Méthode statique pour obtenir les collectes du jour
collectionScheduleSchema.statics.getTodayCollections = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  return this.find({
    date: {
      $gte: today,
      $lt: tomorrow
    }
  }).populate('zone', 'name type').populate('assignedTruck.driver', 'firstName lastName');
};

module.exports = mongoose.model('CollectionSchedule', collectionScheduleSchema);













