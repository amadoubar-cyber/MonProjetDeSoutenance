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
import toast from 'react-hot-toast';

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
      await api.post(`/reports/${reportId}/collect`);
      showSuccess('Déchet marqué comme ramassé');
      loadDashboardData();
    } catch (error) {
      console.error('Erreur lors du marquage:', error);
      showError('Erreur lors du marquage du déchet');
    }
  };

  const handleDeleteReport = async (reportId) => {
    toast((t) => (
      <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-xl border border-gray-200 max-w-md">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
          <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmation de suppression</h3>
        <p className="text-sm text-gray-600 text-center mb-6">
          Êtes-vous sûr de vouloir supprimer définitivement ce signalement ? 
          <br />
          <span className="font-medium text-red-600">Cette action est irréversible.</span>
        </p>
        <div className="flex space-x-3 w-full">
          <button
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transition-colors duration-200 font-medium"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await api.delete(`/reports/${reportId}`);
                showSuccess('Signalement supprimé avec succès');
                loadDashboardData();
              } catch (error) {
                console.error('Erreur lors de la suppression:', error);
                showError('Erreur lors de la suppression du signalement');
              }
            }}
          >
            Oui, supprimer
          </button>
          <button
            className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 transition-colors duration-200 font-medium"
            onClick={() => toast.dismiss(t.id)}
          >
            Annuler
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
      id: 'delete-confirmation-admin',
    });
  };

  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    reportId: null,
    newStatus: null,
    notes: ''
  });

  // eslint-disable-next-line no-unused-vars
  const openStatusModal = (reportId, newStatus) => {
    setStatusModal({
      isOpen: true,
      reportId,
      newStatus,
      notes: ''
    });
  };

  const closeStatusModal = () => {
    setStatusModal({
      isOpen: false,
      reportId: null,
      newStatus: null,
      notes: ''
    });
  };

  const handleUpdateStatus = async () => {
    try {
      await api.put(`/admin/reports/${statusModal.reportId}/status`, {
        status: statusModal.newStatus,
        adminNotes: statusModal.notes
      });
      showSuccess('Statut mis à jour avec succès');
      loadDashboardData();
      closeStatusModal();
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
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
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

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Statistiques principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 mb-8 sm:mb-12">
          <div className="bg-white rounded-lg shadow p-6 sm:p-8">
            <div className="flex items-center">
              <div className="p-3 sm:p-4 bg-blue-100 rounded-lg">
                <Calendar className="h-8 w-8 sm:h-10 sm:w-10 text-custom-blue" />
              </div>
              <div className="ml-4 sm:ml-6">
                <p className="text-base sm:text-lg font-medium text-gray-600">Aujourd'hui</p>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900">{stats?.totalSchedules || 0}</p>
                <p className="text-base sm:text-lg text-gray-500">collectes prévues</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 sm:p-8">
            <div className="flex items-center">
              <div className="p-3 sm:p-4 bg-green-100 rounded-lg">
                <CheckCircle className="h-8 w-8 sm:h-10 sm:w-10 text-green-600" />
              </div>
              <div className="ml-4 sm:ml-6">
                <p className="text-base sm:text-lg font-medium text-gray-600">Terminées</p>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900">{stats?.completedSchedules || 0}</p>
                <p className="text-base sm:text-lg text-gray-500">collectes terminées</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 sm:p-8">
            <div className="flex items-center">
              <div className="p-3 sm:p-4 bg-yellow-100 rounded-lg">
                <Clock className="h-8 w-8 sm:h-10 sm:w-10 text-yellow-600" />
              </div>
              <div className="ml-4 sm:ml-6">
                <p className="text-base sm:text-lg font-medium text-gray-600">En cours</p>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900">{stats?.totalSchedules - stats?.completedSchedules || 0}</p>
                <p className="text-base sm:text-lg text-gray-500">collectes en cours</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 sm:p-8">
            <div className="flex items-center">
              <div className="p-3 sm:p-4 bg-red-100 rounded-lg">
                <AlertTriangle className="h-8 w-8 sm:h-10 sm:w-10 text-red-600" />
              </div>
              <div className="ml-4 sm:ml-6">
                <p className="text-base sm:text-lg font-medium text-gray-600">Signalements</p>
                <p className="text-3xl sm:text-4xl font-bold text-gray-900">{stats?.activeReports || 0}</p>
                <p className="text-base sm:text-lg text-gray-500">problèmes actifs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section déchets ramassés */}
        <div className="bg-white rounded-lg shadow mb-8 sm:mb-12">
          <div className="px-6 sm:px-8 py-4 sm:py-6 border-b border-gray-200">
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Déchets Ramassés</h2>
            <p className="text-base sm:text-lg text-gray-600">Historique des déchets collectés par l'équipe</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-8 py-4 text-left text-base font-medium text-gray-500 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-8 py-4 text-left text-base font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-8 py-4 text-left text-base font-medium text-gray-500 uppercase tracking-wider">
                    Localisation
                  </th>
                  <th className="px-8 py-4 text-left text-base font-medium text-gray-500 uppercase tracking-wider">
                    Date de collecte
                  </th>
                  <th className="px-8 py-4 text-left text-base font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reports.filter(report => report.status === 'collected' || report.status === 'resolved').slice(0, 5).map((report) => (
                  <tr key={report._id} className="hover:bg-gray-50">
                    <td className="px-8 py-6 whitespace-nowrap">
                      <div className="text-lg font-medium text-gray-900">
                        {report.reporter?.firstName} {report.reporter?.lastName}
                      </div>
                      <div className="text-base text-gray-500">{report.reporter?.email}</div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-lg text-gray-900 max-w-xs truncate">
                        {report.description || report.title}
                      </div>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <div className="text-lg text-gray-900">
                        {report.location?.address || 'Non spécifié'}
                      </div>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-lg text-gray-500">
                      {report.collectionDate 
                        ? new Date(report.collectionDate).toLocaleDateString('fr-FR')
                        : new Date(report.updatedAt).toLocaleDateString('fr-FR')
                      }
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-lg text-gray-900 max-w-xs truncate">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-6">
                <p className="text-base font-medium text-gray-600">Résolus</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.totalReports - stats?.activeReports || 0}</p>
                <p className="text-base text-gray-500">déchets traités</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-6">
                <p className="text-base font-medium text-gray-600">En attente</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.pendingReports || 0}</p>
                <p className="text-base text-gray-500">en cours de traitement</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <AlertCircle className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-6">
                <p className="text-base font-medium text-gray-600">En cours</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.activeReports - stats?.pendingReports || 0}</p>
                <p className="text-base text-gray-500">en traitement</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-6">
                <p className="text-base font-medium text-gray-600">Taux de résolution</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats?.totalReports > 0 
                    ? Math.round(((stats.totalReports - stats.activeReports) / stats.totalReports) * 100) 
                    : 0}%
                </p>
                <p className="text-base text-gray-500">efficacité</p>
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
                <span className="text-lg font-semibold">{stats?.totalSchedules || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Terminées</span>
                <span className="text-lg font-semibold text-green-600">{stats?.completedSchedules || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">En attente</span>
                <span className="text-lg font-semibold text-blue-600">{stats?.pendingReports || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">En cours</span>
                <span className="text-lg font-semibold text-yellow-600">{stats?.totalSchedules - stats?.completedSchedules || 0}</span>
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
                  {stats?.totalSchedules > 0 
                    ? Math.round((stats.completedSchedules / stats.totalSchedules) * 100) 
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ 
                    width: `${stats?.totalSchedules > 0 
                      ? (stats.completedSchedules / stats.totalSchedules) * 100 
                      : 0}%` 
                  }}
                ></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">En retard</span>
                <span className="text-lg font-semibold text-red-600">{stats?.totalSchedules - stats?.completedSchedules || 0}</span>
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
                              onClick={() => openStatusModal(report._id, 'in_progress')}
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
                              onClick={() => openStatusModal(report._id, 'rejected')}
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
                              onClick={() => openStatusModal(report._id, 'rejected')}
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
                        {/* Bouton de suppression pour tous les statuts */}
                        <button
                          onClick={() => handleDeleteReport(report._id)}
                          className="text-red-600 hover:text-red-900 text-xs ml-2"
                          title="Supprimer définitivement"
                        >
                          🗑️ Supprimer
                        </button>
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
      {/* Modal de mise à jour du statut */}
      {statusModal.isOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Modifier le statut du signalement
              </h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nouveau statut
                </label>
                <div className="px-3 py-2 bg-gray-100 rounded-md">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(statusModal.newStatus)}`}>
                    {getStatusLabel(statusModal.newStatus)}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes admin (optionnel)
                </label>
                <textarea
                  value={statusModal.notes}
                  onChange={(e) => setStatusModal({...statusModal, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Ajoutez des notes explicatives..."
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={closeStatusModal}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Annuler
                </button>
                <button
                  onClick={handleUpdateStatus}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;