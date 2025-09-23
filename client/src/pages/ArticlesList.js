import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Eye, 
  Heart, 
  MessageCircle,
  BookOpen,
  TrendingUp,
  Star,
  Tag,
  Clock,
  ArrowRight,
  Grid,
  List,
  SortAsc,
  SortDesc,
  RefreshCw
} from 'lucide-react';
import api from '../services/api';
import useNotification from '../hooks/useNotification';
import Notification from '../components/Notification';

const ArticlesList = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [featuredArticles, setFeaturedArticles] = useState([]);
  
  // Hook pour les notifications
  const { notification, showSuccess, showError, hideNotification } = useNotification();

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
  }, [selectedCategory, searchTerm, sortBy, currentPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadArticles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (selectedCategory) {
        params.append('category', selectedCategory);
      }
      if (searchTerm) {
        params.append('search', searchTerm);
      }
      params.append('sort', sortBy);
      params.append('page', currentPage);
      params.append('limit', '12');
      
      const response = await api.get(`/articles?${params.toString()}`);
      console.log('📚 Articles reçus:', response.data);
      console.log('📚 Nombre d\'articles:', response.data.articles?.length || 0);
      setArticles(response.data.articles || []);
      setTotalPages(response.data.totalPages || 1);
      
      // Charger les articles mis en avant
      loadFeaturedArticles();
    } catch (error) {
      console.error('Erreur lors du chargement des articles:', error);
      setError('Erreur lors du chargement des articles');
      showError('Erreur lors du chargement des articles');
    } finally {
      setLoading(false);
    }
  };

  const loadFeaturedArticles = async () => {
    try {
      const response = await api.get('/articles/featured');
      setFeaturedArticles(response.data.articles || []);
    } catch (error) {
      console.error('Erreur lors du chargement des articles mis en avant:', error);
    }
  };

  const getCategoryLabel = (category) => {
    return categories.find(cat => cat.value === category)?.label || category;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'tri_selectif': 'bg-green-100 text-green-800',
      'recyclage': 'bg-blue-100 text-blue-800',
      'compostage': 'bg-yellow-100 text-yellow-800',
      'reduction_dechets': 'bg-purple-100 text-purple-800',
      'environnement': 'bg-emerald-100 text-emerald-800',
      'reglementation': 'bg-red-100 text-red-800',
      'conseils_pratiques': 'bg-orange-100 text-orange-800',
      'actualites': 'bg-indigo-100 text-indigo-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getSortOptions = () => [
    { value: 'recent', label: 'Plus récents', icon: Clock },
    { value: 'popular', label: 'Plus populaires', icon: TrendingUp },
    { value: 'title', label: 'Titre A-Z', icon: SortAsc },
    { value: 'author', label: 'Auteur', icon: User }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadArticles();
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header amélioré */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl mb-6 shadow-lg">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
            Articles de Sensibilisation
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Découvrez nos articles pour mieux comprendre la gestion des déchets et l'impact environnemental
          </p>
          
          {/* Statistiques rapides */}
          <div className="flex justify-center space-x-8 mt-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{articles.length}</div>
              <div className="text-sm text-gray-500">Articles</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{featuredArticles.length}</div>
              <div className="text-sm text-gray-500">Mis en avant</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{categories.length - 1}</div>
              <div className="text-sm text-gray-500">Catégories</div>
            </div>
          </div>
        </div>

        {/* Barre de recherche et filtres améliorés */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
              {/* Barre de recherche */}
              <div className="flex-1 max-w-md">
                <form onSubmit={handleSearch} className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Rechercher des articles..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </form>
              </div>
              
              {/* Filtres et contrôles */}
              <div className="flex flex-wrap items-center gap-4">
                {/* Filtre par catégorie */}
                <div className="flex items-center space-x-2">
                  <Filter className="w-5 h-5 text-gray-500" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Tri */}
                <div className="flex items-center space-x-2">
                  <SortAsc className="w-5 h-5 text-gray-500" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    {getSortOptions().map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Mode d'affichage */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      viewMode === 'grid' 
                        ? 'bg-blue-500 text-white shadow-lg' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Grid className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      viewMode === 'list' 
                        ? 'bg-blue-500 text-white shadow-lg' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Articles Grid/List */}
        {articles.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Aucun article trouvé</h3>
            <p className="text-lg text-gray-600 mb-6">
              {selectedCategory 
                ? `Aucun article dans la catégorie "${getCategoryLabel(selectedCategory)}"`
                : "Aucun article disponible pour le moment"
              }
            </p>
            <button
              onClick={() => {
                setSelectedCategory('');
                setSearchTerm('');
                setCurrentPage(1);
              }}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl hover:from-blue-600 hover:to-green-600 transition-all duration-200 font-semibold"
            >
              Voir tous les articles
            </button>
          </div>
        ) : (
          <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8' : 'space-y-6'}`}>
            {articles.map((article) => (
              <article key={article._id} className={`bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] group ${
                viewMode === 'list' ? 'flex' : ''
              }`}>
                {/* Image */}
                {article.featuredImage && (
                  <div className={`${viewMode === 'list' ? 'w-64 h-48' : 'w-full h-48'} relative overflow-hidden`}>
                    <img
                      src={`http://localhost:5000/${article.featuredImage.path}`}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    {article.isFeatured && (
                      <div className="absolute top-4 right-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-yellow-400 text-yellow-900 shadow-lg">
                          ⭐ Mis en avant
                        </span>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Content */}
                <div className={`p-6 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                  {/* Category Badge */}
                  <div className="mb-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor(article.category)}`}>
                      <Tag className="w-4 h-4 mr-1" />
                      {getCategoryLabel(article.category)}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                    {article.title}
                  </h3>

                  {/* Content */}
                  <p className="text-gray-600 mb-6 line-clamp-3 leading-relaxed">
                    {article.content}
                  </p>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-green-500 flex items-center justify-center mr-3 shadow-lg">
                          <span className="text-sm font-bold text-white">
                            {article.author?.firstName?.charAt(0)}{article.author?.lastName?.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">
                            {article.author?.firstName} {article.author?.lastName}
                          </div>
                          <div className="flex items-center text-xs text-gray-500">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatDistanceToNow(new Date(article.publishedAt || article.createdAt), { 
                              addSuffix: true, 
                              locale: fr 
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center text-gray-500">
                        <Eye className="w-4 h-4 mr-1" />
                        <span className="text-sm">{article.views || 0}</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <Heart className="w-4 h-4 mr-1" />
                        <span className="text-sm">{article.likes || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex items-center justify-between">
                    <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl hover:from-blue-600 hover:to-green-600 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl">
                      Lire l'article
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </button>
                    
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-400 hover:text-red-500 transition-colors duration-200">
                        <Heart className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors duration-200">
                        <MessageCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {articles.length > 0 && totalPages > 1 && (
          <div className="mt-12">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Page {currentPage} sur {totalPages} • {articles.length} articles
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  Précédent
                </button>
                
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-2 rounded-lg transition-all duration-200 ${
                          currentPage === page
                            ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white shadow-lg'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  Suivant
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bouton de rafraîchissement */}
        {articles.length > 0 && (
          <div className="text-center mt-8">
            <button
              onClick={loadArticles}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl hover:from-blue-600 hover:to-green-600 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Actualiser les articles
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticlesList;
