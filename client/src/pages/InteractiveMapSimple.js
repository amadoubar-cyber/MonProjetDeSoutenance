import React from 'react';
import { MapPin, AlertTriangle } from 'lucide-react';

const InteractiveMapSimple = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Carte Interactive
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Visualisez tous les signalements et zones de collecte sur une carte interactive de Labé
          </p>
        </div>

        {/* Contenu principal */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Carte Interactive
            </h2>
            <p className="text-gray-600 mb-6">
              Cette page affichera une carte interactive avec tous les signalements de déchets.
            </p>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                <strong>Fonctionnalités :</strong>
              </p>
              <ul className="text-blue-700 text-sm mt-2 space-y-1">
                <li>• Visualisation des signalements en temps réel</li>
                <li>• Filtrage par type de déchet</li>
                <li>• Géolocalisation précise</li>
                <li>• Informations détaillées sur chaque signalement</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveMapSimple;










