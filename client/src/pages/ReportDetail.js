import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { ArrowLeft, MapPin, Calendar, User, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { getReport } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

const ReportDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { data: report, isLoading, error } = useQuery({
    queryKey: ['report', id],
    queryFn: () => getReport(id)
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'in_progress': return <AlertCircle className="h-5 w-5 text-blue-500" />;
      case 'resolved': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'in_progress': return 'En cours de traitement';
      case 'resolved': return 'Résolu';
      case 'rejected': return 'Rejeté';
      default: return 'Statut inconnu';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">Erreur lors du chargement du signalement</p>
            <button
              onClick={() => navigate('/reports')}
              className="mt-2 text-blue-600 hover:text-blue-800"
            >
              Retour à la liste
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Bouton retour */}
        <button
          onClick={() => navigate('/reports')}
          className="flex items-center text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la liste
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Image */}
          {report.imageUrl && (
            <div className="h-64 w-full overflow-hidden">
              <img
                src={report.imageUrl}
                alt="Signalement"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6">
            {/* En-tête avec statut */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Signalement #{report._id.slice(-8)}
                </h1>
                <p className="text-gray-600">
                  Créé {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true, locale: fr })}
                </p>
              </div>
              <div className={`flex items-center px-3 py-1 rounded-full border ${getStatusColor(report.status)}`}>
                {getStatusIcon(report.status)}
                <span className="ml-2 font-medium">{getStatusText(report.status)}</span>
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
              <p className="text-gray-700 leading-relaxed">{report.description}</p>
            </div>

            {/* Informations détaillées */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Informations utilisateur */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Informations utilisateur</h3>
                <div className="space-y-2">
                  <div className="flex items-center text-gray-700">
                    <User className="h-4 w-4 mr-3 text-gray-500" />
                    <span>
                      {report.reporter?.firstName && report.reporter?.lastName 
                        ? `${report.reporter.firstName} ${report.reporter.lastName}`
                        : report.user?.username || 'Utilisateur anonyme'
                      }
                    </span>
                  </div>
                  {report.reporter?.email && (
                    <div className="flex items-center text-gray-700">
                      <User className="h-4 w-4 mr-3 text-gray-500" />
                      <span>{report.reporter.email}</span>
                    </div>
                  )}
                  <div className="flex items-center text-gray-700">
                    <Calendar className="h-4 w-4 mr-3 text-gray-500" />
                    <span>
                      {new Date(report.createdAt).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Localisation */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Localisation</h3>
                <div className="space-y-2">
                  <div className="flex items-center text-gray-700">
                    <MapPin className="h-4 w-4 mr-3 text-gray-500" />
                    <span>
                      {report.location?.address || 'Adresse non spécifiée'}
                    </span>
                  </div>
                  {report.location?.coordinates && (
                    <>
                      <div className="flex items-center text-gray-700">
                        <MapPin className="h-4 w-4 mr-3 text-gray-500" />
                        <span>
                          Latitude: {report.location.coordinates[1]?.toFixed(6)}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <MapPin className="h-4 w-4 mr-3 text-gray-500" />
                        <span>
                          Longitude: {report.location.coordinates[0]?.toFixed(6)}
                        </span>
                      </div>
                    </>
                  )}
                  <button className="text-custom-blue hover:text-custom-blue-dark text-sm font-medium">
                    Voir sur la carte
                  </button>
                </div>
              </div>
            </div>

            {/* Historique des mises à jour */}
            {report.updatedAt !== report.createdAt && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Dernière mise à jour</h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center text-blue-800">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>
                      Modifié {formatDistanceToNow(new Date(report.updatedAt), { addSuffix: true, locale: fr })}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions (pour les administrateurs) */}
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Actions</h2>
              <div className="flex space-x-4">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                  Modifier le statut
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                  Marquer comme résolu
                </button>
                <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors">
                  Rejeter
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetail;






