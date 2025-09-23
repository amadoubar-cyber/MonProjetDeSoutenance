import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Camera, MapPin, AlertTriangle, Upload, X, Eye, Link as LinkIcon } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import { reportWaste, getReports } from '../services/api';
import api from '../services/api';
import Notification from '../components/Notification';
import useNotification from '../hooks/useNotification';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const ReportWaste = () => {
  const [position, setPosition] = useState([11.3167, -12.2833]); // Labé, Guinée par défaut
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [similarReports, setSimilarReports] = useState([]);
  const [showSimilarReports, setShowSimilarReports] = useState(false);
  
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();
  const { notification, showSuccess, showError, hideNotification } = useNotification();
  const location = useLocation();

  // Gestion des paramètres URL (depuis la carte interactive) et géolocalisation
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const address = searchParams.get('address');

    if (lat && lng) {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      
      if (!isNaN(latitude) && !isNaN(longitude)) {
        setPosition([latitude, longitude]);
        setValue('latitude', latitude);
        setValue('longitude', longitude);
        setLocationError(null);
        
        if (address) {
          setValue('address', address);
        }
        
        // Afficher un message de succès
        showSuccess('Localisation pré-remplie depuis la carte interactive !');
        
        // Nettoyer l'URL après avoir utilisé les paramètres
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
    } else {
      // Géolocalisation automatique si pas de paramètres URL
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            setPosition([lat, lng]);
            setValue('latitude', lat);
            setValue('longitude', lng);
            setLocationError(null);
          },
          (error) => {
            // Gestion silencieuse des erreurs de géolocalisation
            setLocationError('Impossible d\'obtenir votre position. Veuillez cliquer sur la carte pour sélectionner Labé ou votre emplacement exact.');
            // Garder Labé comme position par défaut
            setValue('latitude', 11.3167);
            setValue('longitude', -12.2833);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
          }
        );
      } else {
        setLocationError('Géolocalisation non supportée. Veuillez cliquer sur la carte pour sélectionner Labé ou votre emplacement exact.');
        setValue('latitude', 11.3167);
        setValue('longitude', -12.2833);
      }
    }
  }, [setValue, location.search, showSuccess]);

  // Fonction pour détecter les signalements similaires
  const checkSimilarReports = async (lat, lng, category) => {
    try {
      const response = await getReports();
      const allReports = response.data.reports || [];
      
      const similar = allReports
        .filter(report => 
          report.category === category &&
          !report.isDuplicate
        )
        .map(report => ({
          ...report,
          distance: calculateDistance(lat, lng, report.location.coordinates.lat, report.location.coordinates.lng)
        }))
        .filter(report => report.distance <= 0.5) // Dans un rayon de 500m
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 3); // Limiter à 3 signalements similaires

      setSimilarReports(similar);
      setShowSimilarReports(similar.length > 0);
    } catch (error) {
      console.error('Erreur lors de la recherche de signalements similaires:', error);
    }
  };

  // Fonction pour calculer la distance entre deux points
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

  // Gestion de l'upload d'image
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB max
        showError('L\'image doit faire moins de 5MB');
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Plus besoin de mutation React Query, on utilise fetch directement

  const onSubmit = async (data) => {
    if (!selectedImage) {
      showError('Veuillez ajouter une photo pour documenter le problème');
      return;
    }

    // Validation côté client
    if (!data.description || data.description.trim().length === 0) {
      showError('La description est requise');
      return;
    }

    if (!data.category) {
      showError('Veuillez sélectionner une catégorie');
      return;
    }

    // Vérifier l'authentification
    const token = localStorage.getItem('token');
    if (!token) {
      showError('Vous devez être connecté pour créer un signalement');
      return;
    }

    // Vérifier les coordonnées
    const lat = parseFloat(data.latitude);
    const lng = parseFloat(data.longitude);
    
    if (isNaN(lat) || isNaN(lng)) {
      showError('Coordonnées invalides. Veuillez cliquer sur la carte pour sélectionner un emplacement.');
      return;
    }

    // Vérifier les signalements similaires
    await checkSimilarReports(lat, lng, data.category);
    
    if (similarReports.length > 0) {
      // Afficher un avertissement mais permettre la soumission
      showError(`Attention: ${similarReports.length} signalement(s) similaire(s) trouvé(s) dans un rayon de 500m. Vérifiez s'il ne s'agit pas d'un doublon.`);
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('description', data.description.trim());
    formData.append('category', data.category);
    formData.append('location.address', data.address || 'Labé, Guinée');
    
    formData.append('location.coordinates.lat', lat.toString());
    formData.append('location.coordinates.lng', lng.toString());
    
    // Ajouter l'image seulement si elle existe
    if (selectedImage) {
      formData.append('images', selectedImage);
    }

    // Debug: Afficher les données du formulaire
    console.log('Données du formulaire:', {
      description: data.description.trim(),
      category: data.category,
      address: data.address || 'Labé, Guinée',
      latitude: lat,
      longitude: lng,
      hasImage: !!selectedImage
    });

    // Debug: Afficher le contenu du FormData
    console.log('FormData contents:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }

    try {
      // Utiliser axios avec la configuration correcte pour FormData
      const response = await api.post('/reports', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      
      queryClient.invalidateQueries('reports');
      reset();
      setSelectedImage(null);
      setImagePreview(null);
      showSuccess('Signalement créé avec succès ! Votre signalement a été enregistré et sera traité par nos équipes.');
    } catch (error) {
      console.error('Erreur détaillée:', error.response?.data || error.message);
      console.error('Status:', error.response?.status);
      console.error('Headers:', error.response?.headers);
      
      let errorMessage = 'Erreur lors de la création du signalement';
      
      if (error.response?.data) {
        if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
        if (error.response.data.details) {
          errorMessage += ` - Détails: ${JSON.stringify(error.response.data.details)}`;
        }
        if (error.response.data.errors && error.response.data.errors.length > 0) {
          errorMessage += ` - Erreurs: ${error.response.data.errors.map(e => e.msg).join(', ')}`;
        }
      } else if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      
      showError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Composant pour gérer les clics sur la carte
  const MapClickHandler = () => {
    useMapEvents({
      click: (e) => {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        setValue('latitude', lat);
        setValue('longitude', lng);
        setLocationError(null);
      }
    });
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-4 px-4">
      <div className="max-w-md sm:max-w-lg md:max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-xl p-4 sm:p-6 border-4 border-gradient-to-r from-blue-400 via-purple-400 to-green-400 relative overflow-hidden">
          {/* Bordure décorative */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-400 to-green-400 rounded-xl p-1">
            <div className="bg-white rounded-lg h-full w-full"></div>
          </div>
          <div className="relative z-10">
          <div className="flex items-center mb-6">
            <div className="bg-gradient-to-r from-red-500 to-orange-500 p-2 rounded-lg mr-3">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 font-heading">Signaler un problème de déchets</h1>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Adresse - Seul champ obligatoire */}
            <div>
              <label className="block text-base font-medium text-gray-700 mb-2 font-body">
                <span className="flex items-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  Adresse *
                </span>
              </label>
              <input
                {...register('address', { required: 'L\'adresse est requise' })}
                type="text"
                className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base font-body transition-colors"
                placeholder="Ex: Quartier Centre, Labé, Guinée"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-red-500 font-body">{errors.address.message}</p>
              )}
            </div>

            {/* Description et Catégorie en grille */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  <span className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Description du problème
                  </span>
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm font-body transition-colors"
                  placeholder="Décrivez le problème observé (optionnel)"
                />
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  <span className="flex items-center">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    Catégorie
                  </span>
                </label>
                <select
                  {...register('category', { required: 'La catégorie est requise' })}
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm font-body transition-colors"
                >
                  <option value="">Sélectionnez une catégorie</option>
                  <option value="ordures_non_ramassees">Ordures non ramassées</option>
                  <option value="depotoir_sauvage">Dépotoir sauvage</option>
                  <option value="conteneur_plein">Conteneur plein</option>
                  <option value="conteneur_casse">Conteneur cassé</option>
                  <option value="dechets_dangereux">Déchets dangereux</option>
                  <option value="autre">Autre</option>
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
              </div>
            </div>

            {/* Carte interactive et Upload d'image en grille */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Carte interactive */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  <span className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    Localisation
                  </span>
                </label>
                <div className="h-64 w-full border-2 border-blue-200 rounded-lg overflow-hidden shadow-sm">
                  <MapContainer
                    center={position}
                    zoom={12}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <Marker position={position}>
                      <Popup>
                        Position sélectionnée<br />
                        Lat: {position[0].toFixed(6)}, Lng: {position[1].toFixed(6)}
                      </Popup>
                    </Marker>
                    <MapClickHandler />
                  </MapContainer>
                </div>
                {locationError && (
                  <p className="mt-1 text-xs text-red-500 font-body">{locationError}</p>
                )}
                <p className="mt-1 text-xs text-gray-500 font-body">
                  Cliquez sur la carte pour sélectionner l'emplacement
                </p>
              </div>

              {/* Upload d'image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  <span className="flex items-center">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    Photo du problème
                  </span>
                </label>
                <div className="h-64">
                  {!imagePreview ? (
                    <div className="border-2 border-dashed border-orange-300 rounded-lg p-3 text-center hover:border-orange-400 transition-colors h-full flex flex-col justify-center bg-orange-50">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="cursor-pointer flex flex-col items-center"
                      >
                        <Camera className="h-5 w-5 text-orange-500 mb-1" />
                        <span className="text-xs text-orange-700 font-body">
                          Ajouter une photo
                        </span>
                        <span className="text-xs text-orange-600 font-body">
                          JPG, PNG (max 5MB)
                        </span>
                      </label>
                    </div>
                  ) : (
                    <div className="relative h-full">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-lg"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex justify-between items-center pt-6 border-t-2 border-gradient-to-r from-blue-200 to-green-200">
              <div className="text-xs text-gray-500 font-body flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                * Champs obligatoires
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setSelectedImage(null);
                    setImagePreview(null);
                  }}
                  className="px-6 py-2 text-sm text-gray-600 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg hover:from-gray-200 hover:to-gray-300 transition-all duration-200 font-body border border-gray-300 shadow-sm"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-lg hover:from-blue-600 hover:to-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center text-sm font-body shadow-lg hover:shadow-xl"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Envoi...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Envoyer
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
          </div>
        </div>
      </div>

      {/* Signalements similaires */}
      {showSimilarReports && similarReports.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <AlertTriangle className="h-5 w-5 text-orange-500 mr-2" />
                  Signalements similaires détectés
                </h3>
                <button
                  onClick={() => setShowSimilarReports(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <p className="text-sm text-gray-600 mb-4">
                {similarReports.length} signalement(s) similaire(s) trouvé(s) dans un rayon de 500m. 
                Vérifiez s'il ne s'agit pas d'un doublon avant de continuer.
              </p>
              
              <div className="space-y-3">
                {similarReports.map((report) => (
                  <div key={report._id} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                            {report.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {Math.round(report.distance * 1000)}m
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                          {report.description}
                        </p>
                        
                        <div className="flex items-center text-xs text-gray-500">
                          <MapPin className="h-3 w-3 mr-1" />
                          <span>{report.location.address}</span>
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
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowSimilarReports(false)}
                  className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors duration-200"
                >
                  Annuler
                </button>
                <button
                  onClick={() => {
                    setShowSimilarReports(false);
                    // Continuer avec la soumission
                  }}
                  className="px-4 py-2 text-sm bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors duration-200"
                >
                  Continuer quand même
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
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

export default ReportWaste;



