const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/test', (req, res) => {
  res.json({ 
    message: '🚀 Test réussi !',
    port: 3001,
    timestamp: new Date().toISOString()
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur de test sur le port ${PORT}`);
  console.log(`📱 Test: http://localhost:${PORT}/api/test`);
});







