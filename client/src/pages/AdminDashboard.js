import React, { useState, useEffect, useCallback } from 'react';
import { 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Play, 
  Calendar,
  TrendingUp,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import api from '../services/api';
import useNotification from '../hooks/useNotification';
import Notification from '../components/Notification';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { notification, showSuccess, showError, hideNotification } = useNotification();

  const loadDashboardData = useCallback(async () => {
    try {
      setRefreshing(true);
      
      // Vérifier si l'utilisateur est connecté
      const token = localStorage.getItem('token');
      if (!token) {
        showError('Veuillez vous connecter pour accéder au tableau de bord');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const [statsResponse, schedulesResponse, reportsResponse] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/collection-schedule'),
        api.get('/reports')
      ]);
      
      setStats(statsResponse.data.statistics);
      setSchedules(schedulesResponse.data.schedules || []);
      setReports(reportsResponse.data.reports || []);
    } catch (error) {
      console.error('Erreur lors du chargement du dashboard:', error);
      if (error.response?.status === 401) {
        showError('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        window.location.href = '/login';
      } else if (error.response?.status === 403) {
        showError('Accès refusé. Vous devez être administrateur.');
      } else {
        showError('Erreur lors du chargement des données');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showError]);

  useEffect(() => {
    loadDashboardData();
    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, [loadDashboardData]);

  const handleStartCollection = async (scheduleId) => {
    try {
      await api.post(`/collection-schedule/${scheduleId}/start`);
      showSuccess('Collecte démarrée avec succès');
      loadDashboardData();
    } catch (error) {
      console.error('Erreur lors du démarrage:', error);
      showError('Erreur lors du démarrage de la collecte');
    }
  };

  const handleCompleteCollection = async (scheduleId) => {
    try {
      await api.post(`/collection-schedule/${scheduleId}/complete`, {
        completionNotes: 'Collecte terminée avec succès'
      });
      showSuccess('Collecte terminée avec succès');
      loadDashboardData();
    } catch (error) {
      console.error('Erreur lors de la finalisation:', error);
      showError('Erreur lors de la finalisation de la collecte');
    }
  };

  const handleMarkAsCollected = async (reportId) => {
    try {
      const collectionNotes = prompt('Notes de collecte (optionnel):') || 'Déchet ramassé';
      await api.post(`/reports/${reportId}/collect`, {
        collectionNotes,
        collectionDate: new Date().toISOString()
      });
      showSuccess('Déchet marqué comme ramassé');
      loadDashboardData();
    } catch (error) {
      console.error('Erreur lors du marquage:', error);
      showError('Erreur lors du marquage du déchet');
    }
  };

  const handleUpdateStatus = async (reportId, newStatus) => {
    try {
      const adminNotes = prompt('Notes admin (optionnel):') || '';
      await api.put(`/reports/${reportId}/status`, {
        status: newStatus,
        adminNotes
      });
      showSuccess('Statut mis à jour avec succès');
      loadDashboardData();
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      showError('Erreur lors de la mise à jour du statut');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'delayed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'scheduled': return 'Programmé';
      case 'in_progress': return 'En cours';
      case 'completed': return 'Terminé';
      case 'delayed': return 'En retard';
      default: return status;
    }
  };

  const getWasteTypeLabel = (type) => {
    const labels = {
      general: 'Ordures ménagères',
      recyclable: 'Recyclage',
      organic: 'Déchets organiques',
      hazardous: 'Déchets dangereux',
      bulky: 'Encombrants'
    };
    return labels[type] || type;
  };

  const getReportStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'collected': return 'bg-emerald-100 text-emerald-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getReportStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'in_progress': return 'En cours';
      case 'resolved': return 'Résolu';
      case 'collected': return 'Ramassé';
      case 'rejected': return 'Rejeté';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* En-tête */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900">Tableau de Bord</h1>
                <p className="mt-3 text-base sm:text-lg lg:text-xl text-gray-600">
                  Suivi en temps réel des activités de collecte
                </p>
              </div>
              <button
                onClick={loadDashboardData}
                disabled={refreshing}
                className="bg-custom-blue text-white px-4 py-2 sm:px-6 sm:py-3 rounded-lg hover:bg-custom-blue-dark disabled:opacity-50 flex items-center text-sm sm:text-base lg:text-lg w-full sm:w-auto"
              >
                <RefreshCw className={`h-5 w-5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Actualiser
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-6">
        {/* Statistiques principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-blue-100 rounded-lg">
                <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-custom-blue" />
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-sm sm:text-base font-medium text-gray-600">Aujourd'hui</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats?.today?.total || 0}</p>
                <p className="text-sm sm:text-base text-gray-500">collectes prévues</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-sm sm:text-base font-medium text-gray-600">Terminées</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats?.today?.completed || 0}</p>
                <p className="text-sm sm:text-base text-gray-500">collectes terminées</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600" />
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-sm sm:text-base font-medium text-gray-600">En cours</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats?.today?.inProgress || 0}</p>
                <p className="text-sm sm:text-base text-gray-500">collectes en cours</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-red-600" />
              </div>
              <div className="ml-3 sm:ml-4">
                <p className="text-sm sm:text-base font-medium text-gray-600">Signalements</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats?.activeReports || 0}</p>
                <p className="text-sm sm:text-base text-gray-500">problèmes actifs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section déchets ramassés */}
        <div className="bg-white rounded-lg shadow mb-6 sm:mb-8">
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Déchets Ramassés</h2>
            <p className="text-sm text-gray-600">Historique des déchets collectés par l'équipe</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Localisation
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Date de collecte
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reports.filter(report => report.status === 'collected' || report.status === 'resolved').slice(0, 5).map((report) => (
                  <tr key={report._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-base font-medium text-gray-900">
                        {report.reporter?.firstName} {report.reporter?.lastName}
                      </div>
                      <div className="text-base text-gray-500">{report.reporter?.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-base text-gray-900 max-w-xs truncate">
                        {report.description || report.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-base text-gray-900">
                        {report.location?.address || 'Non spécifié'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-base text-gray-500">
                      {report.collectionDate 
                        ? new Date(report.collectionDate).toLocaleDateString('fr-FR')
                        : new Date(report.updatedAt).toLocaleDateString('fr-FR')
                      }
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-base text-gray-900 max-w-xs truncate">
                        {report.collectionNotes || report.adminNotes || 'Aucune note'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {reports.filter(report => report.status === 'collected' || report.status === 'resolved').length === 0 && (
            <div className="px-6 py-8 text-center text-gray-500">
              Aucun déchet ramassé pour le moment
            </div>
          )}
        </div>

        {/* Statistiques des déchets */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Résolus</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalReports - stats?.activeReports || 0}</p>
                <p className="text-sm text-gray-500">déchets traités</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.pendingReports || 0}</p>
                <p className="text-sm text-gray-500">en cours de traitement</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <AlertCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En cours</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.activeReports - stats?.pendingReports || 0}</p>
                <p className="text-sm text-gray-500">en traitement</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Taux de résolution</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalReports > 0 
                    ? Math.round(((stats.totalReports - stats.activeReports) / stats.totalReports) * 100) 
                    : 0}%
                </p>
                <p className="text-sm text-gray-500">efficacité</p>
              </div>
            </div>
          </div>
        </div>

        {/* Graphiques et détails */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Statistiques globales */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Statistiques Globales</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total collectes</span>
                <span className="text-lg font-semibold">{stats?.overall?.total || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Terminées</span>
                <span className="text-lg font-semibold text-green-600">{stats?.overall?.completed || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">En attente</span>
                <span className="text-lg font-semibold text-blue-600">{stats?.overall?.pending || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">En cours</span>
                <span className="text-lg font-semibold text-yellow-600">{stats?.overall?.inProgress || 0}</span>
              </div>
            </div>
          </div>

          {/* Performance du jour */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance du Jour</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Taux de réussite</span>
                <span className="text-lg font-semibold">
                  {stats?.today?.total > 0 
                    ? Math.round((stats.today.completed / stats.today.total) * 100) 
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ 
                    width: `${stats?.today?.total > 0 
                      ? (stats.today.completed / stats.today.total) * 100 
                      : 0}%` 
                  }}
                ></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">En retard</span>
                <span className="text-lg font-semibold text-red-600">{stats?.today?.delayed || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Signalements récents */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Signalements de Déchets</h2>
            <p className="text-sm text-gray-600">Tous les signalements par les utilisateurs</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Localisation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reports.slice(0, 10).map((report) => (
                  <tr key={report._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {report.reporter?.firstName} {report.reporter?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{report.reporter?.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">
                        {report.description || report.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {report.location?.address || 'Non spécifié'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getReportStatusColor(report.status)}`}>
                        {getReportStatusLabel(report.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(report.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {report.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(report._id, 'in_progress')}
                              className="text-blue-600 hover:text-blue-900 text-xs"
                            >
                              En cours
                            </button>
                            <button
                              onClick={() => handleMarkAsCollected(report._id)}
                              className="text-green-600 hover:text-green-900 text-xs"
                            >
                              Ramassé
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(report._id, 'rejected')}
                              className="text-red-600 hover:text-red-900 text-xs"
                            >
                              Rejeter
                            </button>
                          </>
                        )}
                        {report.status === 'in_progress' && (
                          <>
                            <button
                              onClick={() => handleMarkAsCollected(report._id)}
                              className="text-green-600 hover:text-green-900 text-xs"
                            >
                              Ramassé
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(report._id, 'rejected')}
                              className="text-red-600 hover:text-red-900 text-xs"
                            >
                              Rejeter
                            </button>
                          </>
                        )}
                        {report.status === 'collected' && (
                          <span className="text-green-600 text-xs font-medium">
                            ✓ Ramassé
                          </span>
                        )}
                        {report.status === 'resolved' && (
                          <span className="text-green-600 text-xs font-medium">
                            ✓ Résolu
                          </span>
                        )}
                        {report.status === 'rejected' && (
                          <span className="text-red-600 text-xs font-medium">
                            ✗ Rejeté
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {reports.length > 10 && (
            <div className="px-6 py-3 bg-gray-50 text-center">
              <span className="text-sm text-gray-600">
                Et {reports.length - 10} autres signalements...
              </span>
            </div>
          )}
        </div>

        {/* Collectes d'aujourd'hui */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Collectes d'Aujourd'hui</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Zone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Horaire
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {schedules
                  .filter(schedule => {
                    const scheduleDate = new Date(schedule.date);
                    const today = new Date();
                    return scheduleDate.toDateString() === today.toDateString();
                  })
                  .map((schedule) => (
                    <tr key={schedule._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {schedule.zone?.name || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {getWasteTypeLabel(schedule.wasteType)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {schedule.timeSlot?.start} - {schedule.timeSlot?.end}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(schedule.status)}`}>
                          {getStatusLabel(schedule.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {schedule.status === 'scheduled' && (
                            <button
                              onClick={() => handleStartCollection(schedule._id)}
                              className="text-green-600 hover:text-green-900 flex items-center"
                            >
                              <Play className="h-4 w-4 mr-1" />
                              Démarrer
                            </button>
                          )}
                          {schedule.status === 'in_progress' && (
                            <button
                              onClick={() => handleCompleteCollection(schedule._id)}
                              className="text-blue-600 hover:text-blue-900 flex items-center"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Terminer
                            </button>
                          )}
                          {schedule.status === 'completed' && (
                            <span className="text-gray-400 flex items-center">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Terminé
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={5000}
      />
    </div>
  );
};

export default AdminDashboard;