import React, { useState } from 'react';
import { 
  Bell, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Heart, 
  Zap,
  Star,
  Sparkles
} from 'lucide-react';
import useNotification from '../hooks/useNotification';
import useConfirm from '../hooks/useConfirm';
import Notification from '../components/Notification';
import ConfirmDialog from '../components/ConfirmDialog';
import AnimatedButton from '../components/AnimatedButton';
import AnimatedCard from '../components/AnimatedCard';
import DynamicLoading from '../components/DynamicLoading';

const DynamicDemo = () => {
  const [loadingType, setLoadingType] = useState('spinner');
  const [showLoading, setShowLoading] = useState(false);
  
  // Hooks pour les notifications et confirmations
  const { notification, showSuccess, showError, showWarning, hideNotification } = useNotification();
  const { confirmDialog, showConfirm, hideConfirm } = useConfirm();

  const handleNotification = (type) => {
    switch (type) {
      case 'success':
        showSuccess('Opération réussie avec succès ! 🎉');
        break;
      case 'error':
        showError('Une erreur s\'est produite ! ❌');
        break;
      case 'warning':
        showWarning('Attention, vérifiez vos données ! ⚠️');
        break;
      default:
        showSuccess('Notification par défaut');
    }
  };

  const handleConfirm = async () => {
    const confirmed = await showConfirm({
      title: 'Confirmer l\'action',
      message: 'Êtes-vous sûr de vouloir effectuer cette action ? Cette action est irréversible.',
      type: 'warning',
      confirmText: 'Confirmer',
      cancelText: 'Annuler'
    });
    
    if (confirmed) {
      showSuccess('Action confirmée !');
    }
  };

  const handleLoadingDemo = (type) => {
    setLoadingType(type);
    setShowLoading(true);
    setTimeout(() => setShowLoading(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Composants de notification et confirmation */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
      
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Sparkles className="h-8 w-8 text-blue-600 animate-pulse" />
            <h1 className="text-4xl font-bold text-gray-900">
              Démonstration Dynamique
            </h1>
            <Sparkles className="h-8 w-8 text-blue-600 animate-pulse" />
          </div>
          <p className="text-xl text-gray-600">
            Testez toutes les nouvelles fonctionnalités dynamiques
          </p>
        </div>

        {/* Notifications */}
        <AnimatedCard className="mb-8" animation="slideInLeft" delay={1}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <Bell className="h-6 w-6 mr-2 text-blue-600" />
              Notifications Personnalisées
            </h2>
            <p className="text-gray-600 mb-6">
              Remplacez les alertes natives par des notifications élégantes
            </p>
            <div className="flex flex-wrap gap-3">
              <AnimatedButton
                variant="success"
                onClick={() => handleNotification('success')}
                animation="pulse"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Succès
              </AnimatedButton>
              <AnimatedButton
                variant="danger"
                onClick={() => handleNotification('error')}
                animation="shake"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Erreur
              </AnimatedButton>
              <AnimatedButton
                variant="warning"
                onClick={() => handleNotification('warning')}
                animation="wiggle"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Avertissement
              </AnimatedButton>
            </div>
          </div>
        </AnimatedCard>

        {/* Confirmations */}
        <AnimatedCard className="mb-8" animation="slideInRight" delay={2}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <CheckCircle className="h-6 w-6 mr-2 text-green-600" />
              Dialogues de Confirmation
            </h2>
            <p className="text-gray-600 mb-6">
              Remplacez les confirm() natives par des dialogues personnalisés
            </p>
            <AnimatedButton
              variant="warning"
              onClick={handleConfirm}
              animation="glow"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Tester la Confirmation
            </AnimatedButton>
          </div>
        </AnimatedCard>

        {/* Boutons Animés */}
        <AnimatedCard className="mb-8" animation="fadeInScale" delay={3}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <Zap className="h-6 w-6 mr-2 text-yellow-600" />
              Boutons Animés
            </h2>
            <p className="text-gray-600 mb-6">
              Boutons avec différentes animations et effets
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <AnimatedButton variant="primary" animation="pulse">
                Pulse
              </AnimatedButton>
              <AnimatedButton variant="success" animation="bounce">
                Bounce
              </AnimatedButton>
              <AnimatedButton variant="warning" animation="wiggle">
                Wiggle
              </AnimatedButton>
              <AnimatedButton variant="info" animation="glow">
                Glow
              </AnimatedButton>
              <AnimatedButton variant="danger" animation="heartbeat">
                <Heart className="h-4 w-4 mr-2" />
                Heartbeat
              </AnimatedButton>
              <AnimatedButton variant="secondary" loading={true}>
                Loading
              </AnimatedButton>
              <AnimatedButton variant="outline" size="lg">
                Large
              </AnimatedButton>
              <AnimatedButton variant="ghost" size="sm">
                Small
              </AnimatedButton>
            </div>
          </div>
        </AnimatedCard>

        {/* Loadings Dynamiques */}
        <AnimatedCard className="mb-8" animation="flipInX" delay={4}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <Star className="h-6 w-6 mr-2 text-purple-600" />
              Loadings Dynamiques
            </h2>
            <p className="text-gray-600 mb-6">
              Différents types de loading avec animations
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <AnimatedButton
                variant="primary"
                onClick={() => handleLoadingDemo('spinner')}
              >
                Spinner
              </AnimatedButton>
              <AnimatedButton
                variant="success"
                onClick={() => handleLoadingDemo('pulse')}
              >
                Pulse
              </AnimatedButton>
              <AnimatedButton
                variant="warning"
                onClick={() => handleLoadingDemo('bounce')}
              >
                Bounce
              </AnimatedButton>
              <AnimatedButton
                variant="info"
                onClick={() => handleLoadingDemo('dots')}
              >
                Dots
              </AnimatedButton>
              <AnimatedButton
                variant="danger"
                onClick={() => handleLoadingDemo('wave')}
              >
                Wave
              </AnimatedButton>
              <AnimatedButton
                variant="secondary"
                onClick={() => handleLoadingDemo('refresh')}
              >
                Refresh
              </AnimatedButton>
              <AnimatedButton
                variant="outline"
                onClick={() => handleLoadingDemo('zap')}
              >
                Zap
              </AnimatedButton>
            </div>
            
            {showLoading && (
              <div className="bg-gray-100 rounded-lg p-8">
                <DynamicLoading type={loadingType} text="Chargement en cours..." />
              </div>
            )}
          </div>
        </AnimatedCard>

        {/* Cartes Animées */}
        <AnimatedCard className="mb-8" animation="slideUp" delay={5}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <Sparkles className="h-6 w-6 mr-2 text-pink-600" />
              Cartes avec Effets Hover
            </h2>
            <p className="text-gray-600 mb-6">
              Cartes avec différentes animations et effets au survol
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <AnimatedCard 
                hoverEffect="lift" 
                animation="fadeInUp"
                className="p-4 text-center"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Zap className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Hover Lift</h3>
                <p className="text-gray-600 text-sm">Effet de levée au survol</p>
              </AnimatedCard>
              
              <AnimatedCard 
                hoverEffect="scale" 
                animation="slideInLeft"
                className="p-4 text-center"
              >
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Heart className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Hover Scale</h3>
                <p className="text-gray-600 text-sm">Effet de zoom au survol</p>
              </AnimatedCard>
              
              <AnimatedCard 
                hoverEffect="glow" 
                animation="slideInRight"
                className="p-4 text-center"
              >
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Star className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Hover Glow</h3>
                <p className="text-gray-600 text-sm">Effet de brillance au survol</p>
              </AnimatedCard>
            </div>
          </div>
        </AnimatedCard>

        {/* Footer */}
        <div className="text-center animate-fade-in-up delay-600">
          <p className="text-gray-600">
            ✨ Toutes les alertes natives ont été remplacées par des composants dynamiques ! ✨
          </p>
        </div>
      </div>
    </div>
  );
};

export default DynamicDemo;
