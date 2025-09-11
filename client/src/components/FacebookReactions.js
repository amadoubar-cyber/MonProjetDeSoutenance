import React, { useState, useEffect } from 'react';
import { 
  ThumbsUp, 
  Heart, 
  Smile, 
  Frown, 
  Angry, 
  MessageCircle
} from 'lucide-react';
import { reactionsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const FacebookReactions = ({ reportId, onReactionChange }) => {
  const { user } = useAuth();
  const [reactions, setReactions] = useState({});
  const [userReaction, setUserReaction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  useEffect(() => {
    if (reportId && reportId !== 'undefined' && reportId !== 'null') {
      loadReactions();
    }
  }, [reportId]);

  const loadReactions = async () => {
    try {
      setLoading(true);
      const response = await reactionsAPI.get(reportId);
      // S'assurer que reactions est toujours un objet
      const reactionsData = response.data;
      if (reactionsData && typeof reactionsData === 'object') {
        setReactions(reactionsData);
      } else {
        setReactions({});
      }
    } catch (error) {
      console.error('Erreur lors du chargement des réactions:', error);
      setReactions({});
    } finally {
      setLoading(false);
    }
  };

  const handleReaction = async (reactionType) => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Si l'utilisateur a déjà réagi avec le même type, on supprime la réaction
      if (userReaction === reactionType) {
        await reactionsAPI.remove(reportId);
        setUserReaction(null);
      } else {
        // Sinon, on ajoute/modifie la réaction
        await reactionsAPI.add(reportId, reactionType);
        setUserReaction(reactionType);
      }
      
      await loadReactions();
      if (onReactionChange) onReactionChange();
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la réaction:', error);
    } finally {
      setLoading(false);
    }
  };

  const getReactionIcon = (type) => {
    switch (type) {
      case 'like': return <ThumbsUp className="h-4 w-4" />;
      case 'love': return <Heart className="h-4 w-4" />;
      case 'haha': return <Smile className="h-4 w-4" />;
      case 'sad': return <Frown className="h-4 w-4" />;
      case 'angry': return <Angry className="h-4 w-4" />;
      default: return <ThumbsUp className="h-4 w-4" />;
    }
  };

  const getReactionColor = (type) => {
    switch (type) {
      case 'like': return 'text-blue-600';
      case 'love': return 'text-red-600';
      case 'haha': return 'text-yellow-600';
      case 'sad': return 'text-blue-400';
      case 'angry': return 'text-red-800';
      default: return 'text-gray-600';
    }
  };

  const getReactionBgColor = (type) => {
    switch (type) {
      case 'like': return 'bg-blue-100 hover:bg-blue-200';
      case 'love': return 'bg-red-100 hover:bg-red-200';
      case 'haha': return 'bg-yellow-100 hover:bg-yellow-200';
      case 'sad': return 'bg-blue-100 hover:bg-blue-200';
      case 'angry': return 'bg-red-100 hover:bg-red-200';
      default: return 'bg-gray-100 hover:bg-gray-200';
    }
  };

  const getTotalReactions = () => {
    if (!reactions || typeof reactions !== 'object') return 0;
    return Object.values(reactions).reduce((total, count) => total + (count || 0), 0);
  };

  if (!reportId || reportId === 'undefined' || reportId === 'null') {
    return (
      <div className="text-gray-500 text-sm">
        ID de signalement invalide
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compteur de réactions */}
      {getTotalReactions() > 0 && (
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <div className="flex -space-x-1">
            {Object.entries(reactions || {})
              .filter(([_, count]) => count > 0)
              .slice(0, 3)
              .map(([type, count]) => (
                <div
                  key={type}
                  className={`h-6 w-6 rounded-full border-2 border-white flex items-center justify-center ${getReactionBgColor(type)}`}
                >
                  <span className="text-xs">
                    {type === 'like' && '👍'}
                    {type === 'love' && '❤️'}
                    {type === 'haha' && '😂'}
                    {type === 'sad' && '😢'}
                    {type === 'angry' && '😡'}
                  </span>
                </div>
              ))}
          </div>
          <span>{getTotalReactions()} réaction{getTotalReactions() > 1 ? 's' : ''}</span>
        </div>
      )}

      {/* Boutons de réaction */}
      <div className="flex items-center justify-between border-t border-b border-gray-200 py-2">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => handleReaction('like')}
            disabled={loading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              userReaction === 'like' 
                ? 'bg-blue-100 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>J'aime</span>
          </button>

          <button
            onClick={() => handleReaction('love')}
            disabled={loading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              userReaction === 'love' 
                ? 'bg-red-100 text-red-600' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span>J'adore</span>
          </button>

          <button
            onClick={() => handleReaction('haha')}
            disabled={loading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              userReaction === 'haha' 
                ? 'bg-yellow-100 text-yellow-600' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Smile className="h-4 w-4" />
            <span>Haha</span>
          </button>

          <button
            onClick={() => handleReaction('sad')}
            disabled={loading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              userReaction === 'sad' 
                ? 'bg-blue-100 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Frown className="h-4 w-4" />
            <span>Triste</span>
          </button>

          <button
            onClick={() => handleReaction('angry')}
            disabled={loading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              userReaction === 'angry' 
                ? 'bg-red-100 text-red-600' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Angry className="h-4 w-4" />
            <span>En colère</span>
          </button>
        </div>

        <button
          onClick={() => setShowReactionPicker(!showReactionPicker)}
          className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-all duration-200"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Commenter</span>
        </button>
      </div>

      {/* Détail des réactions */}
      {showReactionPicker && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="space-y-2">
            {Object.entries(reactions || {})
              .filter(([_, count]) => count > 0)
              .map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">
                      {type === 'like' && '👍'}
                      {type === 'love' && '❤️'}
                      {type === 'haha' && '😂'}
                      {type === 'sad' && '😢'}
                      {type === 'angry' && '😡'}
                    </span>
                    <span className="text-sm text-gray-600">
                      {type === 'like' && 'J\'aime'}
                      {type === 'love' && 'J\'adore'}
                      {type === 'haha' && 'Haha'}
                      {type === 'sad' && 'Triste'}
                      {type === 'angry' && 'En colère'}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{count}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FacebookReactions;
