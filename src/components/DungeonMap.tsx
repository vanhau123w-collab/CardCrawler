import React from 'react';
import type { Tile } from '../types';
import { 
  Flame, DoorOpen, Skull, Gift, Coins, 
  FlaskConical, Footprints, ShieldQuestion
} from 'lucide-react';

interface DungeonMapProps {
  map: Tile[];
  playerX: number;
  playerY: number;
  onTileClick?: (tile: Tile) => void;
  validMoveTargets: { x: number; y: number }[];
  combatActive: boolean;
}

export const DungeonMap: React.FC<DungeonMapProps> = ({
  map,
  playerX,
  playerY,
  onTileClick,
  validMoveTargets,
  combatActive
}) => {
  // Sort tiles to ensure correct 4x4 rendering order: row-by-row (y: 0 to 3, x: 0 to 3)
  const sortedTiles = [...map].sort((a, b) => {
    if (a.y !== b.y) return a.y - b.y;
    return a.x - b.x;
  });

  const getTileContent = (tile: Tile) => {
    const isPlayer = tile.x === playerX && tile.y === playerY;
    const iconSize = 24;

    if (isPlayer) {
      return (
        <div className="relative flex items-center justify-center w-full h-full rounded-lg bg-yellow-500/20" style={{ animation: 'pulse-player 2s infinite' }}>
          <div className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 rounded-full bg-yellow-500 text-black text-xxs font-extrabold shadow border border-black">
            P
          </div>
          <Flame size={28} className="text-yellow-400 fill-yellow-500/30" />
        </div>
      );
    }

    if (tile.status === 'hidden') {
      return (
        <div className="flex items-center justify-center w-full h-full text-slate-700 bg-slate-950/60 rounded-lg border border-slate-900">
          <ShieldQuestion size={20} className="opacity-40 animate-pulse" />
        </div>
      );
    }

    // Revealed or Visited
    switch (tile.type) {
      case 'start':
        return (
          <div className="flex flex-col items-center justify-center w-full h-full text-emerald-400 bg-emerald-950/20 rounded-lg">
            <Flame size={iconSize} className="opacity-70" />
            <span className="text-xxs font-medium mt-0.5" style={{ fontSize: '0.6rem' }}>Camp</span>
          </div>
        );
      case 'exit':
        return (
          <div className="flex flex-col items-center justify-center w-full h-full text-purple-400 bg-purple-950/30 rounded-lg border border-purple-800/40 animate-pulse">
            <DoorOpen size={iconSize} className="text-purple-400" />
            <span className="text-xxs font-bold mt-0.5 text-purple-300" style={{ fontSize: '0.6rem' }}>EXIT</span>
          </div>
        );
      case 'monster':
        return (
          <div className="flex flex-col items-center justify-center w-full h-full text-red-400 bg-red-950/20 rounded-lg border border-red-950/50 hover:bg-red-950/30 transition-colors">
            <Skull size={iconSize} className="animate-bounce" style={{ animationDuration: '3s' }} />
            <span className="text-xxs font-bold mt-0.5 text-red-500" style={{ fontSize: '0.6rem' }}>MONSTER</span>
          </div>
        );
      case 'chest':
        return (
          <div className="flex flex-col items-center justify-center w-full h-full text-amber-400 bg-amber-950/20 rounded-lg border border-amber-950/40 hover:bg-amber-950/30 transition-colors">
            <Gift size={iconSize} className="text-amber-400" />
            <span className="text-xxs font-medium mt-0.5 text-amber-500" style={{ fontSize: '0.6rem' }}>CHEST</span>
          </div>
        );
      case 'item':
        if (tile.contentId === 'gold') {
          return (
            <div className="flex flex-col items-center justify-center w-full h-full text-yellow-400 bg-yellow-950/10 rounded-lg border border-yellow-950/30">
              <Coins size={iconSize} className="text-yellow-500" />
              <span className="text-xxs font-medium mt-0.5 text-yellow-500" style={{ fontSize: '0.6rem' }}>+{tile.value}G</span>
            </div>
          );
        } else {
          return (
            <div className="flex flex-col items-center justify-center w-full h-full text-teal-400 bg-teal-950/15 rounded-lg border border-teal-950/30">
              <FlaskConical size={iconSize} className="text-teal-400" />
              <span className="text-xxs font-medium mt-0.5 text-teal-400" style={{ fontSize: '0.6rem' }}>POTION</span>
            </div>
          );
        }
      case 'empty':
      default:
        return (
          <div className="flex items-center justify-center w-full h-full text-slate-600 bg-slate-900/10 rounded-lg">
            {tile.status === 'visited' ? (
              <Footprints size={16} className="opacity-20" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-slate-800 opacity-30" />
            )}
          </div>
        );
    }
  };

  const isValidTarget = (tile: Tile) => {
    return validMoveTargets.some((t) => t.x === tile.x && t.y === tile.y);
  };

  const getTileStyles = (tile: Tile) => {
    const isPlayer = tile.x === playerX && tile.y === playerY;
    
    if (isPlayer) {
      return {
        borderColor: 'var(--accent-gold)',
        cursor: 'default',
      };
    }

    if (tile.status === 'hidden') {
      return {
        borderColor: 'rgba(255,255,255,0.02)',
        cursor: 'not-allowed',
      };
    }

    const isTarget = isValidTarget(tile);

    return {
      borderColor: isTarget ? 'var(--accent-green)' : 'rgba(255,255,255,0.06)',
      cursor: isTarget ? 'pointer' : 'default',
      backgroundColor: isTarget ? 'rgba(16, 185, 129, 0.04)' : 'rgba(255,255,255,0.01)',
      transform: isTarget ? 'scale(1)' : 'scale(1)',
    };
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 glass-panel border border-slate-800 rounded-2xl w-full max-w-md aspect-square shadow-xl">
      <div 
        className="grid grid-cols-4 grid-rows-4 gap-3 w-full h-full"
        style={{
          aspectRatio: '1',
        }}
      >
        {sortedTiles.map((tile) => {
          const isTarget = isValidTarget(tile);
          const style = getTileStyles(tile);

          return (
            <div
              key={`${tile.x}-${tile.y}`}
              onClick={() => isTarget && onTileClick && onTileClick(tile)}
              className={`relative flex items-center justify-center p-1 rounded-xl border transition-all duration-300 ${
                tile.status === 'revealed' ? 'tile-reveal' : ''
              } ${isTarget ? 'tile-adjacent hover:bg-emerald-950/20 hover:border-emerald-500/60 hover:shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:scale-102' : ''}`}
              style={{
                ...style,
                boxSizing: 'border-box',
              }}
            >
              {getTileContent(tile)}
              {isTarget && (
                <div 
                  className="absolute bottom-1 px-1 py-0.5 rounded bg-emerald-500 text-black font-extrabold pointer-events-none leading-none scale-90 border border-black/10 text-center"
                  style={{ fontSize: '0.55rem' }}
                >
                  {combatActive ? "RÚT LUI" : "ĐI TIẾP"}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default DungeonMap;
