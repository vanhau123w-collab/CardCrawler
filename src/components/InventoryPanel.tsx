import React from 'react';
import type { Item } from '../types';
import { 
  Heart, Shield, Zap, Coins, Flame, 
  FlaskConical, Sparkles, BatteryCharging, ShieldCheck 
} from 'lucide-react';

interface InventoryPanelProps {
  level: number;
  playerHp: number;
  playerMaxHp: number;
  playerEnergy: number;
  playerMaxEnergy: number;
  playerArmor: number;
  playerGold: number;
  playerStrength: number;
  inventory: Item[];
  onUseItem?: (item: Item) => void;
}

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  level,
  playerHp,
  playerMaxHp,
  playerEnergy,
  playerMaxEnergy,
  playerArmor,
  playerGold,
  playerStrength,
  inventory,
  onUseItem
}) => {
  const hpPct = Math.max(0, (playerHp / playerMaxHp) * 100);

  const getItemIcon = (type: Item['type']) => {
    const iconSize = 16;
    switch (type) {
      case 'heal':
        return <FlaskConical size={iconSize} className="text-red-400" />;
      case 'energy':
        return <BatteryCharging size={iconSize} className="text-purple-400" />;
      case 'strength':
        return <Flame size={iconSize} className="text-pink-400" />;
      case 'armor':
        return <ShieldCheck size={iconSize} className="text-blue-400" />;
      default:
        return <Sparkles size={iconSize} />;
    }
  };

  const getSlotColor = (type: Item['type']) => {
    switch (type) {
      case 'heal': return 'border-red-950 hover:border-red-800 bg-red-950/10';
      case 'energy': return 'border-purple-950 hover:border-purple-800 bg-purple-950/10';
      case 'strength': return 'border-pink-950 hover:border-pink-800 bg-pink-950/10';
      case 'armor': return 'border-blue-950 hover:border-blue-800 bg-blue-950/10';
      default: return 'border-slate-800 bg-slate-900/40';
    }
  };

  return (
    <div className="w-full flex flex-col gap-3 p-4 glass-panel border border-slate-800 rounded-2xl shadow-xl">
      {/* Top HUD Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left Side: Level & HP */}
        <div className="flex items-center gap-4 flex-grow sm:flex-grow-0">
          {/* Level Circle */}
          <div className="flex flex-col items-center justify-center shrink-0 w-12 h-12 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[0.55rem] font-bold text-slate-500 uppercase tracking-widest leading-none mb-0.5">TẦNG</span>
            <span className="text-lg font-extrabold text-white leading-none">{level}</span>
          </div>

          {/* Player HP */}
          <div className="flex flex-col flex-grow min-w-[140px] max-w-[200px] gap-1">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-300">
              <div className="flex items-center gap-1">
                <Heart size={14} className="text-red-500 fill-red-500/20" />
                <span>MÁU: {playerHp}/{playerMaxHp}</span>
              </div>
              {playerArmor > 0 && (
                <div className="flex items-center gap-1 text-blue-400 font-bold">
                  <Shield size={14} className="fill-blue-500/20" />
                  <span>GIÁP: {playerArmor}</span>
                </div>
              )}
            </div>
            {/* HP progress container */}
            <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden border border-slate-900">
              <div 
                className="bg-gradient-to-r from-emerald-600 to-emerald-500 h-full rounded-full transition-all duration-300 shadow-[0_0_5px_rgba(16,185,129,0.4)]"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {/* Player Temp Strength Indicator */}
          {playerStrength > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-pink-900/60 bg-pink-950/25 text-pink-400 text-xs font-bold animate-pulse shadow">
              <Flame size={14} className="text-pink-400" />
              <span>SỨC MẠNH: +{playerStrength}</span>
            </div>
          )}
        </div>

        {/* Right Side: Energy & Gold */}
        <div className="flex items-center gap-5">
          {/* Energy Icons */}
          <div className="flex flex-col items-end gap-1">
            <span className="text-[0.6rem] font-bold text-slate-500 uppercase tracking-widest">NĂNG LƯỢNG</span>
            <div className="flex items-center gap-1">
              {Array.from({ length: playerMaxEnergy }).map((_, i) => (
                <Zap 
                  key={i} 
                  size={14} 
                  className={`transition-all duration-300 ${
                    i < playerEnergy 
                      ? 'text-purple-400 fill-purple-400/40 drop-shadow-[0_0_4px_rgba(168,85,247,0.8)] scale-110' 
                      : 'text-slate-850 scale-95 opacity-20'
                  }`}
                />
              ))}
              <span className="text-xs font-bold text-white ml-1">
                {playerEnergy}/{playerMaxEnergy}
              </span>
            </div>
          </div>

          {/* Gold Display */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-yellow-950/15 border border-yellow-950/50">
            <Coins size={18} className="text-yellow-500 animate-spin" style={{ animationDuration: '6s' }} />
            <div className="flex flex-col">
              <span className="text-[0.55rem] font-bold text-yellow-600/70 uppercase leading-none mb-0.5">VÀNG</span>
              <span className="text-sm font-extrabold text-yellow-500 leading-none">{playerGold}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-800/40 w-full" />

      {/* Bottom: Inventory Items List */}
      <div>
        <h4 className="text-[0.68rem] font-extrabold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
          🎒 TÚI ĐỒ (VẬT PHẨM DÙNG TRONG TRẬN ĐẤU - CLICK ĐỂ SỬ DỤNG)
        </h4>
        
        {inventory.length === 0 ? (
          <div className="text-xxs font-medium text-slate-600 italic py-2">
            Túi đồ hiện đang trống. Hãy mở rương báu (Chest) trên bản đồ hoặc ghé Cửa hàng (Merchant Shop) để mua bình thuốc hỗ trợ nhé!
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {inventory.map((item) => {
              const borderBgClass = getSlotColor(item.type);
              return (
                <button
                  key={item.id}
                  onClick={() => onUseItem && onUseItem(item)}
                  className={`flex items-center justify-between p-2 rounded-xl border transition-all duration-200 text-left ${borderBgClass} hover:scale-102 hover:shadow-[0_0_8px_rgba(255,255,255,0.02)]`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="shrink-0 p-1 bg-slate-950/50 rounded-lg border border-white/5">
                      {getItemIcon(item.type)}
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-xxs font-bold text-white truncate">{item.name}</span>
                      <span className="text-[0.6rem] text-slate-400 truncate">{item.description}</span>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center justify-center min-w-5 h-5 rounded-full bg-slate-950 border border-white/10 text-white font-extrabold text-xxs px-1 shadow ml-1.5">
                    x{item.quantity}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default InventoryPanel;
