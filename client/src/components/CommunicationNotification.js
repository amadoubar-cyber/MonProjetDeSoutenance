import React from 'react';
import { MessageCircle, Users, Bell } from 'lucide-react';

const CommunicationNotification = ({ type, message, isVisible, onClose }) => {
  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'new_comment':
        return <MessageCircle className="h-5 w-5" />;
      case 'new_reply':
        return <Users className="h-5 w-5" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const getColor = () => {
    switch (type) {
      case 'new_comment':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'new_reply':
        return 'bg-green-50 border-green-200 text-green-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <div className={`fixed top-4 right-4 z-50 max-w-sm w-full bg-white border rounded-lg shadow-lg p-4 ${getColor()}`}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {getIcon()}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">
            {type === 'new_comment' && '💬 Nouveau message'}
            {type === 'new_reply' && '👥 Quelqu\'un vous a répondu'}
            {!['new_comment', 'new_reply'].includes(type) && '🔔 Notification'}
          </p>
          <p className="text-sm mt-1">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600"
        >
          <span className="sr-only">Fermer</span>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default CommunicationNotification;
