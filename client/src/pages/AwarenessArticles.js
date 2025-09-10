
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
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
  Tag
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const AwarenessArticles = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [featuredArticles, setFeaturedArticles] = useState([]);

  useEffect(() => {
    // loadArticles(); // Désactivé temporairement
    setLoading(false); // Désactiver le loading pour tester
  }, []);

  const loadArticles = async () => {
    try {
      setLoading(true);
      // Simulation de données - à remplacer par l'API réelle
      const mockData = generateMockArticles();
      setArticles(mockData.articles);
      setFeaturedArticles(mockData.featured);
    } catch (error) {
      console.error('Erreur lors du chargement des articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockArticles = () => {
    const categories = [
      'Recyclage', 'Compostage', 'Réduction des déchets', 
      'Tri sélectif', 'Économie circulaire', 'Consommation responsable'
    ];

    const articles = [
      {
        _id: '1',
        title: 'Comment bien trier ses déchets : guide complet',
        slug: 'comment-bien-trier-dechets-guide-complet',
        excerpt: 'Découvrez les bonnes pratiques pour trier efficacement vos déchets et contribuer à la protection de l\'environnement.',
        content: 'Contenu complet de l\'article...',
        author: { firstName: 'Marie', lastName: 'Dubois' },
        category: 'Tri sélectif',
        tags: ['tri', 'déchets', 'recyclage'],
        images: ['/images/tri-dechets.jpg'],
        publishedAt: new Date(),
        isFeatured: true,
        views: 1250,
        likes: 89,
        comments: 12
      },
      {
        _id: '2',
        title: 'Le compostage domestique : par où commencer ?',
        slug: 'compostage-domestique-par-ou-commencer',
        excerpt: 'Apprenez les bases du compostage à domicile et transformez vos déchets organiques en engrais naturel.',
        content: 'Contenu complet de l\'article...',
        author: { firstName: 'Jean', lastName: 'Martin' },
        category: 'Compostage',
        tags: ['compostage', 'jardin', 'déchets organiques'],
        images: ['/images/compostage.jpg'],
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        isFeatured: true,
        views: 980,
        likes: 67,
        comments: 8
      },
      {
        _id: '3',
        title: 'Réduire ses déchets : 10 gestes simples au quotidien',
        slug: 'reduire-dechets-10-gestes-simples-quotidien',
        excerpt: 'Des conseils pratiques pour réduire votre production de déchets et adopter un mode de vie plus durable.',
        content: 'Contenu complet de l\'article...',
        author: { firstName: 'Sophie', lastName: 'Leroy' },
        category: 'Réduction des déchets',
        tags: ['réduction', 'zéro déchet', 'écologie'],
        images: ['/images/zero-dechet.jpg'],
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        isFeatured: false,
        views: 756,
        likes: 45,
        comments: 6
      },
      {
        _id: '4',
        title: 'L\'économie circulaire : un modèle d\'avenir',
        slug: 'economie-circulaire-modele-avenir',
        excerpt: 'Explorez le concept d\'économie circulaire et son impact sur la gestion des déchets et l\'environnement.',
        content: 'Contenu complet de l\'article...',
        author: { firstName: 'Pierre', lastName: 'Durand' },
        category: 'Économie circulaire',
        tags: ['économie circulaire', 'durabilité', 'innovation'],
        images: ['/images/economie-circulaire.jpg'],
        publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        isFeatured: false,
        views: 623,
        likes: 38,
        comments: 4
      },
      {
        _id: '5',
        title: 'Consommation responsable : choisir ses produits',
        slug: 'consommation-responsable-choisir-produits',
        excerpt: 'Guide pour faire des choix de consommation plus responsables et réduire l\'impact environnemental.',
        content: 'Contenu complet de l\'article...',
        author: { firstName: 'Claire', lastName: 'Moreau' },
        category: 'Consommation responsable',
        tags: ['consommation', 'responsable', 'achats'],
        images: ['/images/consommation-responsable.jpg'],
        publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        isFeatured: false,
        views: 542,
        likes: 29,
        comments: 3
      }
    ];

    return {
      articles,
      featured: articles.filter(article => article.isFeatured)
    };
  };

  const categories = [
    'Toutes les catégories',
    'Recyclage',
    'Compostage', 
    'Réduction des déchets',
    'Tri sélectif',
    'Économie circulaire',
    'Consommation responsable'
  ];

  const filteredAndSortedArticles = articles
    .filter(article => {
      const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.publishedAt) - new Date(a.publishedAt);
        case 'popular':
          return b.views - a.views;
        case 'likes':
          return b.likes - a.likes;
        default:
          return 0;
      }
    });

  const getCategoryColor = (category) => {
    const colors = {
      'Recyclage': 'bg-blue-100 text-blue-800',
      'Compostage': 'bg-green-100 text-green-800',
      'Réduction des déchets': 'bg-purple-100 text-purple-800',
      'Tri sélectif': 'bg-yellow-100 text-yellow-800',
      'Économie circulaire': 'bg-indigo-100 text-indigo-800',
      'Consommation responsable': 'bg-pink-100 text-pink-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Articles de Sensibilisation</h1>
            <p className="mt-2 text-gray-600">
              Découvrez nos conseils et astuces pour une meilleure gestion des déchets
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Articles en vedette */}
        {featuredArticles.length > 0 && (
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center">
              <Star className="h-6 w-6 text-yellow-500 mr-2" />
              Articles en vedette
              
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArticles.map((article) => (
                <div key={article._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="h-48 bg-gradient-to-r from-primary-400 to-primary-600 flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-white" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(article.category)}`}>
                        {article.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-gray-600 text-base mb-4 line-clamp-3">
                      {article.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        <span>{article.author.firstName} {article.author.lastName}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{format(article.publishedAt, 'dd/MM/yyyy', { locale: fr })}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Eye className="h-4 w-4 mr-1" />
                          <span>{article.views}</span>
                        </div>
                        <div className="flex items-center">
                          <Heart className="h-4 w-4 mr-1" />
                          <span>{article.likes}</span>
                        </div>
                        <div className="flex items-center">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          <span>{article.comments}</span>
                        </div>
                      </div>
                      <button className="text-primary-600 hover:text-primary-700 font-medium">
                        Lire →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filtres et recherche */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un article..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map(category => (
                <option key={category} value={category === 'Toutes les catégories' ? 'all' : category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="recent">Plus récents</option>
              <option value="popular">Plus populaires</option>
              <option value="likes">Plus aimés</option>
            </select>
          </div>
        </div>

        {/* Liste des articles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedArticles.map((article) => (
            <div key={article._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="h-48 bg-gradient-to-r from-gray-400 to-gray-600 flex items-center justify-center">
                <BookOpen className="h-16 w-16 text-white" />
              </div>
              <div className="p-6">
                <div className="flex items-center mb-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(article.category)}`}>
                    {article.category}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {article.excerpt}
                </p>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {article.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700">
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    <span>{article.author.firstName} {article.author.lastName}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{format(article.publishedAt, 'dd/MM/yyyy', { locale: fr })}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>{article.views}</span>
                    </div>
                    <div className="flex items-center">
                      <Heart className="h-4 w-4 mr-1" />
                      <span>{article.likes}</span>
                    </div>
                    <div className="flex items-center">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      <span>{article.comments}</span>
                    </div>
                  </div>
                  <button className="text-primary-600 hover:text-primary-700 font-medium">
                    Lire →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredAndSortedArticles.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun article trouvé</h3>
            <p className="text-gray-500">Essayez de modifier vos critères de recherche.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AwarenessArticles;



