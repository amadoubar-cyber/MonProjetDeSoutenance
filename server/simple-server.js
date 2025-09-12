const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Route de test
app.get('/api/test', (req, res) => {
  res.json({ 
    message: '🚀 Serveur de test fonctionnel !',
    timestamp: new Date().toISOString(),
    status: 'OK'
  });
});

// Route pour les signalements (mock)
app.get('/api/reports', (req, res) => {
  const mockReports = [
    {
      _id: '1',
      category: 'depotoir_sauvage',
      description: 'Déchets abandonnés dans la rue',
      location: { lat: 9.6412, lng: -13.5784 },
      status: 'En attente',
      createdAt: new Date(),
      user: { firstName: 'Test', lastName: 'User' }
    },
    {
      _id: '2',
      category: 'conteneur_plein',
      description: 'Conteneur de tri sélectif plein',
      location: { lat: 9.6415, lng: -13.5787 },
      status: 'En cours',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      user: { firstName: 'Nouveau', lastName: 'Utilisateur' }
    }
  ];
  
  res.json({
    reports: mockReports,
    total: mockReports.length
  });
});

// Route pour les articles (mock)
app.get('/api/articles', (req, res) => {
  const mockArticles = [
    {
      _id: '1',
      title: 'Comment bien trier ses déchets',
      excerpt: 'Guide complet pour le tri sélectif',
      content: 'Contenu de l\'article...',
      author: { firstName: 'Marie', lastName: 'Dubois' },
      category: 'Tri sélectif',
      publishedAt: new Date(),
      views: 1250,
      likes: 89
    }
  ];
  
  res.json({
    articles: mockArticles,
    total: mockArticles.length
  });
});

// Route pour les zones de collecte (mock)
app.get('/api/collection-zones', (req, res) => {
  const mockZones = [
    {
      _id: '1',
      name: 'Zone Centre-ville',
      location: { lat: 9.6412, lng: -13.5784 },
      type: 'Tri sélectif',
      schedule: 'Lundi et Jeudi 8h-12h'
    }
  ];
  
  res.json({
    zones: mockZones,
    total: mockZones.length
  });
});

// Route pour le planning (mock)
app.get('/api/collection-schedule', (req, res) => {
  const mockSchedules = [
    {
      _id: '1',
      zone: { _id: '1', name: 'Zone Centre-ville' },
      date: new Date(),
      timeSlot: { start: '08:00', end: '12:00' },
      wasteType: 'general',
      status: 'scheduled',
      assignedTruck: { 
        truckId: 'TR001', 
        driver: { firstName: 'Moussa', lastName: 'Diallo' }, 
        capacity: 5000, 
        licensePlate: 'AB-123-CD' 
      }
    }
  ];
  
  res.json({
    schedules: mockSchedules,
    total: mockSchedules.length
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur de test démarré sur le port ${PORT}`);
  console.log(`📱 Test API: http://localhost:${PORT}/api/test`);
  console.log(`📋 Signalements: http://localhost:${PORT}/api/reports`);
  console.log(`📰 Articles: http://localhost:${PORT}/api/articles`);
});







