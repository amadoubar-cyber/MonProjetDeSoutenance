import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, MapPin, Calendar, AlertTriangle, CheckCircle, Clock, XCircle } from 'lucide-react';

const Statistics = () => {
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingReports: 0,
    resolvedReports: 0,
    inProgressReports: 0,
    rejectedReports: 0,
    totalUsers: 0,
    zonesCovered: 0,
    monthlyCollections: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      
      // Simuler des données de statistiques
      // Dans une vraie application, vous feriez des appels API ici
      setTimeout(() => {
        setStats({
          totalReports: 1247,
          pendingReports: 89,
          resolvedReports: 1089,
          inProgressReports: 45,
          rejectedReports: 24,
          totalUsers: 2567,
          zonesCovered: 45,
          monthlyCollections: 890
        });
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-600 bg-yellow-100',
      resolved: 'text-green-600 bg-green-100',
      inProgress: 'text-blue-600 bg-blue-100',
      rejected: 'text-red-600 bg-red-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: Clock,
      resolved: CheckCircle,
      inProgress: TrendingUp,
      rejected: XCircle
    };
    return icons[status] || AlertTriangle;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="py-8">
            <h1 className="text-4xl font-bold text-gray-900">Statistiques</h1>
            <p className="mt-3 text-lg text-gray-600">
              Consultez les statistiques et l'évolution des signalements dans votre ville
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
        {/* Statistiques générales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-4 bg-blue-100 rounded-xl">
                <AlertTriangle className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total signalements</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalReports}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-4 bg-green-100 rounded-xl">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Utilisateurs actifs</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-4 bg-purple-100 rounded-xl">
                <MapPin className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Zones couvertes</p>
                <p className="text-3xl font-bold text-gray-900">{stats.zonesCovered}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center">
              <div className="p-4 bg-orange-100 rounded-xl">
                <Calendar className="h-8 w-8 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Collectes/mois</p>
                <p className="text-3xl font-bold text-gray-900">{stats.monthlyCollections}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Répartition des signalements par statut */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Répartition des signalements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { status: 'pending', label: 'En attente', count: stats.pendingReports },
              { status: 'inProgress', label: 'En cours', count: stats.inProgressReports },
              { status: 'resolved', label: 'Résolus', count: stats.resolvedReports },
              { status: 'rejected', label: 'Rejetés', count: stats.rejectedReports }
            ].map((item) => {
              const Icon = getStatusIcon(item.status);
              const percentage = stats.totalReports > 0 ? Math.round((item.count / stats.totalReports) * 100) : 0;
              
              return (
                <div key={item.status} className="text-center p-6 bg-gray-50 rounded-xl">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${getStatusColor(item.status)}`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <p className="text-sm font-medium text-gray-600 mb-2">{item.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{item.count}</p>
                  <p className="text-lg font-semibold text-gray-500">{percentage}%</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Graphique simple */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Évolution mensuelle</h2>
          <div className="flex items-end justify-between h-64 space-x-2">
            {[65, 78, 82, 75, 89, 95, 88, 92, 87, 91, 85, 88].map((height, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className="bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg w-full mb-3 shadow-md"
                  style={{ height: `${height}%` }}
                ></div>
                <span className="text-sm font-medium text-gray-600">
                  {['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'][index]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Informations supplémentaires */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-8">
          <div className="flex items-start">
            <BarChart3 className="h-8 w-8 text-blue-600 mt-1 mr-4" />
            <div>
              <h3 className="text-xl font-bold text-blue-800 mb-3">
                À propos des statistiques
              </h3>
              <p className="text-lg text-blue-700 leading-relaxed">
                Ces statistiques sont mises à jour en temps réel et reflètent l'activité 
                de la plateforme de gestion des déchets de Labé. Elles vous permettent de suivre 
                l'évolution des signalements et l'efficacité de notre système de collecte.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
