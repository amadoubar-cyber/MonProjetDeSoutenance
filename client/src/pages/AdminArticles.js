import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import useNotification from '../hooks/useNotification';
import useConfirm from '../hooks/useConfirm';
import Notification from '../components/Notification';
import ConfirmDialog from '../components/ConfirmDialog';

const AdminArticles = () => {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'conseils_pratiques',
    status: 'published',
    isFeatured: false,
    isPinned: false,
    featuredImage: null,
    images: []
  });
  
  // Hooks pour les notifications et confirmations
  const { notification, showSuccess, showError, hideNotification } = useNotification();
  const { confirmDialog, showConfirm, hideConfirm } = useConfirm();

  const categories = [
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
  }, []);

  const loadArticles = async () => {
    try {
      console.log('📚 Chargement des articles...');
      setLoading(true);
      const response = await api.get('/articles/admin?limit=50');
      console.log('📚 Réponse reçue:', response.data);
      setArticles(response.data.articles || []);
      console.log('📚 Articles chargés:', response.data.articles?.length || 0);
    } catch (error) {
      console.error('❌ Erreur lors du chargement des articles:', error);
      console.error('📋 Détails de l\'erreur:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files[0] || null
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🚀 Début de la soumission du formulaire');
    console.log('📝 Données du formulaire:', formData);
    
    try {
      const formDataToSend = new FormData();
      
      // Ajouter les champs texte
      Object.keys(formData).forEach(key => {
        if (key !== 'featuredImage' && key !== 'images' && formData[key] !== null) {
          formDataToSend.append(key, formData[key]);
          console.log(`📤 Ajout du champ ${key}:`, formData[key]);
        }
      });

      // Ajouter les images
      if (formData.featuredImage) {
        formDataToSend.append('featuredImage', formData.featuredImage);
        console.log('📷 Image ajoutée:', formData.featuredImage.name);
      }

      console.log('🔄 Envoi de la requête...');
      if (editingArticle) {
        console.log('✏️ Mode édition - ID:', editingArticle._id);
        const response = await api.put(`/articles/${editingArticle._id}`, formDataToSend);
        console.log('✅ Article modifié:', response.data);
      } else {
        console.log('➕ Mode création');
        const response = await api.post('/articles', formDataToSend);
        console.log('✅ Article créé:', response.data);
      }

      console.log('🎉 Succès - Fermeture du formulaire');
      setShowCreateForm(false);
      setEditingArticle(null);
      setFormData({
        title: '',
        content: '',
        category: 'conseils_pratiques',
        isFeatured: false,
        isPinned: false,
        featuredImage: null,
        images: []
      });
      loadArticles();
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      console.error('📋 Détails de l\'erreur:', error.response?.data);
      
      // Gestion des erreurs de validation
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors.map(err => err.msg).join('\n');
        showError(`Erreurs de validation:\n${errorMessages}`);
      } else {
        showError(`Erreur lors de la sauvegarde: ${error.response?.data?.message || error.message}`);
      }
    }
  };

  const handleEdit = (article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title,
      content: article.content,
      category: article.category,
      status: article.status || 'published',
      isFeatured: article.isFeatured,
      isPinned: article.isPinned,
      featuredImage: null,
      images: []
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (articleId) => {
    const confirmed = await showConfirm({
      title: 'Supprimer l\'article',
      message: 'Êtes-vous sûr de vouloir supprimer cet article ? Cette action est irréversible.',
      type: 'danger',
      confirmText: 'Supprimer',
      cancelText: 'Annuler'
    });
    
    if (confirmed) {
      try {
        await api.delete(`/articles/${articleId}`);
        showSuccess('Article supprimé avec succès !');
        loadArticles();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      category: 'conseils_pratiques',
      status: 'published',
      isFeatured: false,
      isPinned: false,
      featuredImage: null,
      images: []
    });
    setEditingArticle(null);
    setShowCreateForm(false);
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Accès non autorisé</h1>
          <p className="text-gray-600">Vous devez être administrateur pour accéder à cette page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
      
      {/* Composant de confirmation */}
      <ConfirmDialog
        isVisible={confirmDialog.isVisible}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={confirmDialog.onCancel}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        type={confirmDialog.type}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestion des Articles</h1>
              <p className="mt-2 text-gray-600">Créez et gérez les articles de sensibilisation</p>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>Nouvel Article</span>
            </button>
          </div>
        </div>

        {/* Articles List */}
        <div className="bg-white rounded-lg shadow">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Chargement des articles...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Article
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Catégorie
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Auteur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {articles.map((article) => (
                    <tr key={article._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {article.featuredImage && (
                            <img
                              src={`http://localhost:5000/${article.featuredImage.path}`}
                              alt={article.title}
                              className="h-16 w-16 rounded-lg object-cover mr-4"
                            />
                          )}
                          <div className="flex-1">
                            <div className="text-lg font-semibold text-gray-900 mb-1">
                              {article.title}
                            </div>
                            <div className="flex items-center space-x-2">
                              {article.isFeatured && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                  Mis en avant
                                </span>
                              )}
                              {article.isPinned && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  Épinglé
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          {categories.find(cat => cat.value === article.category)?.label || article.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                            <span className="text-sm font-medium text-gray-700">
                              {article.author?.firstName?.charAt(0)}{article.author?.lastName?.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium">{article.author?.firstName} {article.author?.lastName}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          article.status === 'published' 
                            ? 'bg-green-100 text-green-800' 
                            : article.status === 'draft'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {article.status === 'published' ? 'Publié' : 
                           article.status === 'draft' ? 'Brouillon' : 'Archivé'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="text-sm">
                          {formatDistanceToNow(new Date(article.createdAt), { addSuffix: true, locale: fr })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleEdit(article)}
                            className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Modifier"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(article._id)}
                            className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors duration-200"
                            title="Supprimer"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create/Edit Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto border-2 border-gray-200">
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 rounded-t-xl">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {editingArticle ? 'Modifier l\'article' : 'Nouvel article'}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {editingArticle ? 'Modifiez les informations de l\'article' : 'Créez un nouvel article de sensibilisation'}
                    </p>
                  </div>
                  <button
                    onClick={resetForm}
                    className="text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1 hover:bg-gray-100 rounded-full"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-4 space-y-6">
                {/* Titre et Catégorie */}
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Titre de l'article *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Entrez le titre de l'article"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Catégorie *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      required
                    >
                      <option value="">Sélectionnez une catégorie</option>
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Contenu */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Contenu de l'article *
                  </label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    rows={8}
                    placeholder="Rédigez le contenu de votre article de sensibilisation..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    required
                  />
                  <p className="text-xs text-gray-500">
                    Utilisez des paragraphes courts et des listes à puces pour une meilleure lisibilité
                  </p>
                </div>

                {/* Image principale */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Image principale
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors duration-200">
                    <input
                      type="file"
                      name="featuredImage"
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                      id="featuredImage"
                    />
                    <label
                      htmlFor="featuredImage"
                      className="cursor-pointer flex flex-col items-center space-y-2"
                    >
                      <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          Cliquez pour ajouter une image
                        </p>
                        <p className="text-xs text-gray-500">
                          PNG, JPG, GIF jusqu'à 10MB
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Options */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Options d'affichage</h4>
                  <div className="flex flex-col gap-3">
                    {/* Statut */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Statut de publication
                      </label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      >
                        <option value="published">Publié (visible par tous)</option>
                        <option value="draft">Brouillon (visible par l'admin seulement)</option>
                        <option value="archived">Archivé</option>
                      </select>
                    </div>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="isFeatured"
                        checked={formData.isFeatured}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Mettre en avant</span>
                        <p className="text-xs text-gray-500">Afficher cet article en première position</p>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="isPinned"
                        checked={formData.isPinned}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Épingler</span>
                        <p className="text-xs text-gray-500">Garder cet article en haut de la liste</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium shadow-lg hover:shadow-xl"
                  >
                    {editingArticle ? 'Mettre à jour' : 'Créer l\'article'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminArticles;
