const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import des modèles
const User = require('./models/User');
const Report = require('./models/Report');
const CollectionZone = require('./models/CollectionZone');

// Données de test
const testUsers = [
  {
    firstName: 'Admin',
    lastName: 'System',
    email: 'admin@test.com',
    password: 'admin123',
    role: 'admin',
    isActive: true
  },
  {
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean@test.com',
    password: 'user123',
    role: 'citizen',
    isActive: true
  },
  {
    firstName: 'Marie',
    lastName: 'Martin',
    email: 'marie@test.com',
    password: 'user123',
    role: 'citizen',
    isActive: true
  }
];

const testReports = [
  {
    title: 'Déchets abandonnés dans le parc',
    description: 'Il y a des sacs poubelles abandonnés près du banc dans le parc central. Cela fait plusieurs jours qu\'ils sont là.',
    category: 'depotoir_sauvage',
    location: {
      address: 'Parc Central, 75001 Paris',
      coordinates: {
        lat: 48.8566,
        lng: 2.3522
      }
    },
    status: 'pending',
    priority: 'medium',
    tags: ['parc', 'déchets', 'abandonnés']
  },
  {
    title: 'Conteneur de tri plein',
    description: 'Le conteneur de tri sélectif est plein depuis hier et déborde. Les déchets s\'accumulent autour.',
    category: 'conteneur_plein',
    location: {
      address: 'Rue de Rivoli, 75001 Paris',
      coordinates: {
        lat: 48.8575,
        lng: 2.3528
      }
    },
    status: 'in_progress',
    priority: 'high',
    tags: ['tri', 'conteneur', 'plein']
  },
  {
    title: 'Ordures non ramassées',
    description: 'Les poubelles de ma rue n\'ont pas été ramassées ce matin comme prévu. Elles débordent maintenant.',
    category: 'ordures_non_ramassees',
    location: {
      address: 'Avenue des Champs-Élysées, 75008 Paris',
      coordinates: {
        lat: 48.8566,
        lng: 2.3522
      }
    },
    status: 'resolved',
    priority: 'medium',
    tags: ['ramassage', 'retard', 'poubelles']
  }
];

const testZones = [
  {
    name: 'Zone Centre-Ville',
    description: 'Zone de collecte du centre-ville historique',
    type: 'residential',
    boundaries: {
      type: 'Polygon',
      coordinates: [[
        [2.3522, 48.8566],
        [2.3528, 48.8566],
        [2.3528, 48.8575],
        [2.3522, 48.8575],
        [2.3522, 48.8566]
      ]]
    },
    center: {
      lat: 48.8570,
      lng: 2.3525
    },
    collectionSchedule: {
      frequency: 'weekly',
      days: ['monday', 'wednesday', 'friday'],
      time: {
        start: '08:00',
        end: '12:00'
      },
      wasteTypes: ['general', 'recyclable']
    },
    isActive: true
  }
];

async function seedDatabase() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets');
    console.log('✅ Connexion à MongoDB réussie');

    // Nettoyer la base de données
    await User.deleteMany({});
    await Report.deleteMany({});
    await CollectionZone.deleteMany({});
    console.log('🧹 Base de données nettoyée');

    // Créer les utilisateurs
    const users = [];
    for (const userData of testUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      users.push(user);
      console.log(`👤 Utilisateur créé: ${user.email}`);
    }

    // Créer les signalements
    for (let i = 0; i < testReports.length; i++) {
      const reportData = testReports[i];
      const reporter = users.find(u => u.role === 'citizen') || users[1]; // Utiliser un citoyen comme reporter
      
      const report = new Report({
        ...reportData,
        reporter: reporter._id
      });
      await report.save();
      console.log(`📋 Signalement créé: ${report.title}`);
    }

    // Créer les zones de collecte
    for (const zoneData of testZones) {
      const zone = new CollectionZone({
        ...zoneData,
        createdBy: users.find(u => u.role === 'admin')._id
      });
      await zone.save();
      console.log(`🗺️ Zone de collecte créée: ${zone.name}`);
    }

    console.log('🎉 Base de données initialisée avec succès !');
    console.log('\n📝 Comptes de test créés:');
    console.log('Admin: admin@test.com / admin123');
    console.log('Citoyen: jean@test.com / user123');
    console.log('Citoyen: marie@test.com / user123');

  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnexion de MongoDB');
  }
}

// Exécuter le script
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;











