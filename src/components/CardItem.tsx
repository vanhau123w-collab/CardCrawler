import React from 'react';
import type { Card } from '../types';
import { 
  Compass, Swords, Shield, Heart, Zap, Flame 
} from 'lucide-react';

interface CardItemProps {
  card: Card;
  onClick?: () => void;
  disabled?: boolean;
  canAfford?: boolean;
  selected?: boolean;
  style?: React.CSSProperties;
}

export const CardItem: React.FC<CardItemProps> = ({ 
  card, 
  onClick, 
  disabled = false,
  canAfford = true,
  selected = false,
  style
}) => {
  // Select icon based on card type
  const getIcon = () => {
    const iconSize = 28;
    switch (card.type) {
      case 'move':
        return <Compass size={iconSize} className="text-blue-400 animate-spin" style={{ animationDuration: '12s' }} />;
      case 'attack':
        return <Swords size={iconSize} className="text-red-400" />;
      case 'defend':
        return <Shield size={iconSize} className="text-green-400" />;
      case 'heal':
        return <Heart size={iconSize} className="text-yellow-400" />;
      case 'energy':
        return <Zap size={iconSize} className="text-purple-400" />;
      case 'strength':
        return <Flame size={iconSize} className="text-pink-400" />;
      default:
        return <Zap size={iconSize} />;
    }
  };

  // Get gradient/glow color based on rarity
  const getRarityStyles = () => {
    switch (card.rarity) {
      case 'rare':
        return {
          border: '2px solid #a855f7', // purple
          boxShadow: '0 0 10px rgba(168, 85, 247, 0.3)',
          cardBg: 'linear-gradient(180deg, #18112b 0%, #0f1322 100%)',
          badgeBg: 'rgba(168, 85, 247, 0.2)',
          badgeColor: '#c084fc',
        };
      case 'uncommon':
        return {
          border: '2px solid #3b82f6', // blue
          boxShadow: '0 0 8px rgba(59, 130, 246, 0.25)',
          cardBg: 'linear-gradient(180deg, #0e1a35 0%, #0f1322 100%)',
          badgeBg: 'rgba(59, 130, 246, 0.2)',
          badgeColor: '#60a5fa',
        };
      case 'common':
      default:
        return {
          border: '2px solid #4b5563', // gray
          boxShadow: 'none',
          cardBg: 'linear-gradient(180deg, #13192e 0%, #0f1322 100%)',
          badgeBg: 'rgba(75, 85, 99, 0.2)',
          badgeColor: '#9ca3af',
        };
    }
  };

  const styles = getRarityStyles();
  const isPlayable = !disabled && canAfford;

  // Selected state styling overrides
  const cardBorder = selected ? '3px solid #fbbf24' : styles.border;
  const cardShadow = selected ? '0 0 22px rgba(251, 191, 36, 0.85)' : (isPlayable ? styles.boxShadow : 'none');

  return (
    <div
      onClick={isPlayable && onClick ? onClick : undefined}
      className={`relative flex flex-col justify-between p-3 rounded-xl card-draw-anim select-none cursor-pointer transition-all duration-300 ${
        selected ? '-translate-y-6 scale-105' : ''
      } ${
        isPlayable && !selected
          ? 'hover:-translate-y-5 hover:scale-105 active:scale-95 active:translate-y-0' 
          : (selected ? 'hover:scale-105' : 'opacity-55 cursor-not-allowed')
      }`}
      style={{
        width: '135px',
        height: '190px',
        background: styles.cardBg,
        border: cardBorder,
        boxShadow: cardShadow,
        borderRadius: '12px',
        boxSizing: 'border-box',
        transform: `translate(var(--card-translate-x, 0px), var(--card-translate-y, 0px)) rotate(var(--card-rotate, 0deg))`,
        ...style,
      }}
    >
      {/* Energy Cost Circle */}
      <div 
        className="absolute -top-2 -left-2 flex items-center justify-center font-bold text-white shadow-md"
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #a855f7 0%, #6d28d9 100%)',
          fontSize: '0.85rem',
          border: '2px solid #2e3856',
          boxShadow: '0 2px 5px rgba(0,0,0,0.5)',
        }}
      >
        {card.cost}
      </div>

      {/* Rarity Badge */}
      <div className="flex justify-end">
        <span 
          className="text-xxs px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: styles.badgeBg,
            color: styles.badgeColor,
            fontSize: '0.6rem',
          }}
        >
          {card.rarity}
        </span>
      </div>

      {/* Card Illustration & Icon */}
      <div 
        className="flex items-center justify-center my-1 rounded-lg"
        style={{
          height: '55px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        {getIcon()}
      </div>

      {/* Card Info */}
      <div className="flex flex-col flex-grow justify-between text-center mt-1">
        <h4 className="text-white font-bold tracking-wide text-xs leading-tight line-clamp-1">
          {card.name}
        </h4>
        <p className="text-xxs text-gray-300 font-medium leading-normal my-1 overflow-hidden line-clamp-3 text-left px-1" style={{ fontSize: '0.68rem' }}>
          {card.description}
        </p>
      </div>

      {/* Energy Warn overlay when not enough energy */}
      {!canAfford && !disabled && (
        <div className="absolute inset-0 bg-red-900/10 rounded-xl pointer-events-none flex items-center justify-center">
          <span className="text-red-400 text-xxs font-bold uppercase tracking-wider bg-red-950/80 px-2 py-0.5 rounded border border-red-800">
            No Energy
          </span>
        </div>
      )}
    </div>
  );
};
export default CardItem;
