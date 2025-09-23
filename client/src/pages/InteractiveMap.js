import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Icon } from 'leaflet';
import { MapPin, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getReports } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import useNotification from '../hooks/useNotification';
import Notification from '../components/Notification';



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
  const [locationDetails, setLocationDetails] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  
  // Hook pour les notifications
  const { notification, showSuccess, showError, hideNotification } = useNotification();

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

  // Fonction pour obtenir l'adresse à partir des coordonnées (géocodage inverse)
  const getAddressFromCoordinates = async (lat, lng) => {
    setLoadingLocation(true);
    try {
      // Utiliser l'API de géocodage inverse d'OpenStreetMap (Nominatim)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.display_name) {
        // Extraire les informations utiles de l'adresse
        const address = data.display_name;
        const components = data.address || {};
        
        return {
          fullAddress: address,
          street: components.road || components.pedestrian || '',
          neighborhood: components.neighbourhood || components.suburb || '',
          city: components.city || components.town || components.village || 'Labé',
          region: components.state || components.region || 'Guinée',
          country: components.country || 'Guinée',
          postalCode: components.postcode || '',
          formatted: `${components.road || ''}, ${components.city || components.town || 'Labé'}, ${components.country || 'Guinée'}`
        };
      }
      
      return {
        fullAddress: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        street: '',
        neighborhood: '',
        city: 'Labé',
        region: 'Guinée',
        country: 'Guinée',
        postalCode: '',
        formatted: `Labé, Guinée (${lat.toFixed(6)}, ${lng.toFixed(6)})`
      };
    } catch (error) {
      console.error('Erreur lors du géocodage inverse:', error);
      return {
        fullAddress: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        street: '',
        neighborhood: '',
        city: 'Labé',
        region: 'Guinée',
        country: 'Guinée',
        postalCode: '',
        formatted: `Labé, Guinée (${lat.toFixed(6)}, ${lng.toFixed(6)})`
      };
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleMapClick = async (latlng) => {
    setClickedLocation(latlng);
    
    // Obtenir les détails de l'adresse
    const details = await getAddressFromCoordinates(latlng.lat, latlng.lng);
    setLocationDetails(details);
    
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
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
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

      {/* Modal d'informations de localisation */}
      {showReportForm && clickedLocation && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-[9999] p-4 pt-16"
          onClick={() => {
            setShowReportForm(false);
            setClickedLocation(null);
            setLocationDetails(null);
          }}
        >
          <div 
            className="bg-white rounded-lg p-6 max-w-lg w-full shadow-2xl transform transition-all relative max-h-[80vh] overflow-y-auto animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setShowReportForm(false);
                setClickedLocation(null);
                setLocationDetails(null);
              }}
              className="absolute top-3 right-3 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 rounded-full p-1.5 transition-all duration-200 shadow-sm hover:shadow-md z-10 hover:scale-105"
              title="Fermer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="flex items-center mb-4 pr-8">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-3 shadow-lg">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                📍 Détails de l'emplacement
              </h2>
            </div>

            {loadingLocation ? (
              <div className="flex items-center justify-center py-8">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                  <span className="text-gray-600 font-medium">Recherche de l'adresse...</span>
                </div>
              </div>
            ) : locationDetails ? (
              <div className="space-y-6">
                {/* Informations principales */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                    📍 Adresse détectée
                  </h3>
                  <p className="text-blue-800 font-medium text-sm leading-relaxed">
                    {locationDetails.formatted}
                  </p>
                </div>

                {/* Détails de l'adresse */}
                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      🏠 Informations détaillées
                    </h4>
                    <div className="space-y-2 text-sm">
                      {locationDetails.street && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Rue/Route:</span>
                          <span className="text-gray-900 font-medium">{locationDetails.street}</span>
                        </div>
                      )}
                      {locationDetails.neighborhood && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Quartier:</span>
                          <span className="text-gray-900 font-medium">{locationDetails.neighborhood}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ville:</span>
                        <span className="text-gray-900 font-medium">{locationDetails.city}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Région:</span>
                        <span className="text-gray-900 font-medium">{locationDetails.region}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Pays:</span>
                        <span className="text-gray-900 font-medium">{locationDetails.country}</span>
                      </div>
                    </div>
                  </div>

                  {/* Coordonnées */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                      📊 Coordonnées GPS
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600 block">Latitude:</span>
                        <span className="text-gray-900 font-mono font-medium">{clickedLocation.lat.toFixed(6)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 block">Longitude:</span>
                        <span className="text-gray-900 font-mono font-medium">{clickedLocation.lng.toFixed(6)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Adresse complète */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                      📝 Adresse complète
                    </h4>
                    <p className="text-gray-800 text-sm leading-relaxed bg-white p-3 rounded border">
                      {locationDetails.fullAddress}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    onClick={() => {
                      // Rediriger vers le formulaire de signalement avec les données pré-remplies
                      const params = new URLSearchParams({
                        lat: clickedLocation.lat,
                        lng: clickedLocation.lng,
                        address: locationDetails.formatted
                      });
                      window.location.href = `/reports/create?${params.toString()}`;
                    }}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl hover:shadow-green-500/25"
                  >
                    <AlertTriangle className="w-5 h-5 mr-2 inline" />
                    Signaler un problème
                  </button>
                  <button
                    onClick={() => {
                      // Copier les coordonnées dans le presse-papier
                      navigator.clipboard.writeText(`${clickedLocation.lat}, ${clickedLocation.lng}`);
                      showSuccess('Coordonnées copiées dans le presse-papier !');
                    }}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl hover:shadow-blue-500/25"
                  >
                    📋 Copier les coordonnées
                  </button>
                </div>

                {/* Lien vers Google Maps */}
                <div className="text-center pt-2">
                  <a
                    href={`https://www.google.com/maps?q=${clickedLocation.lat},${clickedLocation.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
                  >
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    Voir sur Google Maps
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-500 mb-4">
                  <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Impossible de charger les détails de l'emplacement</p>
                </div>
                <div className="bg-gray-100 rounded-lg p-4">
                  <p className="text-sm text-gray-600">
                    <strong>Coordonnées:</strong> {clickedLocation.lat.toFixed(6)}, {clickedLocation.lng.toFixed(6)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveMap;


