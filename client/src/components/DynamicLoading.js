import React from 'react';
import { Loader2, RefreshCw, Zap } from 'lucide-react';

const DynamicLoading = ({ 
  type = 'spinner',
  size = 'md',
  text = 'Chargement...',
  className = ''
}) => {
  const getSizeClasses = () => {
    const sizes = {
      sm: 'h-4 w-4',
      md: 'h-8 w-8',
      lg: 'h-12 w-12',
      xl: 'h-16 w-16'
    };
    return sizes[size] || sizes.md;
  };

  const getTextSizeClasses = () => {
    const sizes = {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl'
    };
    return sizes[size] || sizes.md;
  };

  const renderSpinner = () => (
    <div className="flex flex-col items-center justify-center space-y-3">
      <Loader2 className={`${getSizeClasses()} animate-spin text-blue-600`} />
      <p className={`${getTextSizeClasses()} text-gray-600 animate-pulse`}>
        {text}
      </p>
    </div>
  );

  const renderPulse = () => (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className={`${getSizeClasses()} bg-blue-600 rounded-full animate-pulse-slow`}></div>
      <p className={`${getTextSizeClasses()} text-gray-600 animate-pulse`}>
        {text}
      </p>
    </div>
  );

  const renderBounce = () => (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className="flex space-x-1">
        <div className={`h-3 w-3 bg-blue-600 rounded-full animate-bounce`}></div>
        <div className={`h-3 w-3 bg-blue-600 rounded-full animate-bounce delay-100`}></div>
        <div className={`h-3 w-3 bg-blue-600 rounded-full animate-bounce delay-200`}></div>
      </div>
      <p className={`${getTextSizeClasses()} text-gray-600 animate-pulse`}>
        {text}
      </p>
    </div>
  );

  const renderDots = () => (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className={`${getTextSizeClasses()} text-blue-600 loading-dots`}>
        ●●●
      </div>
      <p className={`${getTextSizeClasses()} text-gray-600 animate-pulse`}>
        {text}
      </p>
    </div>
  );

  const renderWave = () => (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className="flex space-x-1">
        <div className="h-2 w-2 bg-blue-600 rounded-full animate-pulse"></div>
        <div className="h-3 w-2 bg-blue-600 rounded-full animate-pulse delay-100"></div>
        <div className="h-4 w-2 bg-blue-600 rounded-full animate-pulse delay-200"></div>
        <div className="h-3 w-2 bg-blue-600 rounded-full animate-pulse delay-300"></div>
        <div className="h-2 w-2 bg-blue-600 rounded-full animate-pulse delay-400"></div>
      </div>
      <p className={`${getTextSizeClasses()} text-gray-600 animate-pulse`}>
        {text}
      </p>
    </div>
  );

  const renderRefresh = () => (
    <div className="flex flex-col items-center justify-center space-y-3">
      <RefreshCw className={`${getSizeClasses()} animate-spin text-blue-600`} />
      <p className={`${getTextSizeClasses()} text-gray-600 animate-pulse`}>
        {text}
      </p>
    </div>
  );

  const renderZap = () => (
    <div className="flex flex-col items-center justify-center space-y-3">
      <Zap className={`${getSizeClasses()} animate-pulse text-yellow-500`} />
      <p className={`${getTextSizeClasses()} text-gray-600 animate-pulse`}>
        {text}
      </p>
    </div>
  );

  const renderLoading = () => {
    switch (type) {
      case 'spinner':
        return renderSpinner();
      case 'pulse':
        return renderPulse();
      case 'bounce':
        return renderBounce();
      case 'dots':
        return renderDots();
      case 'wave':
        return renderWave();
      case 'refresh':
        return renderRefresh();
      case 'zap':
        return renderZap();
      default:
        return renderSpinner();
    }
  };

  return (
    <div className={`flex items-center justify-center p-8 ${className}`}>
      {renderLoading()}
    </div>
  );
};

export default DynamicLoading;
