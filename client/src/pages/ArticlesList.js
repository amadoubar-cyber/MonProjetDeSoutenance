import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import api from '../services/api';

const ArticlesList = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = [
    { value: '', label: 'Toutes les catégories' },
    { value: 'tri_selectif', label: 'Tri sélectif' },
    { value: 'recyclage', label: 'Recyclage' },
    { value: 'compostage', label: 'Compostage' },
    { value: 'reduction_dechets', label: 'Réduction des déchets' },
    { value: 'environnement', label: 'Environnement' },
    { value: 'reglementation', label: 'Réglementation' },
    { value: 'conseils_pratiques', label: 'Conseils pratiques' },
    { value: 'actualites', label: 'Actualités' }
  ];

  useEffect(() => {
    loadArticles();
  }, [selectedCategory]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadArticles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (selectedCategory) {
        params.append('category', selectedCategory);
      }
      params.append('limit', '20');
      
      const response = await api.get(`/articles?${params.toString()}`);
      console.log('📚 Articles reçus:', response.data);
      console.log('📚 Nombre d\'articles:', response.data.articles?.length || 0);
      setArticles(response.data.articles || []);
    } catch (error) {
      console.error('Erreur lors du chargement des articles:', error);
      setError('Erreur lors du chargement des articles');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryLabel = (category) => {
    return categories.find(cat => cat.value === category)?.label || category;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des articles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Erreur</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadArticles}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Articles de Sensibilisation
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Découvrez nos articles pour mieux comprendre la gestion des déchets et l'impact environnemental
          </p>
        </div>

        {/* Filtres */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtrer par catégorie</h2>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Articles Grid */}
        {articles.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun article trouvé</h3>
            <p className="text-gray-600">
              {selectedCategory 
                ? `Aucun article dans la catégorie "${getCategoryLabel(selectedCategory)}"`
                : "Aucun article disponible pour le moment"
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <article key={article._id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
                {/* Image */}
                {article.featuredImage && (
                  <div className="aspect-w-16 aspect-h-9">
                    <img
                      src={`http://localhost:5000/${article.featuredImage.path}`}
                      alt={article.title}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                )}
                
                {/* Content */}
                <div className="p-6">
                  {/* Category Badge */}
                  <div className="mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                      {getCategoryLabel(article.category)}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2">
                    {article.title}
                  </h3>

                  {/* Content */}
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {article.content}
                  </p>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center mr-2">
                        <span className="text-xs font-medium text-gray-700">
                          {article.author?.firstName?.charAt(0)}{article.author?.lastName?.charAt(0)}
                        </span>
                      </div>
                      <span>{article.author?.firstName} {article.author?.lastName}</span>
                    </div>
                    <time>
                      {formatDistanceToNow(new Date(article.publishedAt || article.createdAt), { 
                        addSuffix: true, 
                        locale: fr 
                      })}
                    </time>
                  </div>

                  {/* Featured Badge */}
                  {article.isFeatured && (
                    <div className="mt-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        ⭐ Article mis en avant
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {articles.length > 0 && (
          <div className="text-center mt-12">
            <button
              onClick={loadArticles}
              className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition-colors duration-200 font-medium"
            >
              Charger plus d'articles
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticlesList;
