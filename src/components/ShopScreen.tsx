import React, { useState } from 'react';
import type { Card, Item, ShopState } from '../types';
import { CardItem } from './CardItem';
import { 
  Coins, Heart, Trash2, ArrowRight, X, 
  FlaskConical, Sparkles, BatteryCharging, Flame, ShieldCheck 
} from 'lucide-react';

interface ShopScreenProps {
  gold: number;
  playerHp: number;
  playerMaxHp: number;
  shop: ShopState;
  deck: Card[];
  onBuyCard: (card: Card) => void;
  onBuyItem: (item: Item) => void;
  onRemoveCard: (cardId: string) => void;
  onHeal: () => void;
  onNextLevel: () => void;
  healCost: number;
  healAmount: number;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({
  gold,
  playerHp,
  playerMaxHp,
  shop,
  deck,
  onBuyCard,
  onBuyItem,
  onRemoveCard,
  onHeal,
  onNextLevel,
  healCost,
  healAmount
}) => {
  const [isRemovingCard, setIsRemovingCard] = useState(false);

  // Count movement cards in deck
  const moveCardCount = deck.filter((c) => c.type === 'move').length;

  const canRemoveMoveCard = moveCardCount > 4;

  const getItemIcon = (type: Item['type']) => {
    const iconSize = 20;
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

  return (
    <div className="relative flex flex-col h-full w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl overflow-y-auto">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-wide">Dungeon Merchant</h1>
          <p className="text-xs text-slate-400 italic">"Ah, a living customer! What are you buying today?"</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-yellow-950/20 border border-yellow-950/60 font-bold text-yellow-500">
            <Coins size={18} className="animate-pulse" />
            <span>{gold} Gold</span>
          </div>
          <button
            onClick={onNextLevel}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-purple-500/10 hover:scale-102 transition-all"
          >
            <span>Next Level</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Grid Layout of Shop */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-grow mb-6">
        {/* Left Section: Cards For Sale */}
        <div className="md:col-span-2 flex flex-col gap-3">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-1.5 flex items-center gap-1.5">
            <Sparkles size={14} className="text-purple-400" />
            Cards For Sale
          </h3>
          {shop.cards.length === 0 ? (
            <div className="flex items-center justify-center flex-grow bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl p-6 text-slate-500 italic text-xs">
              Sold Out
            </div>
          ) : (
            <div className="flex flex-wrap gap-4 justify-start py-2">
              {shop.cards.map((card) => {
                const canAfford = gold >= 25; // cards cost 25 gold
                return (
                  <div key={card.id} className="flex flex-col items-center gap-2">
                    <CardItem 
                      card={card} 
                      onClick={() => onBuyCard(card)} 
                      canAfford={canAfford}
                    />
                    <button
                      disabled={!canAfford}
                      onClick={() => onBuyCard(card)}
                      className="flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg border border-yellow-950 bg-yellow-950/20 text-yellow-500 font-bold hover:bg-yellow-950/40 text-xxs disabled:opacity-40 disabled:pointer-events-none transition-all"
                    >
                      <Coins size={12} />
                      25 Gold
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Section: Potions & Services */}
        <div className="flex flex-col gap-5 bg-slate-900/20 border border-slate-900 rounded-2xl p-4">
          {/* Potions Shop */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-1 flex items-center gap-1.5">
              <FlaskConical size={14} className="text-red-400" />
              Consumables
            </h3>
            {shop.items.length === 0 ? (
              <span className="text-slate-600 italic text-xxs py-2">Sold Out</span>
            ) : (
              <div className="flex flex-col gap-2">
                {shop.items.map((item, index) => {
                  const canAfford = gold >= item.cost;
                  return (
                    <div 
                      key={`${item.id}-${index}`} 
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition-all"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <div className="p-1.5 bg-slate-900 rounded-lg border border-white/5 shrink-0">
                          {getItemIcon(item.type)}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="text-xxs font-bold text-white leading-normal truncate">{item.name}</span>
                          <span className="text-[0.6rem] text-slate-400 leading-normal truncate">{item.description}</span>
                        </div>
                      </div>
                      <button
                        disabled={!canAfford}
                        onClick={() => onBuyItem(item)}
                        className="flex items-center gap-0.5 px-2 py-1 rounded-lg border border-yellow-950 bg-yellow-950/20 text-yellow-500 font-bold hover:bg-yellow-950/40 text-xxs disabled:opacity-40 disabled:pointer-events-none shrink-0"
                      >
                        <Coins size={10} />
                        {item.cost}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Services Shop */}
          <div className="flex flex-col gap-2.5 mt-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-900 pb-1 flex items-center gap-1.5">
              <Trash2 size={14} className="text-blue-400" />
              Services
            </h3>
            <div className="flex flex-col gap-2">
              {/* Heal Service */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-900">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-emerald-950/30 rounded-lg border border-emerald-950 shrink-0">
                    <Heart size={18} className="text-emerald-400 fill-emerald-400/10" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xxs font-bold text-white">Heal +{healAmount} HP</span>
                    <span className="text-[0.6rem] text-slate-400">Current HP: {playerHp}/{playerMaxHp}</span>
                  </div>
                </div>
                <button
                  disabled={gold < healCost || playerHp >= playerMaxHp}
                  onClick={onHeal}
                  className="flex items-center gap-0.5 px-2 py-1 rounded-lg border border-yellow-950 bg-yellow-950/20 text-yellow-500 font-bold hover:bg-yellow-950/40 text-xxs disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Coins size={10} />
                  {healCost}
                </button>
              </div>

              {/* Remove Card Service */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-slate-900">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-rose-950/30 rounded-lg border border-rose-950 shrink-0">
                    <Trash2 size={18} className="text-rose-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xxs font-bold text-white">Remove Card</span>
                    <span className="text-[0.6rem] text-slate-400">Remove a card from deck.</span>
                  </div>
                </div>
                <button
                  disabled={gold < shop.removalCost}
                  onClick={() => setIsRemovingCard(true)}
                  className="flex items-center gap-0.5 px-2 py-1 rounded-lg border border-yellow-950 bg-yellow-950/20 text-yellow-500 font-bold hover:bg-yellow-950/40 text-xxs disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Coins size={10} />
                  {shop.removalCost}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card Deletion Sub-Overlay */}
      {isRemovingCard && (
        <div className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col p-6 rounded-3xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Trash2 className="text-red-500" size={20} />
                Purge Card
              </h2>
              <p className="text-xxs text-slate-400 mt-1">
                Select a card to destroy. Minimum 4 movement cards required. Current move cards: {moveCardCount}.
              </p>
            </div>
            <button
              onClick={() => setIsRemovingCard(false)}
              className="p-1 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Deck Grid */}
          <div className="flex-grow overflow-y-auto pr-1 pb-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 justify-center py-2">
              {deck.map((card) => {
                const isMoveCard = card.type === 'move';
                const canBeRemoved = !isMoveCard || canRemoveMoveCard;

                return (
                  <div key={card.id} className="relative flex flex-col items-center">
                    <div className={!canBeRemoved ? 'opacity-35 pointer-events-none' : ''}>
                      <CardItem 
                        card={card} 
                        onClick={() => {
                          if (canBeRemoved) {
                            onRemoveCard(card.id);
                            setIsRemovingCard(false);
                          }
                        }}
                      />
                    </div>
                    {!canBeRemoved && (
                      <span className="absolute bottom-2 text-center text-red-500 font-extrabold text-[0.55rem] bg-slate-950/90 px-1 py-0.5 rounded border border-red-950 max-w-[120px]">
                        Locked (Min 4 Move)
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ShopScreen;
