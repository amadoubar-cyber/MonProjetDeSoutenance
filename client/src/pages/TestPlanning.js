import React, { useState, useEffect } from 'react';

const TestPlanning = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadSchedules = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Test de chargement des plannings...');
      
      const response = await fetch('http://localhost:5000/api/collection-schedule');
      console.log('📡 Réponse brute:', response);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('📊 Données reçues:', data);
      
      if (data.schedules && Array.isArray(data.schedules)) {
        setSchedules(data.schedules);
        console.log('✅ Plannings chargés avec succès:', data.schedules.length);
      } else {
        console.log('⚠️ Structure de données inattendue:', data);
        setSchedules([]);
      }
    } catch (err) {
      console.error('❌ Erreur:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Test des Plannings</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <button
            onClick={loadSchedules}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Chargement...' : 'Recharger les plannings'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <h3 className="text-red-800 font-medium">Erreur:</h3>
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Plannings chargés ({schedules.length})
          </h2>
          
          {schedules.length === 0 ? (
            <p className="text-gray-500">Aucun planning trouvé</p>
          ) : (
            <div className="space-y-4">
              {schedules.map((schedule, index) => (
                <div key={schedule._id || index} className="border border-gray-200 rounded-md p-4">
                  <h3 className="font-medium text-gray-900">
                    Planning #{index + 1}
                  </h3>
                  <div className="mt-2 text-sm text-gray-600">
                    <p><strong>Zone:</strong> {schedule.zone?.name || 'N/A'}</p>
                    <p><strong>Date:</strong> {schedule.date ? new Date(schedule.date).toLocaleDateString('fr-FR') : 'N/A'}</p>
                    <p><strong>Horaire:</strong> {schedule.timeSlot?.start} - {schedule.timeSlot?.end}</p>
                    <p><strong>Type:</strong> {schedule.wasteType || 'N/A'}</p>
                    <p><strong>Statut:</strong> {schedule.status || 'N/A'}</p>
                    <p><strong>Conducteur:</strong> {schedule.assignedTruck?.driver?.firstName} {schedule.assignedTruck?.driver?.lastName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Données brutes</h2>
          <pre className="bg-gray-100 p-4 rounded-md overflow-auto text-sm">
            {JSON.stringify(schedules, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default TestPlanning;









