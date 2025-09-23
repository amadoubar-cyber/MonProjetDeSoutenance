const mongoose = require('mongoose');
require('dotenv').config();

// Import du modèle User
const User = require('./server/models/User');

async function checkAdminStatus() {
  try {
    console.log('🔍 Vérification du statut de l\'admin...\n');

    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gestion-dechets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connexion à MongoDB réussie\n');

    // 1. Chercher tous les utilisateurs admin
    const adminUsers = await User.find({ role: 'admin' }, '-password');
    console.log(`👑 Nombre d'utilisateurs admin: ${adminUsers.length}`);

    if (adminUsers.length === 0) {
      console.log('❌ Aucun utilisateur admin trouvé !');
      console.log('💡 Créez un admin avec: node create-admin-user.js --admin');
      return;
    }

    // 2. Afficher les détails de chaque admin
    adminUsers.forEach((admin, index) => {
      console.log(`\n👤 Admin ${index + 1}:`);
      console.log(`   Nom: ${admin.firstName} ${admin.lastName}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Rôle: ${admin.role}`);
      console.log(`   Actif: ${admin.isActive ? '✅ Oui' : '❌ Non'}`);
      console.log(`   Email vérifié: ${admin.emailVerified ? '✅ Oui' : '❌ Non'}`);
      console.log(`   Créé: ${admin.createdAt}`);
      console.log(`   Modifié: ${admin.updatedAt}`);
    });

    // 3. Vérifier s'il y a des utilisateurs actifs
    const activeUsers = await User.find({ isActive: true }, '-password');
    console.log(`\n📊 Utilisateurs actifs: ${activeUsers.length}`);

    const inactiveUsers = await User.find({ isActive: false }, '-password');
    console.log(`📊 Utilisateurs inactifs: ${inactiveUsers.length}`);

    // 4. Afficher tous les utilisateurs
    const allUsers = await User.find({}, '-password').sort({ createdAt: -1 });
    console.log(`\n👥 Tous les utilisateurs (${allUsers.length}):`);
    allUsers.forEach((user, index) => {
      const status = user.isActive ? '✅' : '❌';
      console.log(`   ${index + 1}. ${status} ${user.firstName} ${user.lastName} (${user.email}) - ${user.role}`);
    });

    // 5. Corriger les admins inactifs
    const inactiveAdmins = adminUsers.filter(admin => !admin.isActive);
    if (inactiveAdmins.length > 0) {
      console.log(`\n⚠️  ${inactiveAdmins.length} admin(s) inactif(s) trouvé(s). Correction...`);
      
      for (const admin of inactiveAdmins) {
        admin.isActive = true;
        admin.emailVerified = true;
        await admin.save();
        console.log(`✅ Admin ${admin.email} activé`);
      }
    }

    // 6. Vérification finale
    const finalAdminUsers = await User.find({ role: 'admin', isActive: true }, '-password');
    console.log(`\n✅ Admins actifs après correction: ${finalAdminUsers.length}`);

    if (finalAdminUsers.length > 0) {
      console.log('🎉 Au moins un admin actif trouvé !');
      console.log('💡 Vous pouvez maintenant tester l\'API avec cet admin.');
    } else {
      console.log('❌ Aucun admin actif trouvé !');
      console.log('💡 Créez un admin avec: node create-admin-user.js --admin');
    }

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Connexion à MongoDB fermée');
  }
}

// Exécuter la vérification
checkAdminStatus().catch(console.error);
