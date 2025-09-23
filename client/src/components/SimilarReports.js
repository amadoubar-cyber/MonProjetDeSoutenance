import React, { useState, useEffect } from 'react';
import { MapPin, Clock, AlertTriangle, Eye, Link as LinkIcon } from 'lucide-react';
import { getReports } from '../services/api';
import { duplicatesAPI } from '../services/api';
import useNotification from '../hooks/useNotification';
import useConfirm from '../hooks/useConfirm';
import Notification from './Notification';
import ConfirmDialog from './ConfirmDialog';

const SimilarReports = ({ currentReport, onMarkAsDuplicate }) => {
  const [similarReports, setSimilarReports] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Hooks pour les notifications et confirmations
  const { notification, showSuccess, showError, hideNotification } = useNotification();
  const { confirmDialog, showConfirm, hideConfirm } = useConfirm();

  useEffect(() => {
    if (currentReport && currentReport._id && currentReport._id !== 'undefined' && currentReport._id !== 'null') {
      findSimilarReports();
    }
  }, [currentReport]);

  // Vérifier que le signalement est valide
  if (!currentReport || !currentReport._id || currentReport._id === 'undefined' || currentReport._id === 'null') {
    return null;
  }

  const findSimilarReports = async () => {
    setLoading(true);
    try {
      const response = await getReports();
      const allReports = response.data.reports || [];
      
      // Filtrer les signalements similaires basés sur la distance et la catégorie
      const similar = allReports
        .filter(report => 
          report._id !== currentReport._id && 
          report.category === currentReport.category &&
          !report.isDuplicate
        )
        .map(report => ({
          ...report,
          distance: calculateDistance(
            currentReport.location.coordinates.lat,
            currentReport.location.coordinates.lng,
            report.location.coordinates.lat,
            report.location.coordinates.lng
          )
        }))
        .filter(report => report.distance <= 0.5) // Dans un rayon de 500m
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 5); // Limiter à 5 signalements similaires

      setSimilarReports(similar);
    } catch (error) {
      console.error('Erreur lors de la recherche de signalements similaires:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const handleMarkAsDuplicate = async (originalReportId) => {
    const confirmed = await showConfirm({
      title: 'Marquer comme doublon',
      message: 'Êtes-vous sûr de vouloir marquer ce signalement comme doublon ?',
      type: 'warning',
      confirmText: 'Marquer comme doublon',
      cancelText: 'Annuler'
    });
    
    if (confirmed) {
      try {
        await duplicatesAPI.markAsDuplicate(currentReport._id, originalReportId);
        showSuccess('Signalement marqué comme doublon avec succès');
        if (onMarkAsDuplicate) {
          onMarkAsDuplicate();
        }
      } catch (error) {
        console.error('Erreur lors du marquage comme doublon:', error);
        showError('Erreur lors du marquage comme doublon');
      }
    }
  };

  const getCategoryLabel = (category) => {
    const categories = {
      'ordures_non_ramassees': 'Ordures non ramassées',
      'depotoir_sauvage': 'Dépotoir sauvage',
      'conteneur_plein': '',
      'conteneur_casse': 'Conteneur cassé',
      'dechets_dangereux': 'Déchets dangereux',
      'autre': 'Autre'
    };
    return categories[category] || category;
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'resolved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status) => {
    const labels = {
      'pending': 'En attente',
      'in_progress': 'En cours',
      'resolved': 'Résolu',
      'rejected': 'Rejeté'
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-2 mb-4">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            Signalements similaires
          </h3>
        </div>
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
          <p className="text-sm text-gray-500 mt-2">Recherche de signalements similaires...</p>
        </div>
      </div>
    );
  }

  if (similarReports.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
      
      {/* Composant de confirmation */}
      <ConfirmDialog
        isVisible={confirmDialog.isVisible}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={confirmDialog.onCancel}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        type={confirmDialog.type}
      />
      <div className="flex items-center space-x-2 mb-4">
        <AlertTriangle className="h-5 w-5 text-orange-600" />
        <h3 className="text-lg font-semibold text-gray-900">
          Signalements similaires ({similarReports.length})
        </h3>
      </div>
      
      <div className="space-y-3">
        {similarReports.map((report) => (
          <div key={report._id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors duration-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(report.status)}`}>
                    {getStatusLabel(report.status)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {getCategoryLabel(report.category)}
                  </span>
                </div>
                
                <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                  {report.description}
                </p>
                
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-3 w-3" />
                    <span>{Math.round(report.distance * 1000)}m</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{new Date(report.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => window.open(`/reports/${report._id}`, '_blank')}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  title="Voir le signalement"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleMarkAsDuplicate(report._id)}
                  className="p-1 text-orange-400 hover:text-orange-600 transition-colors duration-200"
                  title="Marquer comme doublon"
                >
                  <LinkIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
        <p className="text-sm text-orange-800">
          <strong>Conseil :</strong> Si vous pensez que ce signalement est un doublon d'un autre, 
          cliquez sur l'icône de lien pour le marquer comme tel.
        </p>
      </div>
    </div>
  );
};

export default SimilarReports;
