import React, { useEffect, useState } from 'react';
import { useAuth } from './contexts/AuthContext';

const TestAuthComponent = () => {
  const { user, token, isAuthenticated, isLoading } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('🔍 TestAuthComponent - État d\'authentification:');
    console.log('   - user:', user);
    console.log('   - token:', token ? 'Présent' : 'Absent');
    console.log('   - isAuthenticated:', isAuthenticated);
    console.log('   - isLoading:', isLoading);
  }, [user, token, isAuthenticated, isLoading]);

  const testLoadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Test de chargement des utilisateurs...');
      
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📡 Réponse:', response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        console.log('📊 Données reçues:', data);
        setUsers(data.users || []);
      } else {
        const errorData = await response.json();
        console.error('❌ Erreur:', errorData);
        setError(`Erreur ${response.status}: ${errorData.message}`);
      }
    } catch (err) {
      console.error('❌ Erreur réseau:', err);
      setError(`Erreur de connexion: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4">🧪 Test d'Authentification et API</h2>
      
      <div className="space-y-4">
        <div className="bg-gray-50 p-4 rounded">
          <h3 className="font-semibold mb-2">État d'authentification:</h3>
          <div className="text-sm space-y-1">
            <div>Utilisateur: {user ? `${user.firstName} ${user.lastName}` : 'Non connecté'}</div>
            <div>Email: {user?.email || 'Non défini'}</div>
            <div>Rôle: {user?.role || 'Non défini'}</div>
            <div>Token: {token ? 'Présent' : 'Absent'}</div>
            <div>Authentifié: {isAuthenticated ? 'Oui' : 'Non'}</div>
            <div>Chargement: {isLoading ? 'En cours' : 'Terminé'}</div>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded">
          <h3 className="font-semibold mb-2">Test API:</h3>
          <button
            onClick={testLoadUsers}
            disabled={loading || !token}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Chargement...' : 'Tester /api/users'}
          </button>
          
          {error && (
            <div className="mt-2 text-red-600 text-sm">
              ❌ {error}
            </div>
          )}
          
          {users.length > 0 && (
            <div className="mt-2 text-green-600 text-sm">
              ✅ {users.length} utilisateurs chargés
            </div>
          )}
        </div>

        {users.length > 0 && (
          <div className="bg-green-50 p-4 rounded">
            <h3 className="font-semibold mb-2">Utilisateurs trouvés:</h3>
            <div className="text-sm space-y-1">
              {users.map((user, index) => (
                <div key={index}>
                  {user.firstName} {user.lastName} ({user.email}) - {user.role}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestAuthComponent;
