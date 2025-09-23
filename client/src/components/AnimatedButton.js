import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

const AnimatedButton = ({ 
  children, 
  onClick, 
  loading = false, 
  disabled = false,
  variant = 'primary',
  size = 'md',
  animation = 'none',
  className = '',
  ...props 
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = (e) => {
    if (!disabled && !loading && onClick) {
      setIsPressed(true);
      setTimeout(() => setIsPressed(false), 150);
      onClick(e);
    }
  };

  const getVariantClasses = () => {
    const variants = {
      primary: 'bg-blue-600 hover:bg-blue-700 text-white',
      secondary: 'bg-gray-600 hover:bg-gray-700 text-white',
      success: 'bg-green-600 hover:bg-green-700 text-white',
      danger: 'bg-red-600 hover:bg-red-700 text-white',
      warning: 'bg-yellow-600 hover:bg-yellow-700 text-white',
      info: 'bg-cyan-600 hover:bg-cyan-700 text-white',
      outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white',
      ghost: 'text-blue-600 hover:bg-blue-50'
    };
    return variants[variant] || variants.primary;
  };

  const getSizeClasses = () => {
    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
      xl: 'px-8 py-4 text-xl'
    };
    return sizes[size] || sizes.md;
  };

  const getAnimationClasses = () => {
    const animations = {
      none: '',
      pulse: 'animate-pulse-slow',
      bounce: 'animate-bounce-slow',
      wiggle: isPressed ? 'animate-wiggle' : '',
      glow: 'animate-glow',
      heartbeat: 'animate-heartbeat'
    };
    return animations[animation] || animations.none;
  };

  const baseClasses = `
    inline-flex items-center justify-center
    font-medium rounded-lg
    transition-all duration-200 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    ${isPressed ? 'button-press' : ''}
    hover-lift
  `;

  const classes = `
    ${baseClasses}
    ${getVariantClasses()}
    ${getSizeClasses()}
    ${getAnimationClasses()}
    ${className}
  `.trim();

  return (
    <button
      className={classes}
      onClick={handleClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <Loader2 className="animate-spin h-4 w-4 mr-2" />
      )}
      {children}
    </button>
  );
};

export default AnimatedButton;
