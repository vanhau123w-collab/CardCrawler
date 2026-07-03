import type { Card, Tile, TileType, Monster, Item, CardRarity } from './types';

// Helper to generate unique IDs
export const generateId = () => Math.random().toString(36).substring(2, 9);

// Create standard starting deck
export const getStartingDeck = (): Card[] => {
  const cards: Card[] = [];

  // Movement cards (8 generic Move cards)
  for (let i = 0; i < 8; i++) {
    cards.push({
      id: `start_move_${i}`,
      name: 'Move',
      type: 'move',
      cost: 1,
      value: 1,
      description: 'Chọn thẻ bài, sau đó click vào ô kề cạnh màu xanh lá trên bản đồ để di chuyển.',
      rarity: 'common',
      color: '#60a5fa', // Blue
    });
  }

  // 4 Strike cards
  for (let i = 0; i < 4; i++) {
    cards.push({
      id: `start_strike_${i}`,
      name: 'Strike',
      type: 'attack',
      cost: 1,
      value: 10,
      description: 'Deal 10 damage to the monster.',
      rarity: 'common',
      color: '#f87171', // Red
    });
  }

  // 4 Shield cards
  for (let i = 0; i < 4; i++) {
    cards.push({
      id: `start_shield_${i}`,
      name: 'Defend',
      type: 'defend',
      cost: 1,
      value: 8,
      description: 'Gain 8 Armor.',
      rarity: 'common',
      color: '#34d399', // Green
    });
  }

  // 1 Bandage card
  cards.push({
    id: `start_bandage_${generateId()}`,
    name: 'Bandage',
    type: 'heal',
    cost: 1,
    value: 12,
    description: 'Heal 12 HP.',
    rarity: 'common',
    color: '#fbbf24', // Yellow/Gold
  });

  return cards;
};

// Card Library for rewards and shop
export const CARD_LIBRARY: Omit<Card, 'id'>[] = [
  // Common cards
  { name: 'Move', type: 'move', cost: 1, value: 1, description: 'Chọn thẻ bài, sau đó click ô kề cạnh để di chuyển.', rarity: 'common', color: '#60a5fa' },
  { name: 'Strike', type: 'attack', cost: 1, value: 10, description: 'Deal 10 damage.', rarity: 'common', color: '#f87171' },
  { name: 'Defend', type: 'defend', cost: 1, value: 8, description: 'Gain 8 Armor.', rarity: 'common', color: '#34d399' },
  { name: 'Bandage', type: 'heal', cost: 1, value: 12, description: 'Heal 12 HP.', rarity: 'common', color: '#fbbf24' },
  { name: 'Quick Step', type: 'energy', cost: 0, value: 1, description: 'Gain 1 Energy.', rarity: 'common', color: '#a78bfa' },

  // Uncommon cards
  { name: 'Heavy Strike', type: 'attack', cost: 2, value: 26, description: 'Deal 26 damage.', rarity: 'uncommon', color: '#ef4444' },
  { name: 'Iron Wall', type: 'defend', cost: 2, value: 20, description: 'Gain 20 Armor.', rarity: 'uncommon', color: '#10b981' },
  { name: 'First Aid', type: 'heal', cost: 1, value: 22, description: 'Heal 22 HP.', rarity: 'uncommon', color: '#f59e0b' },
  { name: 'Focus', type: 'energy', cost: 1, value: 2, description: 'Gain 2 Energy.', rarity: 'uncommon', color: '#8b5cf6' },
  { name: 'Rage', type: 'strength', cost: 1, value: 4, description: 'Gain 4 temporary Strength this turn.', rarity: 'uncommon', color: '#ec4899' },
  { name: 'Swift Move', type: 'energy', cost: 0, value: 2, description: 'Gain 2 Energy, but lose 5 HP.', rarity: 'uncommon', color: '#8b5cf6' },

  // Rare cards
  { name: 'Execute', type: 'attack', cost: 2, value: 45, description: 'Deal 45 damage.', rarity: 'rare', color: '#b91c1c' },
  { name: 'Divine Shield', type: 'defend', cost: 2, value: 35, description: 'Gain 35 Armor.', rarity: 'rare', color: '#047857' },
  { name: 'Elixir of Life', type: 'heal', cost: 2, value: 45, description: 'Heal 45 HP.', rarity: 'rare', color: '#d97706' },
  { name: 'Adrenaline Rush', type: 'energy', cost: 0, value: 3, description: 'Gain 3 Energy.', rarity: 'rare', color: '#6d28d9' },
  { name: 'Godly Might', type: 'strength', cost: 2, value: 8, description: 'Gain 8 temporary Strength this turn.', rarity: 'rare', color: '#be185d' },
];

export const getRandomCard = (rarity?: CardRarity): Card => {
  let pool = CARD_LIBRARY;
  if (rarity) {
    pool = CARD_LIBRARY.filter((c) => c.rarity === rarity);
  }
  const baseCard = pool[Math.floor(Math.random() * pool.length)];
  return {
    ...baseCard,
    id: `reward_card_${generateId()}`,
  };
};

export const getRandomShopCards = (count: number): Card[] => {
  const cards: Card[] = [];
  for (let i = 0; i < count; i++) {
    // 50% common, 35% uncommon, 15% rare
    const rand = Math.random();
    let rarity: CardRarity = 'common';
    if (rand > 0.85) rarity = 'rare';
    else if (rand > 0.5) rarity = 'uncommon';
    
    cards.push(getRandomCard(rarity));
  }
  return cards;
};

// Item Library
export const ITEM_LIBRARY: Omit<Item, 'id' | 'quantity'>[] = [
  { name: 'Healing Potion', type: 'heal', value: 35, description: 'Restores 35 HP.', cost: 15 },
  { name: 'Energy Elixir', type: 'energy', value: 2, description: 'Gains 2 Energy this turn.', cost: 20 },
  { name: 'Strength Serum', type: 'strength', value: 5, description: 'Increases Attack Damage by 5 this turn.', cost: 25 },
  { name: 'Iron Barrier Shield', type: 'armor', value: 15, description: 'Gains 15 Armor immediately.', cost: 15 },
];

export const getRandomItem = (): Item => {
  const baseItem = ITEM_LIBRARY[Math.floor(Math.random() * ITEM_LIBRARY.length)];
  return {
    ...baseItem,
    id: `item_${generateId()}`,
    quantity: 1,
  };
};

export const getRandomShopItems = (count: number): Item[] => {
  const items: Item[] = [];
  for (let i = 0; i < count; i++) {
    items.push(getRandomItem());
  }
  return items;
};

// Monster scaling helper
export const getRandomMonster = (level: number): Monster => {
  const monsterTypes: { name: string; type: Monster['type'] }[] = [
    { name: 'Goblin Scout', type: 'goblin' },
    { name: 'Skeleton Warrior', type: 'skeleton' },
    { name: 'Orc Berserker', type: 'orc' },
    { name: 'Ancient Dragon', type: 'dragon' },
  ];

  // Scale monster difficulty based on level
  // Under level 2: mostly goblin/skeleton
  // Level 3: skeleton/orc
  // Level 4+: orc/dragon
  let typeInfo = monsterTypes[0]; // Goblin
  const rand = Math.random();
  if (level === 1) {
    typeInfo = rand < 0.6 ? monsterTypes[0] : monsterTypes[1]; // Goblin or Skeleton
  } else if (level === 2) {
    typeInfo = rand < 0.4 ? monsterTypes[0] : rand < 0.8 ? monsterTypes[1] : monsterTypes[2]; // Goblin, Skeleton, or Orc
  } else if (level === 3) {
    typeInfo = rand < 0.5 ? monsterTypes[1] : monsterTypes[2]; // Skeleton or Orc
  } else {
    typeInfo = rand < 0.7 ? monsterTypes[2] : monsterTypes[3]; // Orc or Dragon
  }

  // Base stats based on type and level scaling
  let baseHp = 20;
  let hpScale = 8;
  let baseDmg = 5;
  let dmgScale = 2;

  switch (typeInfo.type) {
    case 'goblin':
      baseHp = 20;
      hpScale = 6;
      baseDmg = 4;
      dmgScale = 1.5;
      break;
    case 'skeleton':
      baseHp = 30;
      hpScale = 8;
      baseDmg = 6;
      dmgScale = 2;
      break;
    case 'orc':
      baseHp = 45;
      hpScale = 12;
      baseDmg = 9;
      dmgScale = 3;
      break;
    case 'dragon':
      baseHp = 80;
      hpScale = 25;
      baseDmg = 14;
      dmgScale = 4;
      break;
  }

  const maxHp = baseHp + (level - 1) * hpScale;
  const damage = baseDmg + (level - 1) * dmgScale;

  return {
    id: `monster_${generateId()}`,
    name: typeInfo.name,
    type: typeInfo.type,
    hp: maxHp,
    maxHp,
    damage,
    armor: 0,
    intent: {
      type: 'attack',
      value: Math.round(damage),
    },
  };
};

// Generate randomized monster intents
export const getNextMonsterIntent = (monster: Monster): { type: 'attack' | 'defend' | 'buff'; value: number } => {
  const rand = Math.random();
  // 55% attack, 30% defend, 15% buff
  if (rand < 0.55) {
    return {
      type: 'attack',
      value: Math.round(monster.damage * (0.8 + Math.random() * 0.4)), // Attack value slightly randomized
    };
  } else if (rand < 0.85) {
    return {
      type: 'defend',
      value: Math.round(monster.damage * 0.8 + 4), // Defend/Armor value
    };
  } else {
    return {
      type: 'buff',
      value: Math.round(2 + Math.random() * 2), // Buff value (strength gain)
    };
  }
};

// Map generation helper
export const generateDungeonMap = (level: number): Tile[] => {
  const size = 4;
  const tiles: Tile[] = [];

  // Initialize empty grid (4x4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      tiles.push({
        x,
        y,
        type: 'empty',
        status: 'hidden',
      });
    }
  }

  // Helper to find tile in list
  const getTile = (x: number, y: number) => tiles.find((t) => t.x === x && t.y === y);

  // Set Start at (0, 3) (Bottom Left) or (0, 0). Let's use (0,0) (Top-Left) for consistency.
  const startTile = getTile(0, 0);
  if (startTile) {
    startTile.type = 'start';
    startTile.status = 'visited'; // player is already there
  }

  // Set Exit at a random tile that is far enough (Manhattan distance >= 3)
  // Candidate coordinates:
  const exitCandidates = [
    { x: 3, y: 3 },
    { x: 3, y: 2 },
    { x: 2, y: 3 },
    { x: 3, y: 1 },
    { x: 1, y: 3 },
    { x: 2, y: 2 },
  ];
  const exitPos = exitCandidates[Math.floor(Math.random() * exitCandidates.length)];
  const exitTile = getTile(exitPos.x, exitPos.y);
  if (exitTile) {
    exitTile.type = 'exit';
  }

  // Find all remaining empty coordinates
  const emptyCoords = tiles.filter((t) => t.type === 'empty');

  // We have 14 empty tiles left. Let's distribute:
  // - 4 Monsters
  // - 3 Chests
  // - 3 Items (potions or gold piles)
  // - 4 Empty
  const distribution: TileType[] = [
    'monster', 'monster', 'monster', 'monster',
    'chest', 'chest', 'chest',
    'item', 'item', 'item',
    'empty', 'empty', 'empty', 'empty'
  ];

  // Shuffle distribution
  for (let i = distribution.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [distribution[i], distribution[j]] = [distribution[j], distribution[i]];
  }

  // Assign contents
  emptyCoords.forEach((tile, index) => {
    const type = distribution[index];
    tile.type = type;
    if (type === 'item') {
      // 70% Gold pile, 30% Potion item
      if (Math.random() < 0.7) {
        tile.contentId = 'gold';
        tile.value = 10 + Math.floor(Math.random() * 20) + level * 5; // e.g. 15-45 Gold
      } else {
        tile.contentId = 'potion';
      }
    }
  });

  // Reveal neighbors of start tile (x: 0, y: 0)
  // Adjacent tiles to (0,0) are (1,0) and (0,1)
  const revealNeighbors = (px: number, py: number) => {
    tiles.forEach((t) => {
      const dist = Math.abs(t.x - px) + Math.abs(t.y - py);
      if (dist === 1 && t.status === 'hidden') {
        t.status = 'revealed';
      }
    });
  };

  revealNeighbors(0, 0);

  return tiles;
};
