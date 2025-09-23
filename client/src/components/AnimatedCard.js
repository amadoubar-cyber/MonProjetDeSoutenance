import React, { useState } from 'react';

const AnimatedCard = ({ 
  children, 
  className = '',
  hoverEffect = 'lift',
  animation = 'fadeInUp',
  delay = 0,
  onClick,
  ...props 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getHoverClasses = () => {
    const effects = {
      lift: 'hover-lift',
      scale: 'hover-scale',
      glow: 'hover-glow',
      card: 'card-hover',
      none: ''
    };
    return effects[hoverEffect] || effects.lift;
  };

  const getAnimationClasses = () => {
    const animations = {
      fadeInUp: 'animate-fade-in-up',
      slideInLeft: 'animate-slide-in-left',
      slideInRight: 'animate-slide-in-right',
      slideUp: 'animate-slide-up',
      zoomIn: 'animate-zoom-in',
      flipInX: 'animate-flip-in-x',
      fadeInScale: 'animate-fade-in-scale',
      slideDown: 'animate-slide-down',
      none: ''
    };
    return animations[animation] || animations.fadeInUp;
  };

  const getDelayClass = () => {
    if (delay === 0) return '';
    return `delay-${Math.min(delay * 100, 1000)}`;
  };

  const baseClasses = `
    bg-white rounded-lg shadow-md border border-gray-200
    transition-all duration-300 ease-in-out
    ${getHoverClasses()}
    ${getAnimationClasses()}
    ${getDelayClass()}
    ${onClick ? 'cursor-pointer' : ''}
    ${isHovered && hoverEffect === 'card' ? 'shadow-xl' : ''}
  `;

  const classes = `${baseClasses} ${className}`.trim();

  return (
    <div
      className={classes}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};

export default AnimatedCard;
