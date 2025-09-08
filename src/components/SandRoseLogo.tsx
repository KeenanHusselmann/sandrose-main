import React from 'react';

interface SandRoseLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SandRoseLogo: React.FC<SandRoseLogoProps> = ({ className = "", size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className={`${sizeClasses[size]} relative`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          {/* Rose outline */}
          <path
            d="M32 8 C40 8, 48 16, 48 24 C48 32, 40 40, 32 48 C24 40, 16 32, 16 24 C16 16, 24 8, 32 8 Z"
            fill="#D4AF37"
            opacity="0.8"
          />
          {/* Inner rose petals */}
          <path
            d="M32 12 C36 12, 40 16, 40 20 C40 24, 36 28, 32 32 C28 28, 24 24, 24 20 C24 16, 28 12, 32 12 Z"
            fill="#F4E4BC"
          />
          {/* Center of rose */}
          <circle cx="32" cy="22" r="4" fill="#DAA520" />
          {/* Stem */}
          <rect x="30" y="40" width="4" height="16" fill="#8B7355" />
          {/* Leaves */}
          <ellipse cx="26" cy="45" rx="6" ry="3" fill="#6B8E23" transform="rotate(-30 26 45)" />
          <ellipse cx="38" cy="48" rx="6" ry="3" fill="#6B8E23" transform="rotate(30 38 48)" />
        </svg>
      </div>
      <div className="text-left">
        <div className={`font-bold text-primary ${size === 'sm' ? 'text-lg' : size === 'md' ? 'text-xl' : 'text-2xl'}`}>
          Sand Rose
        </div>
        <div className={`font-light text-muted-foreground ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
          Luxury Guesthouse
        </div>
      </div>
    </div>
  );
};

export default SandRoseLogo;
