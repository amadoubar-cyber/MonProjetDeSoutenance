// Script simple pour créer un admin
const crypto = require('crypto');

// Générer un mot de passe hashé simple
const password = 'admin123';
const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');

console.log('🔑 Utilisez ces informations pour créer un admin dans MongoDB :');
console.log('');
console.log('📧 Email: admin@labe.gn');
console.log('🔑 Mot de passe: admin123');
console.log('👤 Rôle: admin');
console.log('');
console.log('📋 Document à insérer dans MongoDB :');
console.log(JSON.stringify({
  firstName: 'Admin',
  lastName: 'Labe', 
  email: 'admin@labe.gn',
  password: hash,
  role: 'admin',
  isActive: true
}, null, 2));
