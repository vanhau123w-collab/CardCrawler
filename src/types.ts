export type CardType = 
  | 'move' 
  | 'attack' 
  | 'defend' 
  | 'heal' 
  | 'energy' 
  | 'strength';

export type CardRarity = 'common' | 'uncommon' | 'rare';

export interface Card {
  id: string;
  name: string;
  type: CardType;
  cost: number;
  value: number;
  description: string;
  rarity: CardRarity;
  color: string;
}

export type TileType = 'start' | 'exit' | 'monster' | 'chest' | 'item' | 'empty';
export type TileStatus = 'hidden' | 'revealed' | 'visited';

export interface Tile {
  x: number;
  y: number;
  type: TileType;
  status: TileStatus;
  contentId?: string;
  value?: number; // e.g., gold amount, item quality
}

export type IntentType = 'attack' | 'defend' | 'buff';

export interface MonsterIntent {
  type: IntentType;
  value: number;
}

export interface Monster {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  damage: number;
  armor: number;
  intent: MonsterIntent;
  type: 'goblin' | 'skeleton' | 'orc' | 'dragon';
}

export type ItemType = 'heal' | 'energy' | 'strength' | 'armor';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  value: number;
  description: string;
  cost: number;
  quantity: number;
}

export interface CombatState {
  monster: Monster;
  logs: string[];
}

export interface ShopState {
  cards: Card[];
  items: Item[];
  removalCost: number;
}

export interface GameState {
  screen: 'start' | 'playing' | 'shop' | 'gameover' | 'victory';
  level: number;
  map: Tile[];
  playerX: number;
  playerY: number;
  playerHp: number;
  playerMaxHp: number;
  playerEnergy: number;
  playerMaxEnergy: number;
  playerArmor: number;
  playerGold: number;
  playerStrength: number; // temp strength buff
  inventory: Item[];
  deck: Card[];
  hand: Card[];
  drawPile: Card[];
  discardPile: Card[];
  combat: CombatState | null;
  shop: ShopState | null;
  logs: string[];
  lastVisitedX?: number; // for retreat mechanism
  lastVisitedY?: number;
  selectedCardId?: string; // for move target selection
}
