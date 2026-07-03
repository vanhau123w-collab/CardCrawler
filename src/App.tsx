import { useState } from 'react';
import type { Card, Tile, GameState, CombatState, Item } from './types';
import { 
  getStartingDeck, generateDungeonMap, getRandomMonster, 
  getNextMonsterIntent, getRandomShopCards, getRandomShopItems, 
  getRandomCard, getRandomItem, generateId 
} from './gameHelpers';
import DungeonMap from './components/DungeonMap';
import CardItem from './components/CardItem';
import CombatPanel from './components/CombatPanel';
import InventoryPanel from './components/InventoryPanel';
import ShopScreen from './components/ShopScreen';
import GameLog from './components/GameLog';
import { 
  Trophy, Play, RotateCcw, AlertTriangle, ArrowRight 
} from 'lucide-react';
import './App.css';

// Shuffle helper
const shuffle = (array: any[]) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

function App() {
  const [state, setState] = useState<GameState>({
    screen: 'start',
    level: 1,
    map: [],
    playerX: 0,
    playerY: 0,
    playerHp: 80,
    playerMaxHp: 100,
    playerEnergy: 10,
    playerMaxEnergy: 10,
    playerArmor: 0,
    playerGold: 15,
    playerStrength: 0,
    inventory: [
      { id: 'hp_potion_init', name: 'Healing Potion', type: 'heal', value: 35, description: 'Restores 35 HP.', cost: 15, quantity: 1 }
    ],
    deck: getStartingDeck(),
    hand: [],
    drawPile: [],
    discardPile: [],
    combat: null,
    shop: null,
    logs: ['Welcome to Card Crawler! Prepare your deck.']
  });

  const [combatAnim, setCombatAnim] = useState<boolean>(false);
  const [floatingText, setFloatingText] = useState<{ text: string; type: 'damage' | 'heal' | 'armor' } | null>(null);

  // Trigger floating combat feedback numbers
  const triggerFloatingText = (text: string, type: 'damage' | 'heal' | 'armor') => {
    setFloatingText({ text, type });
    setTimeout(() => {
      setFloatingText(null);
    }, 1200);
  };

  // Start / restart game
  const startGame = () => {
    const freshDeck = getStartingDeck();
    const shuffled = shuffle(freshDeck);
    const startHand = shuffled.slice(0, 5);
    const startDraw = shuffled.slice(5);

    setState({
      screen: 'playing',
      level: 1,
      map: generateDungeonMap(1),
      playerX: 0,
      playerY: 0,
      playerHp: 80,
      playerMaxHp: 100,
      playerEnergy: 10,
      playerMaxEnergy: 10,
      playerArmor: 0,
      playerGold: 20,
      playerStrength: 0,
      inventory: [
        { id: 'hp_potion_init', name: 'Healing Potion', type: 'heal', value: 35, description: 'Restores 35 HP.', cost: 15, quantity: 1 }
      ],
      deck: freshDeck,
      hand: startHand,
      drawPile: startDraw,
      discardPile: [],
      combat: null,
      shop: null,
      logs: [
        'You woke up in a cold, dim dungeon. Shadows crawl along the stone walls.',
        'Find the Exit portal to descend. Use your Move cards in hand to walk.'
      ]
    });
  };

  // Helper: Draw cards
  const drawCards = (count: number, currentHand: Card[], currentDraw: Card[], currentDiscard: Card[]) => {
    let hand = [...currentHand];
    let draw = [...currentDraw];
    let discard = [...currentDiscard];
    const logEntries: string[] = [];

    for (let i = 0; i < count; i++) {
      if (draw.length === 0) {
        if (discard.length === 0) {
          logEntries.push('Your deck is completely empty! Cannot draw more cards.');
          break;
        }
        logEntries.push('Draw pile empty. Shuffling discard pile back into draw pile.');
        draw = shuffle(discard);
        discard = [];
      }
      const nextCard = draw.shift();
      if (nextCard) {
        hand.push(nextCard);
      }
    }

    return { hand, draw, discard, logEntries };
  };

  // Click on map tile to resolve Move target selection
  const handleTileClick = (tile: Tile) => {
    // If no card is selected
    if (!state.selectedCardId) {
      setState((prev) => ({
        ...prev,
        logs: [...prev.logs, '⚠️ Bạn cần bấm chọn thẻ bài di chuyển "Move" trước khi đi!']
      }));
      return;
    }

    const cardIndex = state.hand.findIndex((c) => c.id === state.selectedCardId);
    if (cardIndex === -1) return;
    const card = state.hand[cardIndex];

    if (card.type !== 'move') return;

    if (state.playerEnergy < card.cost) {
      setState((prev) => ({
        ...prev,
        logs: [...prev.logs, '⚠️ Bạn không đủ Năng lượng (Energy) để chơi thẻ di chuyển!']
      }));
      return;
    }

    // Check validity of click (adjacent out of combat, or retreat tile in combat)
    const isAdjacent = Math.abs(tile.x - state.playerX) + Math.abs(tile.y - state.playerY) === 1;
    const isRetreat = state.combat && state.lastVisitedX !== undefined && state.lastVisitedY !== undefined &&
                      tile.x === state.lastVisitedX && tile.y === state.lastVisitedY;

    if (state.combat && !isRetreat) {
      setState((prev) => ({
        ...prev,
        logs: [...prev.logs, '⚠️ Đang trong trận đấu! Bạn chỉ có thể Rút lui về ô cũ của mình.']
      }));
      return;
    }

    if (!state.combat && !isAdjacent) {
      setState((prev) => ({
        ...prev,
        logs: [...prev.logs, '⚠️ Ô được chọn không kề cạnh! Hãy chọn một ô kề cạnh màu xanh lá.']
      }));
      return;
    }

    // Resolve move card!
    let nextEnergy = state.playerEnergy - card.cost;
    let nextHand = state.hand.filter((c) => c.id !== card.id);
    let nextDiscard = [...state.discardPile, card];
    let nextLogs = [...state.logs];
    let nextHp = state.playerHp;
    let nextMaxHp = state.playerMaxHp;
    let nextArmor = state.playerArmor;
    let nextStrength = state.playerStrength;
    let nextGold = state.playerGold;
    let nextInventory = [...state.inventory];
    let nextPlayerX = tile.x;
    let nextPlayerY = tile.y;
    let nextMap = [...state.map];
    let nextCombat: CombatState | null = state.combat ? { ...state.combat } : null;
    let nextScreen = state.screen;
    let nextShop = state.shop;
    let lastVisitedX = state.playerX;
    let lastVisitedY = state.playerY;

    nextLogs.push(`Played Move card. Walked to tile (${tile.x}, ${tile.y}).`);

    // Update grid tile status
    nextMap = nextMap.map((t) => {
      if (t.x === tile.x && t.y === tile.y) {
        return { ...t, status: 'visited' };
      }
      return t;
    });

    // Reveal adjacent tiles around new player position
    nextMap = nextMap.map((t) => {
      if (t.status === 'hidden') {
        const dist = Math.abs(t.x - tile.x) + Math.abs(t.y - tile.y);
        if (dist === 1) {
          return { ...t, status: 'revealed' };
        }
      }
      return t;
    });

    if (state.combat) {
      // Escape/Retreat logic
      nextLogs.push(`Retreated safely back to tile (${tile.x}, ${tile.y})!`);
      // Discard remaining hand and draw 5 new cards to reset state
      const allDeck = [...nextHand, ...state.drawPile, ...nextDiscard];
      const shuffledDeck = shuffle(allDeck);
      nextHand = shuffledDeck.slice(0, 5);
      state.drawPile = shuffledDeck.slice(5);
      nextDiscard = [];
      nextCombat = null; // Exit combat
      nextArmor = 0;
      nextStrength = 0;
    } else {
      // Exploration movement tile content trigger
      if (tile.type === 'monster') {
        const monster = getRandomMonster(state.level);
        nextLogs.push(`[Combat] Đụng độ ${monster.name}! Vào trận đấu bài.`);
        
        const allDeck = [...nextHand, ...state.drawPile, ...nextDiscard];
        const shuffledDeck = shuffle(allDeck);
        nextHand = shuffledDeck.slice(0, 5);
        state.drawPile = shuffledDeck.slice(5);

        nextCombat = {
          monster,
          logs: [`Bắt đầu trận đấu với ${monster.name}.`, `Ý định của quái: Chuẩn bị tấn công ${monster.intent.value} sát thương.`]
        };
        nextDiscard = [];
        nextEnergy = state.playerMaxEnergy;
        nextArmor = 0;
        nextStrength = 0;
      } 
      else if (tile.type === 'chest') {
        const goldReward = 30 + Math.floor(Math.random() * 30) + state.level * 10;
        nextGold += goldReward;
        nextLogs.push(`Nhặt rương báu! Nhận ${goldReward} Vàng.`);

        if (Math.random() < 0.6) {
          const rewardCard = getRandomCard();
          state.deck.push(rewardCard);
          if (nextHand.length < 10) {
            nextHand.push(rewardCard);
            nextLogs.push(`Nhận thẻ bài mới: "${rewardCard.name}" (đã thêm trực tiếp vào tay bài của bạn!).`);
          } else {
            nextDiscard.push(rewardCard);
            nextLogs.push(`Nhận thẻ bài mới: "${rewardCard.name}" (tay bài đầy, đã thêm vào Mộ bài).`);
          }
        } else {
          const rewardItem = getRandomItem();
          const existing = nextInventory.find((item) => item.name === rewardItem.name);
          if (existing) {
            existing.quantity += 1;
          } else {
            nextInventory.push(rewardItem);
          }
          nextLogs.push(`Nhận vật phẩm: "${rewardItem.name}" thêm vào túi đồ.`);
        }
        nextMap = nextMap.map((t) => (t.x === tile.x && t.y === tile.y ? { ...t, type: 'empty' } : t));
      } 
      else if (tile.type === 'item') {
        if (tile.contentId === 'gold') {
          const goldAmt = tile.value || 20;
          nextGold += goldAmt;
          nextLogs.push(`Nhặt được túi vàng rơi! Nhận ${goldAmt} Vàng.`);
        } else {
          const potion = getRandomItem();
          const existing = nextInventory.find((item) => item.name === potion.name);
          if (existing) {
            existing.quantity += 1;
          } else {
            nextInventory.push(potion);
          }
          nextLogs.push(`Nhặt được bình thuốc! Thêm "${potion.name}" vào túi đồ.`);
        }
        nextMap = nextMap.map((t) => (t.x === tile.x && t.y === tile.y ? { ...t, type: 'empty' } : t));
      } 
      else if (tile.type === 'exit') {
        nextLogs.push(`Tìm thấy cổng dịch chuyển! Vượt thành công tầng ${state.level}.`);
        if (state.level === 5) {
          nextScreen = 'victory';
        } else {
          nextScreen = 'shop';
          nextShop = {
            cards: getRandomShopCards(3),
            items: getRandomShopItems(2),
            removalCost: 25
          };
        }
      }
    }

    setState((prev) => ({
      ...prev,
      playerEnergy: nextEnergy,
      hand: nextHand,
      discardPile: nextDiscard,
      logs: nextLogs,
      playerHp: nextHp,
      playerMaxHp: nextMaxHp,
      playerArmor: nextArmor,
      playerStrength: nextStrength,
      playerGold: nextGold,
      inventory: nextInventory,
      playerX: nextPlayerX,
      playerY: nextPlayerY,
      map: nextMap,
      combat: nextCombat,
      screen: nextScreen,
      shop: nextShop,
      lastVisitedX: lastVisitedX,
      lastVisitedY: lastVisitedY,
      selectedCardId: undefined // Reset selected card
    }));
  };

  // Play card
  const playCard = (card: Card) => {
    if (state.playerEnergy < card.cost) return;

    // Deduct cost and move card to discard pile
    let nextEnergy = state.playerEnergy - card.cost;
    let nextHand = state.hand.filter((c) => c.id !== card.id);
    let nextDiscard = [...state.discardPile, card];
    let nextLogs = [...state.logs];
    let nextHp = state.playerHp;
    let nextMaxHp = state.playerMaxHp;
    let nextArmor = state.playerArmor;
    let nextStrength = state.playerStrength;
    let nextGold = state.playerGold;
    let nextInventory = [...state.inventory];
    let nextPlayerX = state.playerX;
    let nextPlayerY = state.playerY;
    let nextMap = [...state.map];
    let nextCombat: CombatState | null = state.combat ? { ...state.combat } : null;
    let nextScreen = state.screen;
    let nextShop = state.shop;
    let lastVisitedX = state.playerX;
    let lastVisitedY = state.playerY;

    // Action handling based on card type
    if (card.type === 'move') {
      if (state.selectedCardId === card.id) {
        // Toggle selection OFF
        setState((prev) => ({
          ...prev,
          selectedCardId: undefined,
          logs: [...prev.logs, 'Hủy chọn thẻ bài di chuyển.']
        }));
      } else {
        // Toggle selection ON
        setState((prev) => ({
          ...prev,
          selectedCardId: card.id,
          logs: [...prev.logs, 'Đã kích hoạt thẻ bài Move. Hãy click vào ô kề cạnh màu xanh lá để bước đi!']
        }));
      }
      return;
    } 
    else if (card.type === 'attack') {
      if (!nextCombat) {
        nextLogs.push('You swing blindly at empty air! Attacks can only be played in combat.');
        return;
      }
      
      setCombatAnim(true);
      setTimeout(() => setCombatAnim(false), 400);

      const damageDeal = card.value + nextStrength;
      let monsterArmor = nextCombat.monster.armor;
      let monsterHp = nextCombat.monster.hp;
      let absorbed = 0;
      let directDmg = damageDeal;

      if (monsterArmor > 0) {
        absorbed = Math.min(monsterArmor, damageDeal);
        monsterArmor -= absorbed;
        directDmg -= absorbed;
      }

      monsterHp = Math.max(0, monsterHp - directDmg);
      nextCombat.monster.armor = monsterArmor;
      nextCombat.monster.hp = monsterHp;

      triggerFloatingText(`-${damageDeal}`, 'damage');
      
      let dmgMsg = `[Player] Dealt ${damageDeal} dmg to ${nextCombat.monster.name}`;
      if (absorbed > 0) {
        dmgMsg += ` (${absorbed} absorbed by monster shield).`;
      } else {
        dmgMsg += `.`;
      }
      nextCombat.logs.push(dmgMsg);

      // Check if monster is defeated
      if (monsterHp <= 0) {
        const goldReward = 15 + Math.floor(Math.random() * 20) + state.level * 5;
        nextGold += goldReward;
        
        nextLogs.push(`Defeated the ${nextCombat.monster.name}! Collected ${goldReward} Gold.`);
        
        // Remove monster from map tile
        nextMap = nextMap.map((t) => (t.x === nextPlayerX && t.y === nextPlayerY ? { ...t, type: 'empty' } : t));
        
        // Reset hand back to normal maps state or draw cards
        // To be smooth, we put all played combat cards back into deck, shuffle it
        const allDeck = [...nextHand, ...state.drawPile, ...nextDiscard];
        const shuffledDeck = shuffle(allDeck);
        nextHand = shuffledDeck.slice(0, 5);
        state.drawPile = shuffledDeck.slice(5);
        nextDiscard = [];
        
        nextCombat = null; // Exit combat mode
        nextArmor = 0;
        nextStrength = 0;
      }
    } 
    else if (card.type === 'defend') {
      if (!nextCombat) {
        nextLogs.push('Defends can only be played during combat.');
        return;
      }
      nextArmor += card.value;
      triggerFloatingText(`+${card.value}`, 'armor');
      nextCombat.logs.push(`[Player] Gained ${card.value} Armor.`);
    } 
    else if (card.type === 'heal') {
      nextHp = Math.min(nextMaxHp, nextHp + card.value);
      triggerFloatingText(`+${card.value}`, 'heal');
      if (nextCombat) {
        nextCombat.logs.push(`[Player] Healed ${card.value} HP.`);
      } else {
        nextLogs.push(`Played Bandage. Healed ${card.value} HP.`);
      }
    } 
    else if (card.type === 'energy') {
      nextEnergy = Math.min(state.playerMaxEnergy, nextEnergy + card.value);
      if (nextCombat) {
        nextCombat.logs.push(`[Player] Recharged +${card.value} Energy.`);
      } else {
        nextLogs.push(`Played Quick Step. Recharged +${card.value} Energy.`);
      }
    } 
    else if (card.type === 'strength') {
      if (!nextCombat) {
        nextLogs.push('Strength cards can only be played in combat.');
        return;
      }
      nextStrength += card.value;
      nextCombat.logs.push(`[Player] Gained +${card.value} temporary Strength.`);
    }

    setState((prev) => ({
      ...prev,
      playerEnergy: nextEnergy,
      hand: nextHand,
      discardPile: nextDiscard,
      logs: nextLogs,
      playerHp: nextHp,
      playerMaxHp: nextMaxHp,
      playerArmor: nextArmor,
      playerStrength: nextStrength,
      playerGold: nextGold,
      inventory: nextInventory,
      playerX: nextPlayerX,
      playerY: nextPlayerY,
      map: nextMap,
      combat: nextCombat,
      screen: nextScreen,
      shop: nextShop,
      lastVisitedX: lastVisitedX,
      lastVisitedY: lastVisitedY
    }));
  };

  // End Turn
  const handleEndTurn = () => {
    let nextEnergy = state.playerMaxEnergy;
    let nextLogs = [...state.logs];
    let nextHp = state.playerHp;
    let nextArmor = state.playerArmor;
    let nextStrength = 0; // reset player temp strength
    let nextHand = [...state.hand];
    let nextDraw = [...state.drawPile];
    let nextDiscard = [...state.discardPile];
    let nextCombat = state.combat ? { ...state.combat } : null;
    let nextScreen = state.screen;

    if (state.combat) {
      const monster = state.combat.monster;
      let monsterIntent = monster.intent;
      let combatLogs = [...state.combat.logs];

      // 1. Monster Turn execution
      if (monsterIntent.type === 'attack') {
        const attackDmg = monsterIntent.value;
        let finalDmg = attackDmg;
        let playerArmorLeft = state.playerArmor;
        let absorbed = 0;

        if (playerArmorLeft > 0) {
          absorbed = Math.min(playerArmorLeft, attackDmg);
          playerArmorLeft -= absorbed;
          finalDmg -= absorbed;
        }

        nextHp = Math.max(0, nextHp - finalDmg);
        nextArmor = playerArmorLeft;

        combatLogs.push(`[Monster] ${monster.name} attacks for ${attackDmg} dmg!`);
        if (absorbed > 0) {
          combatLogs.push(`[Monster] Shield blocked ${absorbed} damage. You took ${finalDmg} damage.`);
        } else {
          combatLogs.push(`[Monster] You took ${finalDmg} damage.`);
        }

        // Screen Shake
        const mapEl = document.querySelector('.shake-map-container');
        mapEl?.classList.add('shake');
        setTimeout(() => mapEl?.classList.remove('shake'), 400);

        if (nextHp <= 0) {
          nextScreen = 'gameover';
          nextLogs.push(`You were defeated by ${monster.name} on Floor ${state.level}.`);
        }
      } 
      else if (monsterIntent.type === 'defend') {
        const armorGain = monsterIntent.value;
        monster.armor += armorGain;
        combatLogs.push(`[Monster] ${monster.name} raises a guard! Gained ${armorGain} Armor.`);
      } 
      else if (monsterIntent.type === 'buff') {
        const strGain = monsterIntent.value;
        monster.damage += strGain;
        combatLogs.push(`[Monster] ${monster.name} roars, gaining +${strGain} permanent Strength!`);
      }

      // If player died, abort remaining calculations
      if (nextScreen === 'gameover') {
        setState((prev) => ({
          ...prev,
          playerHp: 0,
          screen: 'gameover',
          logs: nextLogs
        }));
        return;
      }

      // Reset monster armor at start of its turn or player turn?
      // Typically, monster armor also resets at start of monster turn, or retains. Let's make monster armor reset at start of player turn to be fair.
      monster.armor = 0;

      // 2. Generate next monster intent
      const nextIntent = getNextMonsterIntent(monster);
      monster.intent = nextIntent;
      combatLogs.push(`[Monster] ${monster.name} prepares next action: ${nextIntent.type.toUpperCase()} (${nextIntent.value}).`);

      // 3. Discard hand and draw 5 cards
      const discardedHand = [...nextDiscard, ...nextHand];
      const drawResults = drawCards(5, [], nextDraw, discardedHand);
      
      nextHand = drawResults.hand;
      nextDraw = drawResults.draw;
      nextDiscard = drawResults.discard;
      if (drawResults.logEntries.length > 0) {
        combatLogs.push(...drawResults.logEntries);
      }

      // Reset player stats for turn
      nextArmor = 0;
      nextStrength = 0;
      
      nextCombat = {
        monster,
        logs: combatLogs
      };

    } else {
      // Out of combat End Turn (discards hand, draws new cards, restores energy)
      nextLogs.push('Rested for a moment. Drew a new hand.');
      const discardedHand = [...nextDiscard, ...nextHand];
      const drawResults = drawCards(5, [], nextDraw, discardedHand);
      
      nextHand = drawResults.hand;
      nextDraw = drawResults.draw;
      nextDiscard = drawResults.discard;
      if (drawResults.logEntries.length > 0) {
        nextLogs.push(...drawResults.logEntries);
      }
    }

    setState((prev) => ({
      ...prev,
      playerEnergy: nextEnergy,
      playerHp: nextHp,
      playerArmor: nextArmor,
      playerStrength: nextStrength,
      hand: nextHand,
      drawPile: nextDraw,
      discardPile: nextDiscard,
      combat: nextCombat,
      screen: nextScreen,
      logs: nextLogs,
      selectedCardId: undefined
    }));
  };

  // Consume an inventory potion/item
  const handleUseItem = (item: Item) => {
    if (item.quantity <= 0) return;

    let nextHp = state.playerHp;
    let nextEnergy = state.playerEnergy;
    let nextArmor = state.playerArmor;
    let nextStrength = state.playerStrength;
    let nextLogs = [...state.logs];
    let nextCombat = state.combat ? { ...state.combat } : null;

    // Decrement item quantity
    const nextInventory = state.inventory.map((invItem) => {
      if (invItem.id === item.id) {
        return { ...invItem, quantity: invItem.quantity - 1 };
      }
      return invItem;
    }).filter((invItem) => invItem.quantity > 0);

    const logMsg = `Used ${item.name}! ${item.description}`;
    
    // Apply effect
    if (item.type === 'heal') {
      nextHp = Math.min(state.playerMaxHp, nextHp + item.value);
      triggerFloatingText(`+${item.value}`, 'heal');
    } else if (item.type === 'energy') {
      nextEnergy = Math.min(state.playerMaxEnergy, nextEnergy + item.value);
    } else if (item.type === 'armor') {
      nextArmor += item.value;
      triggerFloatingText(`+${item.value}`, 'armor');
    } else if (item.type === 'strength') {
      nextStrength += item.value;
    }

    if (nextCombat) {
      nextCombat.logs.push(`[Player] ${logMsg}`);
    } else {
      nextLogs.push(logMsg);
    }

    setState((prev) => ({
      ...prev,
      playerHp: nextHp,
      playerEnergy: nextEnergy,
      playerArmor: nextArmor,
      playerStrength: nextStrength,
      inventory: nextInventory,
      logs: nextLogs,
      combat: nextCombat
    }));
  };



  // Shop Buy Card
  const handleBuyCard = (card: Card) => {
    if (state.playerGold < 25 || !state.shop) return;

    const nextGold = state.playerGold - 25;
    const nextDeck = [...state.deck, { ...card, id: `bought_card_${generateId()}` }];
    const nextShopCards = state.shop.cards.filter((c) => c.id !== card.id);
    const nextLogs = [...state.logs, `Bought card: ${card.name} for 25 Gold.`];

    setState((prev) => ({
      ...prev,
      playerGold: nextGold,
      deck: nextDeck,
      shop: {
        ...state.shop!,
        cards: nextShopCards
      },
      logs: nextLogs
    }));
  };

  // Shop Buy Potion
  const handleBuyItem = (item: Item) => {
    if (state.playerGold < item.cost || !state.shop) return;

    const nextGold = state.playerGold - item.cost;
    const nextInventory = [...state.inventory];
    const existing = nextInventory.find((i) => i.name === item.name);
    
    if (existing) {
      existing.quantity += 1;
    } else {
      nextInventory.push({ ...item, id: `bought_item_${generateId()}` });
    }

    // Filter item out of shop lists
    const nextShopItems = state.shop.items.filter((i) => i.id !== item.id);
    const nextLogs = [...state.logs, `Bought item: ${item.name} for ${item.cost} Gold.`];

    setState((prev) => ({
      ...prev,
      playerGold: nextGold,
      inventory: nextInventory,
      shop: {
        ...state.shop!,
        items: nextShopItems
      },
      logs: nextLogs
    }));
  };

  // Shop Remove Card
  const handleRemoveCard = (cardId: string) => {
    if (!state.shop || state.playerGold < state.shop.removalCost) return;

    const nextGold = state.playerGold - state.shop.removalCost;
    const nextDeck = state.deck.filter((c) => c.id !== cardId);
    const nextRemovalCost = state.shop.removalCost + 15;
    const removedCard = state.deck.find((c) => c.id === cardId);
    
    const nextLogs = [...state.logs, `Purged card "${removedCard?.name}" from your deck.`];

    setState((prev) => ({
      ...prev,
      playerGold: nextGold,
      deck: nextDeck,
      shop: {
        ...state.shop!,
        removalCost: nextRemovalCost
      },
      logs: nextLogs
    }));
  };

  // Shop Heal Service
  const handleHealPlayer = () => {
    const healCost = 15;
    const healAmount = 30;
    if (state.playerGold < healCost || state.playerHp >= state.playerMaxHp) return;

    const nextGold = state.playerGold - healCost;
    const nextHp = Math.min(state.playerMaxHp, state.playerHp + healAmount);
    const nextLogs = [...state.logs, `Merchant healed you for ${healAmount} HP (spent ${healCost} Gold).`];

    setState((prev) => ({
      ...prev,
      playerHp: nextHp,
      playerGold: nextGold,
      logs: nextLogs
    }));
  };

  // Advanced Shop to Next Level
  const handleNextLevel = () => {
    const nextLevelNum = state.level + 1;
    
    // Draw fresh hand from deck
    const shuffledDeck = shuffle(state.deck);
    const nextHand = shuffledDeck.slice(0, 5);
    const nextDraw = shuffledDeck.slice(5);

    setState((prev) => ({
      ...prev,
      level: nextLevelNum,
      map: generateDungeonMap(nextLevelNum),
      playerX: 0,
      playerY: 0,
      playerEnergy: prev.playerMaxEnergy,
      playerArmor: 0,
      playerStrength: 0,
      hand: nextHand,
      drawPile: nextDraw,
      discardPile: [],
      combat: null,
      shop: null,
      screen: 'playing',
      logs: [
        ...prev.logs,
        `Descended deeper into floor ${nextLevelNum}. The air gets heavy and cold.`,
        'Find the Exit stairs to continue.'
      ]
    }));
  };

  const getGuideMessage = () => {
    if (state.combat) {
      if (state.selectedCardId) {
        return "🛡️ RÚT LUI: Click vào ô kề cạnh màu xanh lá (RÚT LUI) để chạy trốn về ô cũ!";
      }
      const hasCombatCards = state.hand.some(c => ['attack', 'defend', 'heal', 'strength'].includes(c.type));
      const hasMoveCard = state.hand.some(c => c.type === 'move');
      if (state.playerEnergy <= 0 || (!hasCombatCards && !hasMoveCard)) {
        return "⚠️ Hết lượt/hết năng lượng/hết bài chiến đấu! Hãy bấm nút 'END TURN' màu tím dưới góc phải để rút bài mới.";
      }
      return "⚔️ CHIẾN ĐẤU: Hãy click vào bài TẤN CÔNG (màu đỏ) để chém quái, PHÒNG THỦ (màu xanh lá) để lấy giáp. Click thẻ bài 'Move' nếu muốn Rút lui!";
    } else {
      if (state.selectedCardId) {
        return "🧭 HƯỚNG DẪN: Click chọn một ô sáng màu xanh lá (ĐI TIẾP) trên bản đồ để di chuyển. Hoặc click lại thẻ Move lần nữa để hủy.";
      }
      const hasMoveCards = state.hand.some(c => c.type === 'move');
      if (!hasMoveCards) {
        return "⚠️ Bạn không còn thẻ 'Move' trong tay! Hãy bấm nút 'END TURN' màu tím dưới góc phải để kết thúc lượt và rút bài mới.";
      }
      return "🧭 DI CHUYỂN: Click chọn thẻ bài 'Move' màu xanh dương bên dưới, sau đó nhấp vào ô sáng kề cạnh trên bản đồ để đi.";
    }
  };

  const getValidMoveTargets = () => {
    if (!state.selectedCardId) return [];
    const card = state.hand.find(c => c.id === state.selectedCardId);
    if (!card || card.type !== 'move') return [];

    if (state.combat) {
      if (state.lastVisitedX !== undefined && state.lastVisitedY !== undefined) {
        return [{ x: state.lastVisitedX, y: state.lastVisitedY }];
      }
      return [];
    } else {
      const px = state.playerX;
      const py = state.playerY;
      const adj = [
        { x: px, y: py - 1 },
        { x: px, y: py + 1 },
        { x: px - 1, y: py },
        { x: px + 1, y: py }
      ];
      return adj.filter(t => t.x >= 0 && t.x <= 3 && t.y >= 0 && t.y <= 3);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-screen md:h-full p-4 md:overflow-hidden relative">
      {/* Background grids styling */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.2)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-0" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-900/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Floating combat texts */}
      {floatingText && (
        <div 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
        >
          <span className={
            floatingText.type === 'damage' ? 'float-damage-text' : 
            floatingText.type === 'heal' ? 'float-heal-text' : 'float-armor-text'
          }>
            {floatingText.text}
          </span>
        </div>
      )}

      {/* START SCREEN */}
      {state.screen === 'start' && (
        <div className="flex flex-col items-center justify-center glass-panel border border-slate-800 p-8 max-w-xl text-center shadow-2xl z-10 animate-fade-in">
          <div className="flex items-center justify-center p-4 bg-purple-950/20 border border-purple-500/30 rounded-full mb-4 shadow-[0_0_20px_rgba(139,92,246,0.2)]">
            <Trophy size={48} className="text-purple-400 animate-pulse" />
          </div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-yellow-500 tracking-wider mb-2" style={{ textShadow: '0 0 30px rgba(139,92,246,0.3)' }}>
            CARD CRAWLER
          </h1>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-6">
            React Deckbuilder Dungeon Crawler
          </p>

          <div className="text-left bg-slate-950/60 border border-slate-900 rounded-xl p-4 mb-6 max-h-48 overflow-y-auto text-xs leading-relaxed text-slate-300 gap-2 flex flex-col">
            <h3 className="font-bold text-white uppercase tracking-wider mb-1 text-center">How to Play</h3>
            <p>1. **Navigate the grid**: Move your character (campfire token) by playing move cards from your hand or click adjacent revealed tiles.</p>
            <p>2. **Dispelling Fog**: Grid tiles are hidden by fog. Step adjacent to them to reveal monsters, gold piles, treasure chests, and Exit portals.</p>
            <p>3. **Engage in Combat**: Stepping on a monster starts card-based battles. Play Attack, Defend, or Heal cards. Monsters attack at the end of the turn!</p>
            <p>4. **Cleanse your deck**: Clear the level exit to open the Merchant Shop. Buy items, new cards, or pay gold to purge weak cards from your deck.</p>
            <p>5. **Escape**: Beat all 5 floors to escape and win the game!</p>
          </div>

          <button
            onClick={startGame}
            className="btn-primary flex items-center justify-center gap-2 text-base px-6 py-3 rounded-xl shadow-lg shadow-purple-500/25"
          >
            <Play size={18} className="fill-white" />
            Enter Dungeon
          </button>
        </div>
      )}

      {/* GAMEPLAY SCREEN */}
      {state.screen === 'playing' && (
        <div className="gameplay-container">
          {/* Top Inventory & Status Panel */}
          <InventoryPanel
            level={state.level}
            playerHp={state.playerHp}
            playerMaxHp={state.playerMaxHp}
            playerEnergy={state.playerEnergy}
            playerMaxEnergy={state.playerMaxEnergy}
            playerArmor={state.playerArmor}
            playerStrength={state.playerStrength}
            playerGold={state.playerGold}
            inventory={state.inventory}
            onUseItem={handleUseItem}
          />

          {/* Guide Bar */}
          <div className={`w-full py-2.5 px-4 rounded-xl border font-semibold text-xs flex items-center justify-between shadow animate-fade-in shrink-0 transition-colors duration-300 ${
            state.combat 
              ? 'border-red-900/50 bg-red-950/25 text-red-300' 
              : 'border-emerald-900/50 bg-emerald-950/25 text-emerald-300'
          }`}>
            <span className="leading-relaxed">{getGuideMessage()}</span>
            <div className="flex gap-2 text-xxs font-bold shrink-0">
              <span className={`border px-2 py-0.5 rounded ${
                state.combat 
                  ? 'border-red-800 bg-red-950 text-red-400 animate-pulse' 
                  : 'border-emerald-800 bg-emerald-950 text-emerald-400'
              }`}>
                {state.combat ? "CHIẾN ĐẤU" : "KHÁM PHÁ"}
              </span>
            </div>
          </div>

          {/* Middle Section: Map & Combat / Game logs */}
          <div className="middle-grid">
            {/* Left side: Dungeon Map */}
            <div 
              className={`shake-map-container flex items-center justify-center w-full h-full ${
                combatAnim ? 'shake' : ''
              }`}
            >
              <DungeonMap
                map={state.map}
                playerX={state.playerX}
                playerY={state.playerY}
                onTileClick={handleTileClick}
                validMoveTargets={getValidMoveTargets()}
                combatActive={!!state.combat}
              />
            </div>

            {/* Right side: Combat Panel or Logs */}
            <div className="logs-wrapper">
              {state.combat ? (
                <CombatPanel
                  combat={state.combat}
                  playerArmor={state.playerArmor}
                  playerStrength={state.playerStrength}
                />
              ) : (
                <GameLog logs={state.logs} />
              )}
            </div>
          </div>

          {/* Bottom Deck & Card Hand Panel */}
          <div className="glass-panel border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3 shrink-0 bg-slate-950/65">
            {/* Draw / Discard pile headers */}
            <div className="flex items-center justify-between text-[0.68rem] font-bold text-slate-500 uppercase tracking-widest px-2">
              <div className="flex items-center gap-1.5">
                <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-white font-extrabold shadow">
                  {state.drawPile.length}
                </span>
                <span>Draw Pile</span>
              </div>

              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800/60 rounded px-2 py-0.5 font-extrabold text-slate-300">
                <span>Hand: {state.hand.length} cards</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span>Discard Pile</span>
                <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-white font-extrabold shadow">
                  {state.discardPile.length}
                </span>
              </div>
            </div>

            <div className="text-center text-xxs font-bold text-slate-400 border-b border-slate-900/60 pb-1.5 mb-1 bg-slate-950/40 py-1.5 rounded">
              👇 Click vào THẺ BÀI dưới đây để sử dụng (hoặc click vào ô ĐI TIẾP màu xanh lá trên bản đồ) 👇
            </div>

            {/* Cards container */}
            <div className="flex items-end justify-center gap-3 overflow-x-auto min-h-[200px] py-2 px-1 scrollbar-thin">
              {state.hand.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-grow p-4 text-slate-500 italic text-xs gap-1">
                  <span>Your hand is empty.</span>
                  <button 
                    onClick={handleEndTurn}
                    className="mt-1 text-purple-400 font-bold border-b border-dashed border-purple-500 hover:text-purple-300"
                  >
                    End Turn to draw 5 cards
                  </button>
                </div>
              ) : (
                state.hand.map((card, index) => {
                  const canAfford = state.playerEnergy >= card.cost;
                  // Disabled checks
                  let disabled = false;
                  // If not in combat, disable combat cards (attack, defend, strength)
                  const isCombat = ['attack', 'defend', 'strength'].includes(card.type);
                  if (isCombat && !state.combat) {
                    disabled = true;
                  }

                  // Card fanning offsets calculations
                  const total = state.hand.length;
                  const mid = (total - 1) / 2;
                  const rel = index - mid;
                  const rotate = rel * 4.5;
                  const translateY = Math.abs(rel) * Math.abs(rel) * 3;
                  const translateX = rel * -6; // slightly pull together

                  const cardStyle = {
                    '--card-index': index,
                    '--card-rotate': `${rotate}deg`,
                    '--card-translate-y': `${translateY}px`,
                    '--card-translate-x': `${translateX}px`,
                  } as React.CSSProperties;

                  return (
                    <CardItem
                      key={card.id}
                      card={card}
                      onClick={() => playCard(card)}
                      canAfford={canAfford}
                      disabled={disabled}
                      selected={state.selectedCardId === card.id}
                      style={cardStyle}
                    />
                  );
                })
              )}
            </div>

            {/* End Turn bar */}
            <div className="flex justify-end border-t border-slate-900 pt-3">
              <button
                onClick={handleEndTurn}
                className={`btn-primary flex items-center justify-center gap-2 text-xs py-2 px-5 rounded-lg shadow-md transition-all duration-300 ${
                  (state.hand.length === 0 || !state.hand.some(c => {
                    const isCombat = ['attack', 'defend', 'strength'].includes(c.type);
                    if (isCombat && !state.combat) return false;
                    return state.playerEnergy >= c.cost;
                  })) ? 'end-turn-wow-glow' : ''
                }`}
              >
                <span>End Turn</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MERCHANT SHOP SCREEN */}
      {state.screen === 'shop' && state.shop && (
        <div className="w-full max-w-4xl flex items-center justify-center h-full z-10">
          <ShopScreen
            gold={state.playerGold}
            playerHp={state.playerHp}
            playerMaxHp={state.playerMaxHp}
            shop={state.shop}
            deck={state.deck}
            onBuyCard={handleBuyCard}
            onBuyItem={handleBuyItem}
            onRemoveCard={handleRemoveCard}
            onHeal={handleHealPlayer}
            onNextLevel={handleNextLevel}
            healCost={15}
            healAmount={30}
          />
        </div>
      )}

      {/* GAME OVER SCREEN */}
      {state.screen === 'gameover' && (
        <div className="flex flex-col items-center justify-center glass-panel border border-red-950/80 neon-border-red p-8 max-w-sm text-center shadow-2xl z-10 animate-fade-in">
          <div className="flex items-center justify-center p-4 bg-red-950/20 border border-red-500/30 rounded-full mb-4 shadow-[0_0_20px_rgba(239,68,68,0.2)] animate-pulse">
            <AlertTriangle size={48} className="text-red-500" />
          </div>
          <h1 className="text-3xl font-extrabold text-red-500 tracking-wider mb-2">
            SLAYED
          </h1>
          <p className="text-slate-400 text-xs mb-6">
            Your journey ends on floor {state.level} of the dungeon.
          </p>

          <div className="w-full bg-slate-950 border border-slate-900 rounded-xl p-4 text-xs flex flex-col gap-2.5 mb-6 text-left font-mono">
            <div className="flex justify-between border-b border-slate-900 pb-1.5">
              <span className="text-slate-500">Floor Reached:</span>
              <span className="text-white font-bold">{state.level}</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-1.5">
              <span className="text-slate-500">Gold Collected:</span>
              <span className="text-yellow-500 font-bold">{state.playerGold}G</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Deck size:</span>
              <span className="text-purple-400 font-bold">{state.deck.length} Cards</span>
            </div>
          </div>

          <button
            onClick={startGame}
            className="w-full py-2.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all text-xs"
          >
            <RotateCcw size={14} />
            Try Again
          </button>
        </div>
      )}

      {/* VICTORY ESCAPED SCREEN */}
      {state.screen === 'victory' && (
        <div className="flex flex-col items-center justify-center glass-panel border border-yellow-950/80 neon-border-gold p-8 max-w-md text-center shadow-2xl z-10 animate-fade-in">
          <div className="flex items-center justify-center p-4 bg-yellow-950/20 border border-yellow-500/30 rounded-full mb-4 shadow-[0_0_20px_rgba(251,191,36,0.2)]">
            <Trophy size={48} className="text-yellow-500 animate-bounce" />
          </div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500 tracking-wider mb-2">
            DUNGEON ESCAPED
          </h1>
          <p className="text-slate-400 text-xs mb-6">
            You successfully navigated the hầm ngục and emerged victorious!
          </p>

          <div className="w-full bg-slate-950 border border-slate-900 rounded-xl p-4 text-xs flex flex-col gap-2.5 mb-6 text-left font-mono">
            <div className="flex justify-between border-b border-slate-900 pb-1.5">
              <span className="text-slate-500">Total Floors Cleared:</span>
              <span className="text-emerald-400 font-bold">5 / 5</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-1.5">
              <span className="text-slate-500">Gold Retained:</span>
              <span className="text-yellow-500 font-bold">{state.playerGold}G</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Final Deck size:</span>
              <span className="text-purple-400 font-bold">{state.deck.length} Cards</span>
            </div>
          </div>

          <button
            onClick={startGame}
            className="w-full py-2.5 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 text-black font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all text-xs"
          >
            <RotateCcw size={14} />
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
