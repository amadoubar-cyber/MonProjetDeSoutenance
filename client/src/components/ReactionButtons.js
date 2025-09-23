import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, CheckCircle, AlertTriangle, Heart } from 'lucide-react';
import { reactionsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import Notification from './Notification';

const ReactionButtons = ({ reportId, initialReactions = {}, onReactionChange }) => {
  const { user } = useAuth();
  const [reactions, setReactions] = useState(initialReactions);
  const [userReaction, setUserReaction] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Hook pour les notifications
  const { notification, showSuccess, showError, hideNotification } = useNotification();

  useEffect(() => {
    if (reportId && reportId !== 'undefined' && reportId !== 'null') {
      loadReactions();
    }
  }, [reportId]);

  // Vérifier que l'ID est valide
  if (!reportId || reportId === 'undefined' || reportId === 'null') {
    return (
      <div className="text-gray-500 text-sm">
        ID de signalement invalide
      </div>
    );
  }

  const loadReactions = async () => {
    try {
      const response = await reactionsAPI.get(reportId);
      setReactions(response.data.reactionCounts);
      
      // Trouver la réaction de l'utilisateur actuel
      const userReactionType = response.data.userReaction;
      setUserReaction(userReactionType);
    } catch (error) {
      console.error('Erreur lors du chargement des réactions:', error);
    }
  };

  const handleReaction = async (type) => {
    if (!user) {
      showError('Vous devez être connecté pour réagir');
      return;
    }

    setLoading(true);
    try {
      if (userReaction === type) {
        // Supprimer la réaction si c'est la même
        await reactionsAPI.remove(reportId);
        setUserReaction(null);
        setReactions(prev => ({
          ...prev,
          [type]: Math.max(0, prev[type] - 1)
        }));
      } else {
        // Ajouter ou modifier la réaction
        const response = await reactionsAPI.add(reportId, type);
        setUserReaction(type);
        setReactions(response.data.reactionCounts);
      }
      
      if (onReactionChange) {
        onReactionChange();
      }
    } catch (error) {
      console.error('Erreur lors de la réaction:', error);
      showError('Erreur lors de l\'ajout de la réaction');
    } finally {
      setLoading(false);
    }
  };

  const reactionButtons = [
    {
      type: 'like',
      icon: ThumbsUp,
      label: 'J\'aime',
      color: 'text-green-600',
      activeColor: 'text-green-700 bg-green-100',
      count: reactions.like || 0
    },
    {
      type: 'dislike',
      icon: ThumbsDown,
      label: 'Je n\'aime pas',
      color: 'text-red-600',
      activeColor: 'text-red-700 bg-red-100',
      count: reactions.dislike || 0
    },
    {
      type: 'confirm',
      icon: CheckCircle,
      label: 'Confirmer',
      color: 'text-blue-600',
      activeColor: 'text-blue-700 bg-blue-100',
      count: reactions.confirm || 0
    },
    {
      type: 'duplicate',
      icon: AlertTriangle,
      label: 'Doublon',
      color: 'text-orange-600',
      activeColor: 'text-orange-700 bg-orange-100',
      count: reactions.duplicate || 0
    }
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
      {reactionButtons.map(({ type, icon: Icon, label, color, activeColor, count }) => (
        <button
          key={type}
          onClick={() => handleReaction(type)}
          disabled={loading}
          className={`
            flex items-center space-x-1 px-3 py-1.5 rounded-full text-sm font-medium
            transition-colors duration-200 border
            ${userReaction === type 
              ? `${activeColor} border-current` 
              : `${color} border-gray-300 hover:bg-gray-50`
            }
            ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
          title={label}
        >
          <Icon className="h-4 w-4" />
          <span>{count}</span>
        </button>
      ))}
    </div>
  );
};

export default ReactionButtons;
