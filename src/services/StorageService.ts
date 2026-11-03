// Storage Service - localStorage wrapper with all game data
import { Language } from '../i18n';
import { Quest, RewardType, generateDailyQuests, shouldRefreshQuests } from '../game/DailyQuests';

const STORAGE_KEY = 'color_sort_puzzle_save';

export interface SaveData {
    // Basic
    coins: number;
    currentLevel: number;
    completedLevels: number[];
    highestLevel: number;

    // Customization
    selectedTubeSkin: string;
    selectedBackground: string;
    unlockedTubeSkins: string[];
    unlockedBackgrounds: string[];
    selectedPouringEffect: string; // New
    unlockedPouringEffects: string[]; // New

    // Daily rewards
    dailyStreak: number;
    lastDailyClaimDate: string | null;
    fastPlayStreak: number; // New: Win streak for Fast Play
    fastPlaysToday: number; // New: Tracker for Daily Target
    normalWinStreak: number; // New: Win streak for normal levels
    bestFastPlayStreak: number; // New: Best ever Fast Play streak

    // Stats
    totalMoves: number;
    totalLevelsCompleted: number;
    totalPlayTimeSeconds: number;

    // Purchases
    adsRemoved: boolean;
    isPremium: boolean;

    // Consumables (purchased with coins)
    undoCount: number;
    hintCount: number;
    extraTubeCount: number;
    skipCount: number; // New

    // Settings
    language: Language | null; // null = not selected yet
    soundEnabled: boolean;

    // Daily Quests
    dailyQuests: Quest[];
    lastQuestRefreshDate: string | null;
    dailyBonusClaimed: boolean; // New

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

    // Trophy Road
    trophies: number;
    claimedTrophyRewards: string[];

    // 30-Day Login Calendar
    loginCalendarDay: number;
    lastCalendarDate: string | null;

    // Lucky Wheel
    freeSpinUsedToday: boolean;
    wheelSpinsToday: number;

    // Onboarding
    menuOnboardingDone: boolean;

    // Daily Puzzle
    dailyPuzzleCompletedDate: string | null;

    // Timed Challenge
    timedChallengeHighScore: number;
    timedChallengePlaysToday: number;

    // Notifications
    notificationsEnabled: boolean;

    // QR Code
    qrSource: string | null;
    qrBonusClaimed: boolean;
}

const DEFAULT_SAVE: SaveData = {
    coins: 50,
    currentLevel: 1,
    completedLevels: [],
    highestLevel: 1,
    selectedTubeSkin: 'default',
    selectedBackground: 'default',
    unlockedTubeSkins: ['default'],
    unlockedBackgrounds: ['default'],
    selectedPouringEffect: 'default',
    unlockedPouringEffects: ['default'],
    dailyStreak: 0,
    lastDailyClaimDate: null,
    fastPlayStreak: 0,
    fastPlaysToday: 0,
    normalWinStreak: 0,
    bestFastPlayStreak: 0,
    totalMoves: 0,
    totalLevelsCompleted: 0,
    totalPlayTimeSeconds: 0,
    adsRemoved: false,
    isPremium: false,
    undoCount: 3,
    hintCount: 3,
    extraTubeCount: 0,
    skipCount: 2, // Give 2 skip credits by default
    language: null,
    soundEnabled: true,
    dailyQuests: [],
    lastQuestRefreshDate: null,
    dailyBonusClaimed: false,
    restartCountThisLevel: 0,
    usedUndoThisLevel: false,
    usedHintThisLevel: false,
    levelsCompletedToday: 0,
    hintsUsedToday: 0,
    coinsEarnedToday: 0,
    lastPlayDate: null,
    claimedAchievements: [],
    trophies: 0,
    claimedTrophyRewards: [],
    loginCalendarDay: 0,
    lastCalendarDate: null,
    freeSpinUsedToday: false,
    wheelSpinsToday: 0,
    menuOnboardingDone: false,
    dailyPuzzleCompletedDate: null,
    timedChallengeHighScore: 0,
    timedChallengePlaysToday: 0,
    notificationsEnabled: true,
    qrSource: null,
    qrBonusClaimed: false,
};

class StorageServiceClass {
    private data: SaveData;

    constructor() {
        this.data = this.load();
        this.checkDailyReset();
        this.checkQuestRefresh();
    }

    private load(): SaveData {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                // Migrate old quests that don't have rewardType
                if (parsed.dailyQuests) {
                    parsed.dailyQuests = parsed.dailyQuests.map((q: any) => ({
                        ...q,
                        rewardType: q.rewardType || 'coins',
                        rewardAmount: q.rewardAmount || q.reward || 50
                    }));
                }
                // Migrate: grant starter items if player has 0 of both
                if ((parsed.undoCount === 0 || parsed.undoCount === undefined) &&
                    (parsed.hintCount === 0 || parsed.hintCount === undefined) &&
                    !parsed._starterGranted) {
                    parsed.undoCount = 3;
                    parsed.hintCount = 3;
                    parsed.skipCount = 2; // Retroactive grant
                    parsed._starterGranted = true;
                }

                // Ensure skipCount exists for old saves
                if (parsed.skipCount === undefined) {
                    parsed.skipCount = 2;
                }

                return { ...DEFAULT_SAVE, ...parsed };
            }
        } catch (e) {
            console.error('Failed to load save data:', e);
        }
        return { ...DEFAULT_SAVE };
    }

    save(): void {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.error('Failed to save data:', e);
        }
    }

    getData(): SaveData {
        return { ...this.data };
    }

    updateData(updates: Partial<SaveData>): void {
        this.data = { ...this.data, ...updates };
        this.save();
    }

    private checkDailyReset(): void {
        const today = new Date().toDateString();
        if (this.data.lastPlayDate !== today) {
            this.data.levelsCompletedToday = 0;
            this.data.hintsUsedToday = 0;
            this.data.coinsEarnedToday = 0;
            this.data.fastPlaysToday = 0; // Reset Daily Target
            this.data.freeSpinUsedToday = false; // Reset free spin
            this.data.wheelSpinsToday = 0; // Reset wheel spins
            this.data.timedChallengePlaysToday = 0; // Reset timed challenge plays
            this.data.lastPlayDate = today;
            this.save();
        }
    }

    private checkQuestRefresh(): void {
        if (shouldRefreshQuests(this.data.lastQuestRefreshDate)) {
            this.data.dailyQuests = generateDailyQuests(this.data.unlockedTubeSkins, this.data.unlockedBackgrounds);
            this.data.lastQuestRefreshDate = new Date().toDateString();
            this.data.dailyBonusClaimed = false;
            this.save();
        }
    }

    // Force refresh quests (for testing)
    forceRefreshQuests(): void {
        this.data.dailyQuests = generateDailyQuests(this.data.unlockedTubeSkins, this.data.unlockedBackgrounds);
        this.data.lastQuestRefreshDate = new Date().toDateString();
        this.data.dailyBonusClaimed = false;
        this.save();
    }

    // Coins
    addCoins(amount: number): void {
        this.data.coins += amount;
        this.data.coinsEarnedToday += amount;
        this.updateQuestProgress('earn_coins', amount);
        this.save();
    }

    spendCoins(amount: number): boolean {
        if (this.data.coins >= amount) {
            this.data.coins -= amount;
            this.save();
            return true;
        }
        return false;
    }

    setAdsRemoved(): void {
        this.data.adsRemoved = true;
        this.save();
    }

    // Level completion
    completeLevel(levelId: number, usedUndo: boolean): void {
        if (!this.data.completedLevels.includes(levelId)) {
            this.data.completedLevels.push(levelId);
        }
        this.data.highestLevel = Math.max(this.data.highestLevel, levelId + 1);
        this.data.currentLevel = Math.min(levelId + 1, 5000); // Changed max level cap from 100 to 5000
        this.data.totalLevelsCompleted++;
        this.data.levelsCompletedToday++;
        this.data.restartCountThisLevel = 0;
        this.data.usedUndoThisLevel = false;
        this.data.usedHintThisLevel = false;

        // Update quests
        this.updateQuestProgress('complete_levels', 1);
        this.updateQuestProgress('play_levels', 1);
        if (!usedUndo) {
            this.updateQuestProgress('no_undo_level', 1);
            this.updateQuestProgress('complete_fast', 1);
        }

        this.save();
    }

    // Undo/Hint management
    useUndo(): boolean {
        if (this.data.undoCount > 0) {
            this.data.undoCount--;
            this.data.usedUndoThisLevel = true;
            this.save();
            return true;
        }
        return false;
    }

    useHint(): boolean {
        if (this.data.hintCount > 0) {
            this.data.hintCount--;
            this.data.hintsUsedToday++;
            this.data.usedHintThisLevel = true;
            this.updateQuestProgress('use_hints', 1);
            this.save();
            return true;
        }
        return false;
    }

    useSkip(): boolean {
        if (this.data.skipCount > 0) {
            this.data.skipCount--;
            this.save();
            return true;
        }
        return false;
    }

    addUndo(count: number = 1): void {
        this.data.undoCount += count;
        this.save();
    }

    addHint(count: number = 1): void {
        this.data.hintCount += count;
        this.save();
    }

    addSkip(count: number = 1): void {
        this.data.skipCount += count;
        this.save();
    }

    // Restart tracking
    incrementRestart(): number {
        this.data.restartCountThisLevel++;
        this.save();
        return this.data.restartCountThisLevel;
    }

    resetRestartCount(): void {
        this.data.restartCountThisLevel = 0;
        this.data.usedUndoThisLevel = false;
        this.data.usedHintThisLevel = false;
        this.save();
    }

    // Quest progress
    updateQuestProgress(type: string, amount: number, targetId?: string): void {
        let updated = false;
        this.data.dailyQuests = this.data.dailyQuests.map(quest => {
            if (quest.type === type && !quest.completed) {
                // If quest has a specific target ID, check if it matches
                if (quest.targetId && targetId && quest.targetId !== targetId) {
                    return quest;
                }

                // If quest has target ID but no target ID provided (e.g. general purchase), 
                // strictly speaking we shouldn't count it, but for safety let's require match if quest has it.
                if (quest.targetId && !targetId) {
                    return quest;
                }

                const newProgress = Math.min(quest.progress + amount, quest.target);
                if (newProgress >= quest.target) {
                    updated = true;
                    return { ...quest, progress: newProgress, completed: true };
                }
                updated = true;
                return { ...quest, progress: newProgress };
            }
            return quest;
        });
        if (updated) this.save();
    }

    // Claim quest reward - returns the reward info
    claimQuestReward(questId: string): { type: RewardType; amount: number } | null {
        let reward: { type: RewardType; amount: number } | null = null;

        this.data.dailyQuests = this.data.dailyQuests.map(quest => {
            if (quest.id === questId && quest.completed && !quest.claimed) {
                reward = { type: quest.rewardType, amount: quest.rewardAmount };
                return { ...quest, claimed: true };
            }
            return quest;
        });

        if (reward !== null) {
            // Give the reward
            const { type, amount } = reward;
            switch (type) {
                case 'coins':
                    this.data.coins += amount;
                    break;
                case 'undo':
                    this.data.undoCount += amount;
                    break;
                case 'hint':
                    this.data.hintCount += amount;
                    break;
                case 'skip':
                    this.data.skipCount += amount;
                    break;
            }
            this.save();
        }

        return reward;
    }

    // Claim completion bonus
    // Claim completion bonus
    claimDailyQuestBonus(): { type: string, reward: string } | null {
        console.log("StorageService: claimDailyQuestBonus called");
        // Check if already claimed
        if (this.data.dailyBonusClaimed) {
            console.log("StorageService: Already claimed today");
            return null;
        }

        // Check if we have quests and all are completed
        const hasQuests = this.data.dailyQuests && this.data.dailyQuests.length > 0;
        const allCompleted = hasQuests && this.data.dailyQuests.every(q => q.completed);

        console.log("StorageService: hasQuests", hasQuests, "allCompleted", allCompleted);

        if (allCompleted) {
            this.data.dailyBonusClaimed = true;

            // Randomize Reward
            const rand = Math.random();
            let rewardType = "Common";
            let rewardText = "";

            if (rand < 0.6) {
                // COMMON (60%): 50 Coins + 1 Hint + 1 Undo
                this.addCoins(50);
                this.addHint(1);
                this.addUndo(1);
                rewardType = "Standart Paket";
                rewardText = "50 Altın, 1 İpucu, 1 Geri Al";
            } else if (rand < 0.9) {
                // RARE (30%): 100 Coins
                this.addCoins(100);
                rewardType = "Büyük Hazine";
                rewardText = "100 Altın!";
            } else {
                // EPIC (10%): Item Pack (no extra tubes!)
                this.addHint(2);
                this.addUndo(2);
                this.addSkip(1);
                rewardType = "Efsanevi Paket";
                rewardText = "2 İpucu, 2 Geri Al, 1 Geç!";
            }

            this.save();
            return { type: rewardType, reward: rewardText };
        }
        return null;
    }

    // Skins & Backgrounds
    unlockSkin(skinId: string): void {
        if (!this.data.unlockedTubeSkins.includes(skinId)) {
            this.data.unlockedTubeSkins.push(skinId);
            this.save();
        }
    }

    unlockBackground(bgId: string): void {
        if (!this.data.unlockedBackgrounds.includes(bgId)) {
            this.data.unlockedBackgrounds.push(bgId);
            this.save();
        }
    }

    unlockPouringEffect(effectId: string): void {
        if (!this.data.unlockedPouringEffects.includes(effectId)) {
            this.data.unlockedPouringEffects.push(effectId);
            this.save();
        }
    }

    addExtraTube(count: number = 1): void {
        this.data.extraTubeCount = (this.data.extraTubeCount || 0) + count;
        this.save();
    }

    useExtraTube(): boolean {
        if ((this.data.extraTubeCount || 0) > 0) {
            this.data.extraTubeCount--;
            this.save();
            return true;
        }
        return false;
    }

    // Daily reward
    checkDailyReward(): { canClaim: boolean; currentDay: number } {
        const today = new Date().toDateString();
        const lastClaim = this.data.lastDailyClaimDate;

        if (!lastClaim) {
            return { canClaim: true, currentDay: 1 };
        }

        if (lastClaim === today) {
            return { canClaim: false, currentDay: this.data.dailyStreak };
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (lastClaim === yesterday.toDateString()) {
            const nextDay = (this.data.dailyStreak % 7) + 1;
            return { canClaim: true, currentDay: nextDay };
        }

        return { canClaim: true, currentDay: 1 };
    }

    claimDailyReward(day: number): void {
        this.data.lastDailyClaimDate = new Date().toDateString();
        this.data.dailyStreak = day;
        this.save();
    }

    // Settings
    setLanguage(lang: Language): void {
        this.data.language = lang;
        this.save();
    }

    setSoundEnabled(enabled: boolean): void {
        this.data.soundEnabled = enabled;
        this.save();
    }

    // Reset
    resetProgress(): void {
        const keepPurchases = {
            adsRemoved: this.data.adsRemoved,
            isPremium: this.data.isPremium,
            language: this.data.language,
            soundEnabled: this.data.soundEnabled,
            unlockedTubeSkins: this.data.isPremium ? this.data.unlockedTubeSkins : ['default'],
            unlockedBackgrounds: this.data.isPremium ? this.data.unlockedBackgrounds : ['default']
        };

        this.data = { ...DEFAULT_SAVE, ...keepPurchases };
        this.save();
    }
}

export const StorageService = new StorageServiceClass();
