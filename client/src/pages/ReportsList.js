import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { MapPin, Calendar, User, Eye, Filter, Search, Grid3X3, List, MessageCircle, AlertTriangle, X, ZoomIn } from 'lucide-react';
import { getReports, getImageUrl } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';

const ReportsList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('list'); // 'list' ou 'grid'
  const [selectedImage, setSelectedImage] = useState(null); // Pour le modal d'image

  const { data: reportsResponse, isLoading, error } = useQuery('reports', getReports);
  
  // Extraire les données du tableau de la réponse
  const reports = reportsResponse?.data?.reports || [];
  

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-accent-100 text-accent-800';
      case 'in_progress': return 'bg-secondary-100 text-secondary-800';
      case 'resolved': return 'bg-success-100 text-success-800';
      case 'rejected': return 'bg-danger-100 text-danger-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'in_progress': return 'En cours';
      case 'resolved': return 'Résolu';
      case 'rejected': return 'Rejeté';
      default: return 'Inconnu';
    }
  };

  // Fonctions pour le modal d'image
  const openImageModal = (imageUrl, report) => {
    setSelectedImage({ url: imageUrl, report });
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  const filteredReports = (reports || []).filter(report => {
    const matchesSearch = report.description?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedReports = [...filteredReports].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">Erreur lors du chargement des signalements</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-8xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 font-heading">Signalements de déchets</h1>
          <p className="text-lg text-gray-600 font-body">Consultez tous les signalements de problèmes de déchets</p>
        </div>


        {/* Filtres et recherche */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              {/* Recherche */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-body"
                />
              </div>

              {/* Filtre par statut */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-body"
              >
                <option value="all">Tous les statuts</option>
                <option value="pending">En attente</option>
                <option value="in_progress">En cours</option>
                <option value="resolved">Résolu</option>
                <option value="rejected">Rejeté</option>
              </select>

              {/* Tri */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-body"
              >
                <option value="newest">Plus récent</option>
                <option value="oldest">Plus ancien</option>
                <option value="status">Par statut</option>
              </select>
            </div>

            {/* Contrôles de vue et compteur */}
            <div className="flex items-center space-x-4">
              {/* Boutons de vue */}
              <div className="flex border border-gray-300 rounded-lg">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-l-lg ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-r-lg ${viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
              </div>

              {/* Compteur */}
              <div className="flex items-center text-base text-gray-600 font-body">
                <Filter className="h-5 w-5 mr-2" />
                {sortedReports.length} signalement{sortedReports.length > 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Liste des signalements - Version condensée */}
        {viewMode === 'list' ? (
          <div className="space-y-3">
            {sortedReports.map((report) => (
              <div key={report._id} className="bg-white rounded-lg shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200 min-h-[200px]">
                <div className="flex">
                  {/* Image compacte */}
                  {report.imageUrl && (
                    <div 
                      className="w-40 h-40 flex-shrink-0 overflow-hidden rounded-l-lg cursor-pointer hover:opacity-90 transition-opacity duration-200 relative group"
                      onClick={() => openImageModal(report.imageUrl, report)}
                    >
                      <img
                        src={report.imageUrl}
                        alt="Signalement"
                        className="w-full h-full object-cover"
                      />
                      {/* Overlay avec icône de zoom */}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                        <ZoomIn className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                      </div>
                    </div>
                  )}

                  <div className="flex-1 p-6">
                    {/* En-tête avec statut et date */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(report.status)}`}>
                          {getStatusText(report.status)}
                        </span>
                        <span className="text-sm text-gray-500 font-mono">
                          #{report._id.slice(-6)}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true, locale: fr })}
                      </span>
                    </div>

                    {/* Description compacte */}
                    <p className="text-gray-900 text-lg mb-4 line-clamp-2">
                      {report.description}
                    </p>

                    {/* Réactions Facebook-like */}
                <div className="flex items-center justify-end mb-3">
                  <Link
                    to={`/reports/${report._id}`}
                    className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span>Commenter</span>
                  </Link>
                </div>

                    {/* Informations condensées en une ligne */}
                    <div className="flex items-center justify-between text-base text-gray-600">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <User className="h-5 w-5 mr-2" />
                          <span className="truncate max-w-32">
                            {report.reporter?.firstName && report.reporter?.lastName 
                              ? `${report.reporter.firstName} ${report.reporter.lastName}`
                              : report.user?.username || 'Anonyme'
                            }
                          </span>
                        </div>
                        
                        <div className="flex items-center">
                          <MapPin className="h-5 w-5 mr-2" />
                          <span className="truncate max-w-40">
                            {report.location?.address || 'Adresse non spécifiée'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <div className="flex items-center text-gray-500">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span>
                            {new Date(report.createdAt).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: '2-digit'
                            })}
                          </span>
                        </div>
                        
                        <Link 
                          to={`/reports/${report._id}`}
                          className="flex items-center text-custom-blue hover:text-custom-blue-dark text-sm font-medium ml-2"
                        >
                          <Eye className="h-5 w-5 mr-2" />
                          Détails
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Version grille ultra-compacte */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sortedReports.map((report) => (
              <div key={report._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden min-h-[300px]">
                {/* Image */}
                {report.imageUrl && (
                  <div 
                    className="h-48 w-full overflow-hidden cursor-pointer hover:opacity-90 transition-opacity duration-200 relative group"
                    onClick={() => openImageModal(report.imageUrl, report)}
                  >
                    <img
                      src={report.imageUrl}
                      alt="Signalement"
                      className="w-full h-full object-cover"
                    />
                    {/* Overlay avec icône de zoom */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                      <ZoomIn className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    </div>
                  </div>
                )}

                <div className="p-4">
                  {/* En-tête compact */}
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${getStatusColor(report.status)}`}>
                      {getStatusText(report.status)}
                    </span>
                    <span className="text-sm text-gray-500 font-mono">
                      #{report._id.slice(-4)}
                    </span>
                  </div>

                  {/* Description très courte */}
                  <p className="text-gray-900 text-base mb-3 line-clamp-2">
                    {report.description}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center justify-end mb-2">
                    <div className="flex space-x-1">
                      <Link 
                        to={`/reports/${report._id}`}
                        className="text-primary-600 hover:text-primary-700 text-xs font-medium flex items-center space-x-1"
                        title="Commenter"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Commenter</span>
                      </Link>
                      <Link 
                        to={`/reports/${report._id}`}
                        className="text-custom-blue hover:text-custom-blue-dark text-xs font-medium"
                        title="Voir détails"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>

                  {/* Informations minimales */}
                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-2" />
                      <span className="truncate">
                        {report.reporter?.firstName && report.reporter?.lastName 
                          ? `${report.reporter.firstName} ${report.reporter.lastName}`
                          : report.user?.username || 'Anonyme'
                        }
                      </span>
                    </div>
                    
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span className="truncate">
                        {report.location?.address || 'Adresse non spécifiée'}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-gray-500">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span>
                        {new Date(report.createdAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Message si aucun signalement */}
        {sortedReports.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <MapPin className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun signalement trouvé</h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all' 
                ? 'Aucun signalement ne correspond à vos critères de recherche.'
                : 'Aucun signalement n\'a encore été créé.'
              }
            </p>
          </div>
        )}
      </div>

      {/* Modal d'image */}
      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={closeImageModal}
        >
          <div 
            className="relative max-w-6xl max-h-[90vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Bouton de fermeture */}
            <button
              onClick={closeImageModal}
              className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition-all duration-200"
            >
              <X className="h-6 w-6" />
            </button>
            
            {/* Image en grand */}
            <div className="bg-white rounded-lg overflow-hidden shadow-2xl">
              <img
                src={selectedImage.url}
                alt="Signalement en détail"
                className="w-full h-auto max-h-[80vh] object-contain"
              />
              
              {/* Informations du signalement */}
              <div className="p-6 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    Détails du signalement
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedImage.report.status)}`}>
                    {getStatusText(selectedImage.report.status)}
                  </span>
                </div>
                
                <p className="text-gray-700 mb-4 text-lg">
                  {selectedImage.report.description}
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    <span>
                      {selectedImage.report.reporter?.firstName && selectedImage.report.reporter?.lastName 
                        ? `${selectedImage.report.reporter.firstName} ${selectedImage.report.reporter.lastName}`
                        : selectedImage.report.user?.username || 'Anonyme'
                      }
                    </span>
                  </div>
                  
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{selectedImage.report.location?.address || 'Adresse non spécifiée'}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>
                      {formatDistanceToNow(new Date(selectedImage.report.createdAt), { addSuffix: true, locale: fr })}
                    </span>
                  </div>
                  
                  <div className="flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    <span className="capitalize">{selectedImage.report.category || 'Non spécifié'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsList;



