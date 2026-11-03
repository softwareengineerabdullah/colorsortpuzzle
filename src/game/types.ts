// Core game types for Color Sort Puzzle

// Color IDs - using numbers for efficiency
export type ColorId = number;

// Block types for smarter gameplay
export type ItemType = 'normal' | 'hidden' | 'stone';

export interface Block {
  id: string;      // Unique identifier
  color: ColorId;  // The actual color (for hidden, this is the color that will be revealed)
  type: ItemType;  // Current state/type of the block
}

// Tube structure - layers from bottom (index 0) to top
export interface Tube {
  id: number;
  layers: (Block | null)[]; // null = empty slot
  capacity: number; // typically 4
}

// Move for undo system
export interface Move {
  fromTubeId: number;
  toTubeId: number;
  color: ColorId;
  amount: number;
}

// Game state
export interface GameState {
  tubes: Tube[];
  moves: Move[];
  moveCount: number;
  isComplete: boolean;
  selectedTubeId: number | null;
}

export interface Level {
  id: number;
  tubes: Tube[];
  colorCount?: number;
  emptyTubes?: number;
}

// Player persistent data
export interface PlayerData {
  coins: number;
  currentLevel: number;
  completedLevels: number[]; // Changed from Set<number> to number[] for JSON compatibility
  highestLevel: number;

  // Customization
  selectedTubeSkin: string;
  selectedBackground: string;
  selectedPouringEffect: string; // New
  unlockedTubeSkins: string[];
  unlockedBackgrounds: string[];
  unlockedPouringEffects: string[]; // New

  // Inventory (Consumables)
  undoCount: number;
  hintCount: number;
  extraTubeCount: number;
  skipCount: number; // New: Skip Level Item

  // Daily rewards
  dailyStreak: number;
  lastDailyClaimDate: string | null;
  normalWinStreak: number;

  // Stats
  totalMoves: number;
  totalLevelsCompleted: number;
  totalPlayTimeSeconds: number;

  // Purchases
  adsRemoved: boolean;
  isPremium: boolean;

  // Settings
  language: string | null;
  soundEnabled: boolean;

  // Daily Quests
  dailyQuests: any[];
  lastQuestRefreshDate: string | null;

  // Game session tracking
  restartCountThisLevel: number;
  usedUndoThisLevel: boolean;
  usedHintThisLevel: boolean;
  levelsCompletedToday: number;
  hintsUsedToday: number;
  coinsEarnedToday: number;
  lastPlayDate: string | null;

  // Achievements
  claimedAchievements: string[];
}

// Shop items
export interface ShopItem {
  id: string;
  name: string;
  type: 'tube_skin' | 'background' | 'coin_pack' | 'premium' | 'powerup' | 'effect' | 'booster';
  price: number; // coins
  realPrice?: string; // e.g., "$2.99"
  preview: string;
  description?: string; // Description for powerups
  amount?: number; // For boosters (e.g. 5x Undo)
  effectType?: 'undo' | 'hint' | 'skip'; // For boosters
}

// Daily reward config
export interface DailyReward {
  day: number;
  coins: number;
  bonus?: string;
}

// Color palette - Generated programmatically for performance
// Color palette - Curated High Contrast & Vibrant Colors
export const MATERIAL_COLORS = [
  '#FF2E2E', // Red (Bright)
  '#2E86FF', // Blue (Azure)
  '#FFD700', // Yellow (Gold)
  '#32CD32', // Green (Lime)
  '#9D00FF', // Purple (Electric)
  '#FF8C00', // Orange (Dark)
  '#00FFFF', // Cyan (Aqua)
  '#FF0099', // Pink (Hot)
  '#E0E0E0', // White/Silver (High Contrast)
  '#008080', // Teal
  '#FF00FF', // Magenta
  '#8B4513', // Brown (Saddle)
  '#000080', // Navy
  '#DC143C', // Crimson
  '#808000', // Olive
  '#4B0082', // Indigo
  '#FF7F50', // Coral
  '#708090', // Slate Grey
];

export const getTubeColor = (id: ColorId): string => {
  // Use modulo to cycle through colors if we exceed the palette
  if (!id) return 'transparent';
  return MATERIAL_COLORS[(id - 1) % MATERIAL_COLORS.length];
};

// Tube skins
export const TUBE_SKINS = [
  { id: 'default', name: 'Klasik', price: 0, color: 'rgba(255,255,255,0.15)' },
  { id: 'gold', name: 'Altın', price: 1000, color: 'linear-gradient(180deg, #FFD700 0%, #FFA500 100%)' },
  { id: 'dark', name: 'Karanlık', price: 1200, color: 'rgba(0,0,0,0.3)' },
  { id: 'neon', name: 'Neon', price: 1500, color: 'rgba(0,255,255,0.2)' },
  { id: 'bronze', name: 'Bronz', price: 1600, color: 'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)' },
  { id: 'crystal', name: 'Kristal', price: 2000, color: 'rgba(255,255,255,0.25)' },
  { id: 'silver', name: 'Gümüş', price: 2400, color: 'linear-gradient(135deg, #E0E0E0 0%, #9E9E9E 100%)' },
  { id: 'rainbow', name: 'Gökkuşağı', price: 3000, color: 'linear-gradient(180deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff, #9b59b6)' },
  { id: 'magma', name: 'Magma', price: 3200, color: 'linear-gradient(180deg, #ff4e50 0%, #f9d423 100%)' },
  { id: 'oceanic', name: 'Okyanus', price: 3400, color: 'linear-gradient(180deg, #2E3192 0%, #1BFFFF 100%)' },
  { id: 'emerald', name: 'Zümrüt', price: 3600, color: 'linear-gradient(180deg, #11998e 0%, #38ef7d 100%)' },
  { id: 'amethyst', name: 'Ametist', price: 3800, color: 'linear-gradient(180deg, #9D50BB 0%, #6E48AA 100%)' },
  { id: 'galaxy', name: 'Galaksi', price: 4000, color: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' },
  { id: 'pearl', name: 'İnci', price: 4200, color: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)' },
  { id: 'obsidian', name: 'Obsidyen', price: 4500, color: 'linear-gradient(135deg, #434343 0%, #000000 100%)' },
  { id: 'ruby', name: 'Yakut', price: 4800, color: 'linear-gradient(135deg, #cb2d3e 0%, #ef473a 100%)' },
  { id: 'sapphire', name: 'Safir', price: 5000, color: 'linear-gradient(135deg, #000046 0%, #1CB5E0 100%)' },
  { id: 'cyber', name: 'Siber', price: 5500, color: 'linear-gradient(135deg, #ff00cc 0%, #333399 100%)' },
  { id: 'toxic', name: 'Toksik', price: 6000, color: 'linear-gradient(180deg, #a8ff78 0%, #78ffd6 100%)' },
  { id: 'bamboo', name: 'Bambu', price: 6500, color: 'linear-gradient(180deg, #56ab2f 0%, #a8e063 100%)' },
  // ====== LEGENDARY TIER ======
  { id: 'dragon_breath', name: 'Ejderha Nefesi', price: 10000, color: 'linear-gradient(180deg, #ff0844 0%, #ffb199 50%, #ff0844 100%)' },
  { id: 'aurora_borealis', name: 'Kutup Işığı', price: 15000, color: 'linear-gradient(180deg, #43e97b 0%, #38f9d7 30%, #667eea 70%, #f093fb 100%)' },
  { id: 'void_crystal', name: 'Boşluk Kristali', price: 25000, color: 'linear-gradient(180deg, #0c0c1d 0%, #1a1a3e 30%, #6b21a8 60%, #d946ef 100%)' },
  { id: 'molten_gold', name: 'Erimiş Altın', price: 35000, color: 'linear-gradient(180deg, #f7971e 0%, #ffd200 40%, #f7971e 100%)' },
  { id: 'cosmic_diamond', name: 'Kozmik Elmas', price: 50000, color: 'linear-gradient(180deg, #e0c3fc 0%, #8ec5fc 30%, #ffffff 50%, #8ec5fc 70%, #e0c3fc 100%)' },
];

// Background themes — Premium, rich & muted tones
export const BACKGROUNDS = [
  { id: 'default', name: 'Gece', price: 0, gradient: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)' },
  { id: 'deep_ocean', name: 'Derin Okyanus', price: 800, gradient: 'linear-gradient(180deg, #0c1445 0%, #1a3a5c 50%, #0f2027 100%)' },
  { id: 'charcoal', name: 'Kömür', price: 800, gradient: 'linear-gradient(180deg, #1a1a1a 0%, #2d2d3a 50%, #1a1a2a 100%)' },
  { id: 'midnight_blue', name: 'Gece Mavisi', price: 1000, gradient: 'linear-gradient(180deg, #0b1628 0%, #172a45 50%, #1b3a5e 100%)' },
  { id: 'dark_wine', name: 'Şarap', price: 1000, gradient: 'linear-gradient(180deg, #1a0a1e 0%, #2d1b30 50%, #3d1f3a 100%)' },
  { id: 'pine_forest', name: 'Çam Ormanı', price: 1200, gradient: 'linear-gradient(180deg, #0a1f1a 0%, #1a3d2e 50%, #0f2922 100%)' },
  { id: 'twilight', name: 'Alacakaranlık', price: 1200, gradient: 'linear-gradient(180deg, #141e30 0%, #243b55 50%, #1a2940 100%)' },
  { id: 'espresso', name: 'Espresso', price: 1400, gradient: 'linear-gradient(180deg, #1b1210 0%, #2c1e1a 50%, #3a2a22 100%)' },
  { id: 'storm', name: 'Fırtına', price: 1600, gradient: 'linear-gradient(180deg, #16192e 0%, #232a42 40%, #2a3050 70%, #1c2038 100%)' },
  { id: 'volcanic_ash', name: 'Volkan Külü', price: 1600, gradient: 'linear-gradient(180deg, #1a1418 0%, #2a2025 50%, #382a30 100%)' },
  { id: 'deep_purple', name: 'Mor Gece', price: 1800, gradient: 'linear-gradient(180deg, #0d0b1e 0%, #1a1535 50%, #251e45 100%)' },
  { id: 'arctic', name: 'Kutup', price: 2000, gradient: 'linear-gradient(180deg, #0e1a2b 0%, #1c3045 50%, #1a3550 100%)' },
  { id: 'bronze_age', name: 'Tunç Çağı', price: 3000, gradient: 'linear-gradient(180deg, #1a1510 0%, #2e2418 50%, #3d3020 100%)' },
  { id: 'abyss', name: 'Uçurum', price: 4000, gradient: 'linear-gradient(180deg, #020810 0%, #0a1628 50%, #0d1f3c 100%)' },
  { id: 'obsidian', name: 'Obsidyen', price: 5000, gradient: 'linear-gradient(180deg, #0a0a0a 0%, #1a1a22 50%, #12121a 100%)' },
  { id: 'shadow', name: 'Gölge', price: 6000, gradient: 'linear-gradient(180deg, #08080f 0%, #151520 50%, #1e1e2a 100%)' },
  { id: 'royal_night', name: 'Kraliyet Gecesi', price: 10000, gradient: 'linear-gradient(180deg, #0a0820 0%, #181440 35%, #0d1030 70%, #080618 100%)' },
  // ====== MYTHIC TIER ======
  { id: 'nebula', name: 'Nebula', price: 20000, gradient: 'linear-gradient(180deg, #0a0a1a 0%, #15102e 25%, #1e1840 50%, #201540 75%, #120e28 100%)' },
  { id: 'black_ember', name: 'Kara Kor', price: 30000, gradient: 'linear-gradient(180deg, #0f0808 0%, #1e1010 30%, #2a1515 50%, #1e1010 70%, #0f0808 100%)' },
  { id: 'enchanted', name: 'Büyülü Orman', price: 50000, gradient: 'linear-gradient(180deg, #050e0a 0%, #0d2418 30%, #0a3020 55%, #0d2418 80%, #050e0a 100%)' },
  { id: 'cosmos', name: 'Kozmos', price: 100000, gradient: 'linear-gradient(180deg, #05050f 0%, #0e0e28 20%, #14103a 40%, #180e3a 60%, #0e0e28 80%, #05050f 100%)' },
  { id: 'eternal', name: 'Sonsuz Gece', price: 200000, gradient: 'linear-gradient(180deg, #020204 0%, #0a0a18 20%, #101025 40%, #0e0e20 60%, #08081a 80%, #020206 100%)' },
];

// Pouring Effects
export const POURING_EFFECTS = [
  { id: 'default', name: 'Normal', price: 0, preview: '💧' },
  { id: 'bubble', name: 'Baloncuk', price: 600, preview: '🛁' },
  { id: 'sparkle', name: 'Işıltı', price: 1000, preview: '✨' },
  { id: 'heart', name: 'Kalp', price: 1200, preview: '❤️' },
  { id: 'music', name: 'Müzik', price: 1600, preview: '🎵' },
  { id: 'confetti', name: 'Konfeti', price: 2000, preview: '🎉' },
];

// Power-ups (High Value)
export const POWERUPS: ShopItem[] = [
  { id: 'extra_tube', name: '+1 Tüp', type: 'powerup', price: 750, preview: '🧪', description: 'Bölüme boş bir tüp ekler.' },
];

// Booster Packs
export const BOOSTERS: ShopItem[] = [
  { id: 'undo_pack_5', name: '5x Geri Al', type: 'booster', price: 500, preview: '↩️', amount: 5, effectType: 'undo' },
  { id: 'hint_pack_5', name: '5x İpucu', type: 'booster', price: 600, preview: '💡', amount: 5, effectType: 'hint' },
  { id: 'skip_pack_3', name: '3x Bölüm Geç', type: 'booster', price: 1500, preview: '⏩', amount: 3, effectType: 'skip', description: 'Zor bölümleri anında atla.' },
  { id: 'starter_pack', name: 'Başlangıç Paketi', type: 'booster', price: 600, preview: '🎒', description: '3 Geri Al + 3 İpucu', amount: 1 },
  { id: 'mega_pack', name: 'Mega Paket', type: 'booster', price: 2500, preview: '💎', description: '10 Geri Al + 10 İpucu + 2 Geç', amount: 1 },
  // ====== BULK ELITE PACKS ======
  { id: 'undo_bulk_20', name: '20x Geri Al', type: 'booster', price: 1800, preview: '↩️', amount: 20, effectType: 'undo', description: '20 Geri Al hakkı (Toptan)' },
  { id: 'hint_bulk_20', name: '20x İpucu', type: 'booster', price: 2200, preview: '💡', amount: 20, effectType: 'hint', description: '20 İpucu hakkı (Toptan)' },
  { id: 'skip_bulk_10', name: '10x Bölüm Geç', type: 'booster', price: 5000, preview: '⏩', amount: 10, effectType: 'skip', description: '10 Atlama hakkı (Toptan)' },
  { id: 'ultimate_pack', name: 'Efsane Paket', type: 'booster', price: 10000, preview: '👑', description: '30 Geri Al + 30 İpucu + 10 Geç + 5 Tüp', amount: 1 },
];

// Daily rewards configuration
export const DAILY_REWARDS: DailyReward[] = [
  { day: 1, coins: 10 },
  { day: 2, coins: 15 },
  { day: 3, coins: 20 },
  { day: 4, coins: 30 },
  { day: 5, coins: 40 },
  { day: 6, coins: 60 },
  { day: 7, coins: 100, bonus: '🎁 Haftalık Bonus!' },
];

// Trophy Road milestone definitions
export interface TrophyMilestone {
  id: string;
  name: string;
  icon: string;
  trophies: number;
  coinReward?: number;
  undoReward?: number;
  hintReward?: number;
  skipReward?: number;
  tubeReward?: number;
}

export const TROPHY_MILESTONES: TrophyMilestone[] = [
  { id: 'tm_50', name: 'Çaylak', icon: '🌱', trophies: 50, coinReward: 100 },
  { id: 'tm_100', name: 'Başlangıç', icon: '⭐', trophies: 100, coinReward: 200, undoReward: 3 },
  { id: 'tm_200', name: 'Öğrenci', icon: '📚', trophies: 200, coinReward: 300, hintReward: 3 },
  { id: 'tm_350', name: 'Yetenekli', icon: '🎯', trophies: 350, coinReward: 500, tubeReward: 2 },
  { id: 'tm_500', name: 'Usta', icon: '🔨', trophies: 500, coinReward: 750, skipReward: 2 },
  { id: 'tm_750', name: 'Uzman', icon: '🧠', trophies: 750, coinReward: 1000, undoReward: 5, hintReward: 3 },
  { id: 'tm_1000', name: 'Sıralama Kralı', icon: '👑', trophies: 1000, coinReward: 1500, tubeReward: 3 },
  { id: 'tm_1500', name: 'Efsane', icon: '🏅', trophies: 1500, coinReward: 2000, skipReward: 3, hintReward: 5 },
  { id: 'tm_2000', name: 'Şampiyon', icon: '🏆', trophies: 2000, coinReward: 3000, undoReward: 10 },
  { id: 'tm_2500', name: 'Dahi', icon: '💎', trophies: 2500, coinReward: 4000, tubeReward: 5 },
  { id: 'tm_3000', name: 'Grandmaster', icon: '🌟', trophies: 3000, coinReward: 5000, hintReward: 10, skipReward: 5 },
  { id: 'tm_3500', name: 'İmparator', icon: '🦅', trophies: 3500, coinReward: 7500, undoReward: 15 },
  { id: 'tm_4000', name: 'Tanrı', icon: '⚡', trophies: 4000, coinReward: 10000, tubeReward: 10 },
  { id: 'tm_4500', name: 'Kozmik Varlık', icon: '🌌', trophies: 4500, coinReward: 15000, skipReward: 10 },
  { id: 'tm_5000', name: 'Evrenin Efendisi', icon: '🔱', trophies: 5000, coinReward: 25000, undoReward: 20, hintReward: 20, skipReward: 10, tubeReward: 10 },
];
