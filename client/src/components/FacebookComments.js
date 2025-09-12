import React, { useState, useEffect } from 'react';
import { 
  MessageCircle, 
  Send, 
  User
} from 'lucide-react';
import { commentsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import CommunicationNotification from './CommunicationNotification';

const FacebookComments = ({ reportId, onCommentChange }) => {
  // eslint-disable-next-line no-unused-vars
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showReactions, setShowReactions] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [notification, setNotification] = useState({ isVisible: false, type: '', message: '' });

  const showNotification = (type, message) => {
    setNotification({ isVisible: true, type, message });
    setTimeout(() => {
      setNotification({ isVisible: false, type: '', message: '' });
    }, 5000);
  };

  useEffect(() => {
    if (reportId && reportId !== 'undefined' && reportId !== 'null') {
      loadComments();
    }
  }, [reportId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadComments = async () => {
    try {
      setLoading(true);
      console.log('Chargement des commentaires pour le signalement:', reportId);
      
      const response = await commentsAPI.get(reportId);
      console.log('Réponse API commentaires:', response);
      
      // S'assurer que comments est toujours un tableau
      const commentsData = response.data;
      if (Array.isArray(commentsData)) {
        setComments(commentsData);
      } else if (commentsData && Array.isArray(commentsData.comments)) {
        setComments(commentsData.comments);
      } else {
        console.log('Format de données inattendu:', commentsData);
        setComments([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des commentaires:', error);
      console.error('Détails de l\'erreur:', error.response?.data || error.message);
      
      // Afficher un message d'erreur plus informatif
      if (error.response?.status === 404) {
        console.error('Signalement non trouvé avec l\'ID:', reportId);
      } else if (error.response?.status === 400) {
        console.error('ID de signalement invalide:', reportId);
      }
      
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    try {
      setSubmitting(true);
      const response = await commentsAPI.add(reportId, newComment.trim());
      setNewComment('');
      await loadComments();
      if (onCommentChange) onCommentChange();
      
      // Notification de succès
      showNotification('new_comment', 'Votre message a été envoyé aux autres utilisateurs !');
    } catch (error) {
      console.error('Erreur lors de l\'ajout du commentaire:', error);
    } finally {
      setSubmitting(false);
    }
  };


  const handleReply = async (commentId) => {
    if (!replyText.trim()) return;

    try {
      // Pour l'instant, on ajoute une réponse comme un nouveau commentaire
      // Plus tard, on pourra implémenter les réponses imbriquées
      await commentsAPI.add(reportId, `@${commentId} ${replyText.trim()}`);
      setReplyText('');
      setReplyingTo(null);
      await loadComments();
      if (onCommentChange) onCommentChange();
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la réponse:', error);
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const commentDate = new Date(date);
    const diffInSeconds = Math.floor((now - commentDate) / 1000);

    if (diffInSeconds < 60) return 'Il y a quelques secondes';
    if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
    if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
    if (diffInSeconds < 2592000) return `Il y a ${Math.floor(diffInSeconds / 86400)} j`;
    if (diffInSeconds < 31536000) return `Il y a ${Math.floor(diffInSeconds / 2592000)} mois`;
    return `Il y a ${Math.floor(diffInSeconds / 31536000)} ans`;
  };



  if (!reportId || reportId === 'undefined' || reportId === 'null') {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">💬 Communication entre utilisateurs</h2>
        <div className="text-center py-8 text-gray-500">
          <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="text-red-600 font-medium">Erreur : ID de signalement invalide</p>
          <p className="text-sm text-gray-400 mt-2">
            Impossible de charger les commentaires. L'ID du signalement est manquant ou incorrect.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            ID reçu : {reportId || 'undefined'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        💬 Communication entre utilisateurs ({(comments || []).length})
      </h2>

      {/* Formulaire d'ajout de commentaire */}
      <div className="mb-6">
        <form onSubmit={handleSubmitComment} className="flex space-x-3">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
              <User className="h-4 w-4 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="💬 Communiquez avec les autres utilisateurs... Partagez vos observations, posez des questions..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="2"
              disabled={submitting}
            />
            <div className="flex justify-between items-center mt-2">
              <div className="flex space-x-2">
                <button
                  type="button"
                  className="text-gray-500 hover:text-gray-700"
                  onClick={() => setShowReactions({ ...showReactions, new: !showReactions.new })}
                >
                  😊
                </button>
                <button
                  type="button"
                  className="text-gray-500 hover:text-gray-700"
                >
                  📷
                </button>
                <button
                  type="button"
                  className="text-gray-500 hover:text-gray-700"
                >
                  😂
                </button>
              </div>
              <button
                type="submit"
                disabled={!newComment.trim() || submitting}
                className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Envoi...' : 'Commenter'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Liste des commentaires */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Chargement des commentaires...</p>
          </div>
        ) : (comments || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>💬 Aucune communication pour le moment</p>
            <p className="text-sm">Soyez le premier à communiquer avec les autres utilisateurs !</p>
            <p className="text-xs text-gray-400 mt-2">Partagez vos observations, posez des questions, ou donnez des conseils</p>
            <p className="text-xs text-gray-400 mt-1">
              Signalement ID: {reportId}
            </p>
          </div>
        ) : (
          (comments || []).map((comment) => (
            <div key={comment._id} className="flex space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-semibold text-gray-900">
                      {comment.user?.firstName} {comment.user?.lastName}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {formatTimeAgo(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-gray-800 mb-2">{comment.content}</p>
                  
                  {/* Actions */}
                  <div className="flex items-center space-x-4 mb-2">
                    <button
                      onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                      className="flex items-center space-x-1 text-gray-500 hover:text-gray-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span className="text-sm">Répondre</span>
                    </button>
                  </div>

                  {/* Formulaire de réponse */}
                  {replyingTo === comment._id && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Écrivez une réponse..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          onClick={() => handleReply(comment._id)}
                          disabled={!replyText.trim()}
                          className="px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Notification de communication */}
      <CommunicationNotification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={() => setNotification({ isVisible: false, type: '', message: '' })}
      />
    </div>
  );
};

export default FacebookComments;
