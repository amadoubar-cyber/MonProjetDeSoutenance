import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, CheckCircle, AlertTriangle } from 'lucide-react';
import { reactionsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import useNotification from '../hooks/useNotification';
import Notification from './Notification';

const QuickReaction = ({ reportId, initialReactions = {}, onReactionChange }) => {
  const { user } = useAuth();
  const [reactions, setReactions] = useState(initialReactions);
  const [loading, setLoading] = useState(false);
  
  // Hook pour les notifications
  const { notification, showSuccess, showError, hideNotification } = useNotification();

  // Debug: afficher les données reçues
  console.log('QuickReaction - reportId:', reportId);
  console.log('QuickReaction - initialReactions:', initialReactions);
  console.log('QuickReaction - reactions state:', reactions);

  const handleReaction = async (type) => {
    if (!user) {
      showError('Vous devez être connecté pour réagir');
      return;
    }

    setLoading(true);
    try {
      const response = await reactionsAPI.add(reportId, type);
      setReactions(response.data.reactionCounts);
      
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
      color: 'text-green-600 hover:text-green-700',
      count: reactions.like || 0
    },
    {
      type: 'dislike',
      icon: ThumbsDown,
      color: 'text-red-600 hover:text-red-700',
      count: reactions.dislike || 0
    },
    {
      type: 'confirm',
      icon: CheckCircle,
      color: 'text-blue-600 hover:text-blue-700',
      count: reactions.confirm || 0
    },
    {
      type: 'duplicate',
      icon: AlertTriangle,
      color: 'text-orange-600 hover:text-orange-700',
      count: reactions.duplicate || 0
    }
  ];

  return (
    <div className="flex items-center space-x-1">
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
      {reactionButtons.map(({ type, icon: Icon, color, count }) => (
        <button
          key={type}
          onClick={() => handleReaction(type)}
          disabled={loading}
          className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${color} ${
            loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50 hover:shadow-sm'
          }`}
          title={`${type === 'like' ? 'J\'aime' : type === 'dislike' ? 'Je n\'aime pas' : type === 'confirm' ? 'Confirmer' : 'Doublon'}`}
        >
          <Icon className="h-4 w-4" />
          <span className="font-semibold">{count}</span>
        </button>
      ))}
    </div>
  );
};

export default QuickReaction;
