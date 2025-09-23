import React, { useState, useEffect } from 'react';
import { MessageCircle, Send, User, Clock, Edit3, Trash2 } from 'lucide-react';
import { commentsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import Notification from './Notification';

const CommentsSection = ({ reportId, onCommentChange }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Hook pour les notifications
  const { notification, showSuccess, showError, hideNotification } = useNotification();

  useEffect(() => {
    if (reportId && reportId !== 'undefined' && reportId !== 'null') {
      loadComments();
    }
  }, [reportId]);

  // Vérifier que l'ID est valide
  if (!reportId || reportId === 'undefined' || reportId === 'null') {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Commentaires</h2>
        <p className="text-gray-500">ID de signalement invalide</p>
      </div>
    );
  }

  const loadComments = async () => {
    setLoading(true);
    try {
      const response = await commentsAPI.get(reportId);
      setComments(response.data.comments);
    } catch (error) {
      console.error('Erreur lors du chargement des commentaires:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!user) {
      showError('Vous devez être connecté pour commenter');
      return;
    }

    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const response = await commentsAPI.add(reportId, newComment.trim());
      setComments(prev => [...prev, response.data.comment]);
      setNewComment('');
      
      if (onCommentChange) {
        onCommentChange();
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout du commentaire:', error);
      showError('Erreur lors de l\'ajout du commentaire');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Il y a moins d\'une heure';
    } else if (diffInHours < 24) {
      return `Il y a ${diffInHours} heure${diffInHours > 1 ? 's' : ''}`;
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center space-x-2 mb-4">
        <MessageCircle className="h-5 w-5 text-gray-600" />
        <h3 className="text-lg font-semibold text-gray-900">
          Commentaires ({comments.length})
        </h3>
      </div>

      {/* Formulaire d'ajout de commentaire */}
      {user && (
        <form onSubmit={handleSubmitComment} className="mb-6">
          <div className="flex space-x-3">
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Ajouter un commentaire..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                rows={3}
                maxLength={500}
              />
              <div className="text-xs text-gray-500 mt-1">
                {newComment.length}/500 caractères
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-2"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Envoi...' : 'Envoyer'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Liste des commentaires */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-sm text-gray-500 mt-2">Chargement des commentaires...</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">Aucun commentaire pour le moment</p>
            <p className="text-xs text-gray-400 mt-1">
              Soyez le premier à commenter ce signalement
            </p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-primary-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <p className="text-sm font-medium text-gray-900">
                    {comment.user.firstName} {comment.user.lastName}
                  </p>
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    <span>{formatDate(comment.createdAt)}</span>
                  </div>
                  {comment.isEdited && (
                    <span className="text-xs text-gray-400">(modifié)</span>
                  )}
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentsSection;
