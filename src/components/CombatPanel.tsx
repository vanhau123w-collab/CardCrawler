import React, { useEffect, useRef } from 'react';
import type { CombatState } from '../types';
import { 
  Skull, Shield, Swords, ShieldAlert, 
  Flame, Heart, ChevronRight 
} from 'lucide-react';

interface CombatPanelProps {
  combat: CombatState;
  playerArmor: number;
  playerStrength: number;
}

export const CombatPanel: React.FC<CombatPanelProps> = ({
  combat,
  playerArmor,
  playerStrength
}) => {
  const { monster, logs } = combat;
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll combat logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Monster stats percentage
  const hpPct = Math.max(0, (monster.hp / monster.maxHp) * 100);

  // Get monster visual styles
  const getMonsterVisual = () => {
    switch (monster.type) {
      case 'goblin':
        return {
          bg: 'linear-gradient(135deg, #14532d 0%, #064e3b 100%)',
          color: '#4ade80',
          shadow: '0 0 20px rgba(74, 222, 128, 0.2)',
        };
      case 'skeleton':
        return {
          bg: 'linear-gradient(135deg, #374151 0%, #1f2937 100%)',
          color: '#d1d5db',
          shadow: '0 0 20px rgba(209, 213, 221, 0.15)',
        };
      case 'orc':
        return {
          bg: 'linear-gradient(135deg, #7c2d12 0%, #451a03 100%)',
          color: '#f97316',
          shadow: '0 0 20px rgba(249, 115, 22, 0.2)',
        };
      case 'dragon':
        return {
          bg: 'linear-gradient(135deg, #581c87 0%, #3b0764 100%)',
          color: '#a855f7',
          shadow: '0 0 30px rgba(168, 85, 247, 0.35)',
        };
      default:
        return {
          bg: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          color: '#94a3b8',
          shadow: 'none',
        };
    }
  };

  const monsterVisual = getMonsterVisual();

  // Render intent indicator
  const renderIntent = () => {
    const iconSize = 18;
    switch (monster.intent.type) {
      case 'attack':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-950/45 border border-red-800 text-red-400 font-bold animate-pulse text-xs">
            <Swords size={iconSize} />
            <span>Attack: {monster.intent.value}</span>
          </div>
        );
      case 'defend':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-950/45 border border-blue-800 text-blue-400 font-bold animate-pulse text-xs">
            <Shield size={iconSize} />
            <span>Defend: +{monster.intent.value} Armor</span>
          </div>
        );
      case 'buff':
        return (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-950/45 border border-pink-800 text-pink-400 font-bold animate-pulse text-xs">
            <Flame size={iconSize} />
            <span>Buff: +{monster.intent.value} Str</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md bg-slate-950/80 border border-slate-800 rounded-2xl p-4 shadow-2xl justify-between overflow-hidden">
      {/* Monster HUD Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-xl font-bold tracking-wide text-white flex items-center gap-2">
              <Skull className="text-red-500 animate-pulse" size={20} />
              {monster.name}
            </h2>
            <span className="text-xxs font-medium text-slate-500 capitalize">{monster.type} monster</span>
          </div>
          {renderIntent()}
        </div>

        {/* Monster HP Bar */}
        <div className="relative mb-3 bg-slate-900 border border-slate-800 rounded-lg p-2 flex flex-col gap-1.5">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-300 px-1">
            <div className="flex items-center gap-1">
              <Heart size={14} className="text-red-500 fill-red-500/20" />
              <span>HP: {monster.hp}/{monster.maxHp}</span>
            </div>
            {monster.armor > 0 && (
              <div className="flex items-center gap-1 text-blue-400 font-bold">
                <Shield size={14} className="fill-blue-500/20" />
                <span>Armor: {monster.armor}</span>
              </div>
            )}
          </div>
          {/* Progress bar container */}
          <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden border border-slate-900">
            <div 
              className="bg-gradient-to-r from-red-600 to-red-500 h-full rounded-full transition-all duration-300 shadow-[0_0_5px_rgba(239,68,68,0.5)]"
              style={{ width: `${hpPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Monster Visual Box */}
      <div 
        className="relative flex items-center justify-center flex-grow my-2 rounded-xl overflow-hidden border border-slate-800"
        style={{
          background: monsterVisual.bg,
          boxShadow: monsterVisual.shadow,
          minHeight: '140px',
        }}
      >
        {/* Animated background rings */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)] pointer-events-none" />
        
        {/* Glow effect */}
        <div 
          className="relative flex items-center justify-center p-6 rounded-full bg-slate-950/40 border border-white/10"
          style={{ animation: 'pulse-glow 3s infinite' }}
        >
          <Skull size={48} style={{ color: monsterVisual.color }} className="drop-shadow-lg" />
        </div>

        {/* Temporary status badges */}
        {playerStrength > 0 && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 text-xxs font-bold text-pink-400 bg-pink-950/80 px-2 py-0.5 rounded border border-pink-900 shadow">
            <Flame size={12} />
            <span>Player Str: +{playerStrength}</span>
          </div>
        )}
        
        {playerArmor > 0 && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 text-xxs font-bold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-900 shadow">
            <Shield size={12} />
            <span>Player Armor: {playerArmor}</span>
          </div>
        )}
      </div>

      {/* Combat Log Consoles */}
      <div className="flex flex-col flex-grow max-h-[140px] mt-2 mb-4 bg-slate-950 border border-slate-900 rounded-xl p-3 overflow-y-auto">
        <h4 className="text-xxs font-extrabold uppercase tracking-wider text-slate-500 mb-2 border-b border-slate-900 pb-1 flex items-center gap-1">
          <ShieldAlert size={10} />
          Battle Log
        </h4>
        <div className="flex flex-col gap-1.5 font-mono text-[0.7rem] text-slate-300">
          {logs.map((log, index) => {
            const isMonsterLog = log.startsWith('[Monster]');
            const isPlayerLog = log.startsWith('[Player]');
            let logColor = 'text-slate-300';
            let displayText = log;

            if (isMonsterLog) {
              logColor = 'text-red-400';
              displayText = log.replace('[Monster] ', '');
            } else if (isPlayerLog) {
              logColor = 'text-green-400';
              displayText = log.replace('[Player] ', '');
            }

            return (
              <div key={index} className={`flex items-start gap-1 leading-normal ${logColor}`}>
                <ChevronRight size={10} className="mt-0.5 shrink-0 opacity-50" />
                <span>{displayText}</span>
              </div>
            );
          })}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* Combat Action Footer */}
      <div className="w-full text-center py-2 px-3 rounded-xl border border-red-950/60 bg-red-950/15 text-red-400 font-semibold text-xxs leading-normal">
        🏃‍♂️ Để chạy trốn (Rút lui), hãy click chọn thẻ bài <b>Move</b> dưới tay bài, sau đó click chọn ô kề cạnh màu xanh lá trên bản đồ.
      </div>
    </div>
  );
};
export default CombatPanel;
