import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Icon } from 'leaflet';
import { MapPin, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getReports } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';



// Configuration des icônes personnalisées
const createCustomIcon = (color) => new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path fill="${color}" stroke="#fff" stroke-width="2" d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z"/>
      <circle fill="#fff" cx="12.5" cy="12.5" r="6"/>
    </svg>
  `)}`,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -41]
});

const MapEvents = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    }
  });
  return null;
};

const InteractiveMap = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState([11.3167, -12.2833]); // Labé, Guinée par défaut
  const [zoom, setZoom] = useState(12);
  const [filter, setFilter] = useState('all');
  const [showReportForm, setShowReportForm] = useState(false);
  const [clickedLocation, setClickedLocation] = useState(null);

  useEffect(() => {
    loadReports();
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
          setZoom(15);
        },
        (error) => {
          // Gestion silencieuse des erreurs de géolocalisation
          // Garder Labé comme position par défaut si la géolocalisation échoue
          setMapCenter([11.3167, -12.2833]);
          setZoom(12);
          
          // Afficher un message informatif si la géolocalisation est bloquée
          if (error.code === error.PERMISSION_DENIED) {
            console.log('Géolocalisation bloquée. Utilisation de Labé comme position par défaut.');
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    } else {
      // Garder Labé comme position par défaut si la géolocalisation n'est pas supportée
      setMapCenter([11.3167, -12.2833]);
      setZoom(12);
    }
  };

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await getReports();
      // L'API retourne { reports: [...] }, donc on extrait reports
      const reportsData = response.data?.reports || [];
      // Filtrer pour ne garder que les signalements actifs (non résolus)
      const activeReports = Array.isArray(reportsData) 
        ? reportsData.filter(report => report.status !== 'resolved')
        : [];
      setReports(activeReports);
    } catch (error) {
      console.error('Erreur lors du chargement des signalements:', error);
      // En cas d'erreur, initialiser avec un tableau vide
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMapClick = (latlng) => {
    setClickedLocation(latlng);
    setShowReportForm(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'in_progress': return '#3b82f6';
      case 'resolved': return '#10b981';
      case 'rejected': return '#ef4444';
      default: return '#6b7280';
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

  const filteredReports = (reports || []).filter(report => {
    if (filter === 'all') return true;
    return report.status === filter;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-2 sm:px-4 py-4">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="py-3 sm:py-4">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Carte Interactive</h1>
            <p className="mt-2 sm:mt-3 text-base sm:text-lg text-gray-600">
              Visualisez les signalements de déchets et les zones de collecte
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Filtres et contrôles */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-2">
              <h2 className="text-sm font-semibold text-gray-900 mb-2">Filtres</h2>
              
              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Statut des signalements
                  </label>
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500"
                  >
                    <option value="all">Tous</option>
                    <option value="pending">En attente</option>
                    <option value="in_progress">En cours</option>
                    <option value="resolved">Résolu</option>
                    <option value="rejected">Rejeté</option>
                  </select>
                </div>

                <div className="pt-2 border-t">
                  <h3 className="text-xs font-medium text-gray-700 mb-1">Légende</h3>
                  <div className="space-y-0.5">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></div>
                      <span className="text-xs text-gray-600">En attente</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-1"></div>
                      <span className="text-xs text-gray-600">En cours</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                      <span className="text-xs text-gray-600">Résolu</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                      <span className="text-xs text-gray-600">Rejeté</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <button
                    onClick={getCurrentLocation}
                    className="w-full bg-primary-600 text-white px-2 py-1 text-xs rounded-md hover:bg-primary-700 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  >
                    <MapPin className="h-3 w-3 inline mr-1" />
                    Ma position
                  </button>
                </div>
              </div>
            </div>

            {/* Statistiques */}
            <div className="bg-white rounded-lg shadow p-4 mt-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Statistiques</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total signalements</span>
                  <span className="text-sm font-medium">{(reports || []).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">En attente</span>
                  <span className="text-sm font-medium">
                    {(reports || []).filter(r => r.status === 'pending').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Résolus</span>
                  <span className="text-sm font-medium">
                    {(reports || []).filter(r => r.status === 'resolved').length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Carte */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div style={{ height: '500px', position: 'relative', zIndex: 1 }}>
                <MapContainer
                  center={mapCenter}
                  zoom={zoom}
                  style={{ height: '100%', width: '100%', position: 'relative', zIndex: 1 }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  
                  <MapEvents onMapClick={handleMapClick} />
                  
                  {filteredReports.map((report) => {
                    // Vérifier que les coordonnées existent
                    if (!report.location?.coordinates?.lat || !report.location?.coordinates?.lng) {
                      return null;
                    }
                    
                    return (
                    <Marker
                      key={report._id}
                      position={[report.location.coordinates.lat, report.location.coordinates.lng]}
                      icon={createCustomIcon(getStatusColor(report.status))}
                      eventHandlers={{
                        click: () => console.log('Report clicked:', report.title)
                      }}
                    >
                      <Popup>
                        <div className="p-4 min-w-64">
                          <h3 className="font-semibold text-gray-900 mb-3 text-base">
                            {report.title}
                          </h3>
                          <p className="text-base text-gray-600 mb-3">
                            {report.description}
                          </p>
                          <div className="flex items-center mb-3">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                              report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              report.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              report.status === 'resolved' ? 'bg-green-100 text-green-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {getStatusText(report.status)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">
                            {format(new Date(report.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                          </p>
                        </div>
                      </Popup>
                    </Marker>
                    );
                  })}
                </MapContainer>
              </div>
            </div>

            {/* Instructions */}
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
                <div>
                  <h3 className="text-sm font-medium text-blue-800">
                    Comment utiliser la carte
                  </h3>
                  <p className="mt-2 text-sm text-blue-700">
                    Cliquez sur la carte pour signaler un nouveau problème de déchets à cet endroit. 
                    Les marqueurs colorés indiquent les signalements existants selon leur statut.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de signalement rapide */}
      {showReportForm && clickedLocation && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-[9999] p-4 pt-16"
          onClick={() => {
            setShowReportForm(false);
            setClickedLocation(null);
          }}
        >
          <div 
            className="bg-white rounded-lg p-6 max-w-md w-full shadow-2xl transform transition-all relative max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setShowReportForm(false);
                setClickedLocation(null);
              }}
              className="absolute top-3 right-3 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 rounded-full p-1.5 transition-all duration-200 shadow-sm hover:shadow-md z-10"
              title="Fermer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="flex items-center mb-4 pr-8">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-gray-900">
                Signaler un problème de déchets
            </h2>
            </div>

            <form className="space-y-4">
              {/* Adresse */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                  Adresse *
                </label>
                <input
                  type="text"
                  placeholder="Ex: Quartier Centre, Labé, Guinée"
                  className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  required
                />
                <p className="text-red-500 text-xs mt-1">L'adresse est requise</p>
              </div>

              {/* Description */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Description du problème
                </label>
                <textarea
                  placeholder="Décrivez le problème observé (optionnel)"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                />
              </div>

              {/* Catégorie */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  Catégorie
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm">
                  <option value="">Sélectionnez une catégorie</option>
                  <option value="dechets-menagers">Déchets ménagers</option>
                  <option value="dechets-plastiques">Déchets plastiques</option>
                  <option value="dechets-verre">Déchets de verre</option>
                  <option value="dechets-papier">Déchets de papier</option>
                  <option value="dechets-organiques">Déchets organiques</option>
                  <option value="dechets-dangeroux">Déchets dangereux</option>
                  <option value="autre">Autre</option>
                </select>
              </div>

              {/* Localisation */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Localisation
                </label>
                <div className="border border-gray-300 rounded-md overflow-hidden" style={{ height: '150px' }}>
                  <div className="relative w-full h-full bg-gray-100 flex items-center justify-center">
                    <div className="text-center">
                      <div className="flex space-x-2 mb-2">
                        <button className="w-6 h-6 bg-white border border-gray-300 rounded flex items-center justify-center text-xs font-bold">+</button>
                        <button className="w-6 h-6 bg-white border border-gray-300 rounded flex items-center justify-center text-xs font-bold">−</button>
                      </div>
                      <p className="text-xs text-gray-500">Leaflet | © OpenStreetMap contributors</p>
                    </div>
                  </div>
                </div>
                <p className="text-red-500 text-xs mt-1">
                  Impossible d'obtenir votre position. Veuillez cliquer sur la carte pour sélectionner Labé ou votre emplacement exact.
                </p>
                <p className="text-gray-600 text-xs mt-1">
                  Cliquez sur la carte pour sélectionner l'emplacement
                </p>
              </div>

              {/* Photo */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Photo du problème
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center hover:border-blue-400 transition-colors">
                  <button className="text-blue-600 text-sm font-medium">
                    Ajouter une photo
                  </button>
                  <p className="text-xs text-gray-500 mt-1">JPG, PNG (max 5MB)</p>
                </div>
              </div>

              {/* Champs obligatoires */}
              <div className="flex items-center text-xs text-gray-500">
                <span className="text-red-500 mr-1">*</span>
                Champs obligatoires
              </div>
            </form>

            {/* Boutons d'action */}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowReportForm(false);
                  setClickedLocation(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setShowReportForm(false);
                  setClickedLocation(null);
                  // Ici vous pouvez ajouter la logique de soumission
                  alert('Signalement créé avec succès !');
                }}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                Créer un signalement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveMap;


