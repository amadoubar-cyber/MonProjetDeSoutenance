const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Route de test simple
app.get('/api/test', (req, res) => {
  res.json({ message: 'Serveur fonctionne !', timestamp: new Date() });
});

// Route pour les plannings
app.get('/api/collection-schedule', (req, res) => {
  res.json({
    schedules: [
      {
        _id: '1',
        zone: { _id: '1', name: 'Zone Centre-ville' },
        date: new Date(),
        timeSlot: { start: '08:00', end: '12:00' },
        wasteType: 'general',
        status: 'scheduled',
        assignedTruck: { truckId: 'TR001', driver: { firstName: 'Moussa', lastName: 'Diallo' } }
      }
    ]
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Serveur de test démarré sur le port ${PORT}`);
  console.log(`📡 API disponible sur http://localhost:${PORT}`);
});
