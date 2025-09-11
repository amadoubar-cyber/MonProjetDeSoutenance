import React, { useState, useEffect } from 'react';
import { 
  ThumbsUp, 
  Heart, 
  Smile, 
  Frown, 
  Angry
} from 'lucide-react';
import { reactionsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const FacebookQuickReactions = ({ reportId, initialReactions = {} }) => {
  const { user } = useAuth();
  const [reactions, setReactions] = useState(initialReactions);
  const [userReaction, setUserReaction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (reportId && reportId !== 'undefined' && reportId !== 'null') {
      loadReactions();
    }
  }, [reportId]);

  const loadReactions = async () => {
    try {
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
    }
  };

  const handleReaction = async (reactionType) => {
    if (!user || loading) return;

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
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la réaction:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalReactions = () => {
    if (!reactions || typeof reactions !== 'object') return 0;
    return Object.values(reactions).reduce((total, count) => total + (count || 0), 0);
  };

  if (!reportId || reportId === 'undefined' || reportId === 'null') {
    return (
      <div className="flex items-center space-x-2 text-gray-500 text-xs">
        <span>Réactions indisponibles</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      {/* Compteur de réactions */}
      {getTotalReactions() > 0 && (
        <div className="flex items-center space-x-1 text-xs text-gray-600">
          <div className="flex -space-x-1">
            {Object.entries(reactions || {})
              .filter(([_, count]) => count > 0)
              .slice(0, 3)
              .map(([type, count]) => (
                <div
                  key={type}
                  className="h-4 w-4 rounded-full border border-white flex items-center justify-center bg-gray-100"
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
          <span>{getTotalReactions()}</span>
        </div>
      )}

      {/* Boutons de réaction rapide */}
      <div className="flex items-center space-x-1">
        <button
          onClick={() => handleReaction('like')}
          disabled={loading}
          className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
            userReaction === 'like' 
              ? 'bg-blue-100 text-blue-600' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <ThumbsUp className="h-3 w-3" />
          <span>{(reactions || {}).like || 0}</span>
        </button>

        <button
          onClick={() => handleReaction('love')}
          disabled={loading}
          className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
            userReaction === 'love' 
              ? 'bg-red-100 text-red-600' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Heart className="h-3 w-3" />
          <span>{(reactions || {}).love || 0}</span>
        </button>

        <button
          onClick={() => handleReaction('haha')}
          disabled={loading}
          className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
            userReaction === 'haha' 
              ? 'bg-yellow-100 text-yellow-600' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Smile className="h-3 w-3" />
          <span>{(reactions || {}).haha || 0}</span>
        </button>

        <button
          onClick={() => handleReaction('sad')}
          disabled={loading}
          className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
            userReaction === 'sad' 
              ? 'bg-blue-100 text-blue-600' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Frown className="h-3 w-3" />
          <span>{(reactions || {}).sad || 0}</span>
        </button>

        <button
          onClick={() => handleReaction('angry')}
          disabled={loading}
          className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
            userReaction === 'angry' 
              ? 'bg-red-100 text-red-600' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Angry className="h-3 w-3" />
          <span>{(reactions || {}).angry || 0}</span>
        </button>
      </div>
    </div>
  );
};

export default FacebookQuickReactions;
