import React from 'react';
import { BookOpen, Heart, MessageCircle } from 'lucide-react';

const AwarenessArticlesSimple = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Articles de Sensibilisation
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Découvrez des articles et conseils pour contribuer à un environnement plus propre
          </p>
        </div>

        {/* Contenu principal */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Article 1 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Le Tri Sélectif
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Apprenez les bases du tri sélectif pour réduire votre impact environnemental.
            </p>
            <div className="text-green-600 text-sm font-medium">
              Lire l'article →
            </div>
          </div>

          {/* Article 2 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Réduction des Déchets
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Des conseils pratiques pour réduire la quantité de déchets que vous produisez.
            </p>
            <div className="text-blue-600 text-sm font-medium">
              Lire l'article →
            </div>
          </div>

          {/* Article 3 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Économie Circulaire
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Découvrez comment participer à l'économie circulaire dans votre quotidien.
            </p>
            <div className="text-purple-600 text-sm font-medium">
              Lire l'article →
            </div>
          </div>
        </div>

        {/* Section d'information */}
        <div className="mt-12 bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Sensibilisation à la Propreté
            </h2>
            <p className="text-gray-600 mb-6 max-w-3xl mx-auto">
              Notre mission est de sensibiliser les citoyens de Labé aux bonnes pratiques 
              de gestion des déchets. Chaque petit geste compte pour préserver notre environnement.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">♻️</div>
                <h3 className="font-semibold text-gray-900 mb-1">Recycler</h3>
                <p className="text-sm text-gray-600">Donnez une seconde vie à vos objets</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">🚫</div>
                <h3 className="font-semibold text-gray-900 mb-1">Éviter</h3>
                <p className="text-sm text-gray-600">Les dépôts sauvages</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">🌱</div>
                <h3 className="font-semibold text-gray-900 mb-1">Réduire</h3>
                <p className="text-sm text-gray-600">Votre production de déchets</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AwarenessArticlesSimple;










