import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Camera, MapPin, AlertTriangle, Upload, X } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import { reportWaste } from '../services/api';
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
  
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();
  const { notification, showSuccess, showError, hideNotification } = useNotification();

  // Géolocalisation automatique
  useEffect(() => {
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
          // Ne pas afficher l'erreur en console si l'utilisateur a refusé la géolocalisation
          if (error.code !== error.PERMISSION_DENIED) {
            console.log('Erreur géolocalisation:', error);
          }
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
  }, [setValue]);

  // Gestion de l'upload d'image
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB max
        alert('L\'image doit faire moins de 5MB');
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

    // Vérifier l'authentification
    const token = localStorage.getItem('token');
    if (!token) {
      showError('Vous devez être connecté pour créer un signalement');
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('description', data.description);
    formData.append('category', data.category || 'autre');
    formData.append('location.address', data.address || 'Labé, Guinée');
    
    // Vérifier que les coordonnées sont valides
    const lat = parseFloat(data.latitude);
    const lng = parseFloat(data.longitude);
    
    if (isNaN(lat) || isNaN(lng)) {
      showError('Coordonnées invalides. Veuillez cliquer sur la carte pour sélectionner un emplacement.');
      setIsSubmitting(false);
      return;
    }
    
    formData.append('location.coordinates.lat', lat);
    formData.append('location.coordinates.lng', lng);
    formData.append('images', selectedImage);

    // Debug: Afficher les données du formulaire
    console.log('Données du formulaire:', {
      description: data.description,
      category: data.category,
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude
    });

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
      showError('Erreur lors de la création du signalement: ' + (error.response?.data?.message || error.message));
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
                  {...register('category')}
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



