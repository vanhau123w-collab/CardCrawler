import React, { useEffect, useRef } from 'react';
import { Terminal, ChevronRight } from 'lucide-react';

interface GameLogProps {
  logs: string[];
}

export const GameLog: React.FC<GameLogProps> = ({ logs }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogStyle = (log: string) => {
    const lower = log.toLowerCase();
    if (lower.includes('gold') || lower.includes('coins')) {
      return 'text-yellow-400 font-medium';
    }
    if (lower.includes('heal') || lower.includes('potions') || lower.includes('hp')) {
      return 'text-emerald-400';
    }
    if (lower.includes('monster') || lower.includes('goblin') || lower.includes('skeleton') || lower.includes('orc') || lower.includes('dragon') || lower.includes('combat') || lower.includes('damage')) {
      return 'text-rose-400';
    }
    if (lower.includes('exit') || lower.includes('level') || lower.includes('dungeon') || lower.includes('cleared')) {
      return 'text-purple-400 font-bold';
    }
    if (lower.includes('chest') || lower.includes('discovered') || lower.includes('found')) {
      return 'text-amber-400';
    }
    return 'text-slate-300';
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-950/75 border border-slate-900 rounded-2xl p-4 shadow-xl overflow-hidden">
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pb-1.5 border-b border-slate-900 flex items-center gap-1.5 shrink-0">
        <Terminal size={14} className="text-slate-500" />
        Activity Feed
      </h3>

      <div 
        ref={containerRef}
        className="flex-grow min-h-0 overflow-y-auto pr-1 flex flex-col gap-1.5 font-mono text-[0.7rem] leading-relaxed"
      >
        {logs.length === 0 ? (
          <div className="text-slate-600 italic text-xxs py-2">
            No activities recorded. Start moving to explore the dungeon!
          </div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className={`flex items-start gap-1 ${getLogStyle(log)}`}>
              <ChevronRight size={10} className="mt-0.5 shrink-0 opacity-40 text-slate-500" />
              <span>{log}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default GameLog;
