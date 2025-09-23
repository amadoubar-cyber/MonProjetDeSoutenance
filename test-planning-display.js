const fetch = require('node-fetch');

async function testPlanningDisplay() {
  console.log('🧪 Test d\'affichage des plannings...\n');
  
  try {
    // 1. Récupérer tous les plannings
    console.log('📡 Récupération des plannings...');
    const response = await fetch('http://localhost:5000/api/collection-schedule');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📊 Données reçues:', data);
    
    if (data.schedules && Array.isArray(data.schedules)) {
      console.log(`✅ ${data.schedules.length} plannings trouvés`);
      
      // Afficher les plannings récents
      const recentSchedules = data.schedules.slice(0, 5);
      console.log('\n📅 Plannings récents:');
      recentSchedules.forEach((schedule, index) => {
        console.log(`   ${index + 1}. Zone: ${schedule.zone?.name || schedule.zone || 'N/A'}`);
        console.log(`      Date: ${schedule.date ? new Date(schedule.date).toLocaleDateString('fr-FR') : 'N/A'}`);
        console.log(`      Horaire: ${schedule.timeSlot?.start || 'N/A'} - ${schedule.timeSlot?.end || 'N/A'}`);
        console.log(`      Type: ${schedule.wasteType || 'N/A'}`);
        console.log(`      Statut: ${schedule.status || 'N/A'}`);
        console.log(`      ID: ${schedule._id || 'N/A'}`);
        console.log('');
      });
      
      // Vérifier s'il y a des plannings pour aujourd'hui
      const today = new Date().toISOString().split('T')[0];
      const todaySchedules = data.schedules.filter(schedule => 
        schedule.date && schedule.date.split('T')[0] === today
      );
      
      console.log(`📅 Plannings pour aujourd'hui (${today}): ${todaySchedules.length}`);
      todaySchedules.forEach((schedule, index) => {
        console.log(`   ${index + 1}. ${schedule.zone?.name || schedule.zone} - ${schedule.timeSlot?.start}-${schedule.timeSlot?.end}`);
      });
      
    } else {
      console.log('⚠️ Structure de données inattendue:', data);
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

// Exécuter le test
testPlanningDisplay().catch(console.error);
