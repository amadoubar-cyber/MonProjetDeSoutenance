import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  User, 
  Image as ImageIcon, 
  AlertTriangle,
  Tag,
  Eye
} from 'lucide-react';
import { getReport, getImageUrl } from '../services/api';
import FacebookComments from '../components/FacebookComments';
import SimilarReports from '../components/SimilarReports';
import useNotification from '../hooks/useNotification';
import Notification from '../components/Notification';

const ReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { notification, showError, hideNotification } = useNotification();


  useEffect(() => {
    loadReport();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadReport = async () => {
    try {
      setLoading(true);
      
      if (!id || id === 'undefined' || id === 'null') {
        throw new Error('ID du signalement invalide');
      }
      
      const response = await getReport(id);
      
      if (!response.data.report) {
        throw new Error('Signalement non trouvé dans la réponse');
      }
      
      setReport(response.data.report);
    } catch (error) {
      console.error('Erreur lors du chargement du signalement:', error);
      setError('Erreur lors du chargement du signalement');
      showError('Erreur lors du chargement du signalement');
    } finally {
      setLoading(false);
    }
  };


  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'in_progress': 'bg-blue-100 text-blue-800 border-blue-200',
      'resolved': 'bg-green-100 text-green-800 border-green-200',
      'rejected': 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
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

  const getPriorityColor = (priority) => {
    const colors = {
      'low': 'bg-gray-100 text-gray-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-orange-100 text-orange-800',
      'urgent': 'bg-red-100 text-red-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      'low': 'Faible',
      'medium': 'Moyenne',
      'high': 'Élevée',
      'urgent': 'Urgente'
    };
    return labels[priority] || priority;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du signalement...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Signalement non trouvé</h2>
          <p className="text-gray-600 mb-4">Le signalement que vous recherchez n'existe pas ou a été supprimé.</p>
          <button
            onClick={() => navigate('/reports')}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors duration-200"
          >
            Retour aux signalements
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Retour</span>
          </button>
          
          <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-2">
                      </h1>
                      <p className="text-gray-600"></p>
                    </div>
            
            <div className="flex space-x-2">
              <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(report?.status)}`}>
                {getStatusLabel(report?.status)}
              </span>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${getPriorityColor(report?.priority)}`}>
                {getPriorityLabel(report?.priority)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed">{report?.description || 'Aucune description disponible'}</p>
            </div>

            {/* Images */}
            {report?.images && report.images.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <ImageIcon className="h-5 w-5 mr-2" />
                  Images ({report.images.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.images.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={getImageUrl(image.filename)}
                        alt={`Signalement ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg border border-gray-200"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                        <button
                          onClick={() => window.open(`/uploads/reports/${image.filename}`, '_blank')}
                          className="opacity-0 group-hover:opacity-100 bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100 transition-all duration-200"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}


            {/* Commentaires Facebook-like */}
            {report?._id && (
              <FacebookComments 
                reportId={report._id}
                onCommentChange={loadReport}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Informations du signalement */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Informations</h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <User className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Signalé par</p>
                    <p className="text-sm text-gray-600">
                      {report?.reporter?.firstName} {report?.reporter?.lastName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Date de signalement</p>
                    <p className="text-sm text-gray-600">{report?.createdAt ? formatDate(report.createdAt) : 'N/A'}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Localisation</p>
                    <p className="text-sm text-gray-600">{report?.location?.address || 'Adresse non disponible'}</p>
                  </div>
                </div>

                {report?.assignedTo && (
                  <div className="flex items-start space-x-3">
                    <User className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Assigné à</p>
                      <p className="text-sm text-gray-600">
                        {report.assignedTo.firstName} {report.assignedTo.lastName}
                      </p>
                    </div>
                  </div>
                )}

                {report?.tags && report.tags.length > 0 && (
                  <div className="flex items-start space-x-3">
                    <Tag className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Tags</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {report.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Signalements similaires */}
            {report?._id && (
              <SimilarReports 
                currentReport={report}
                onMarkAsDuplicate={loadReport}
              />
            )}
          </div>
        </div>
      </div>

      {/* Notification */}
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

export default ReportDetails;
