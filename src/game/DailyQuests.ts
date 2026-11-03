// Daily Quests System - Simple understandable Turkish quests
export type RewardType = 'coins' | 'undo' | 'hint';

export interface Quest {
    id: string;
    type: string;
    target: number;
    targetId?: string; // For specific items (e.g. 'magma' skin)
    progress: number;
    rewardType: RewardType;
    rewardAmount: number;
    completed: boolean;
    claimed: boolean;
    titleTr: string;
    titleEn: string;
}

export interface DailyQuestsData {
    quests: Quest[];
    lastRefreshDate: string;
}

// Simple, understandable quest definitions
// Types MUST match StorageService.updateQuestProgress() calls:
// 'complete_levels', 'play_levels', 'no_undo_level', 'complete_fast', 'use_hints', 'earn_coins'
const QUEST_TEMPLATES = [
    { type: 'complete_levels', target: 3, titleTr: '3 Seviye Tamamla', titleEn: 'Complete 3 Levels', rewardType: 'coins' as RewardType, rewardAmount: 50 },
    { type: 'complete_levels', target: 5, titleTr: '5 Seviye Tamamla', titleEn: 'Complete 5 Levels', rewardType: 'coins' as RewardType, rewardAmount: 100 },
    { type: 'no_undo_level', target: 1, titleTr: 'Geri Almadan 1 Seviye Bitir', titleEn: 'Complete 1 Level Without Undo', rewardType: 'hint' as RewardType, rewardAmount: 1 },
    { type: 'no_undo_level', target: 2, titleTr: 'Geri Almadan 2 Seviye Bitir', titleEn: 'Complete 2 Levels Without Undo', rewardType: 'coins' as RewardType, rewardAmount: 75 },
    { type: 'use_hints', target: 2, titleTr: '2 İpucu Kullan', titleEn: 'Use 2 Hints', rewardType: 'undo' as RewardType, rewardAmount: 2 },
    { type: 'play_levels', target: 5, titleTr: '5 Oyun Oyna', titleEn: 'Play 5 Games', rewardType: 'coins' as RewardType, rewardAmount: 40 },
];

// Generate today's quests - pick 3 random
import { TUBE_SKINS, BACKGROUNDS } from './types';

export function generateDailyQuests(unlockedSkins: string[] = [], unlockedBackgrounds: string[] = []): Quest[] {
    // Use today's date as seed
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

    // Create dynamic quests based on locked items
    const availableSkins = TUBE_SKINS.filter(s => !unlockedSkins.includes(s.id));
    const availableBackgrounds = BACKGROUNDS.filter(b => !unlockedBackgrounds.includes(b.id));

    const dynamicQuests = [];

    // 1. Chance to add a "Buy Skin" quest if available
    if (availableSkins.length > 0 && Math.random() > 0.5) { // Deterministic randomness would be better but this is simple context
        // Use seed to pick, not Math.random actually for consistency across reloads if not saved
        const skinIndex = seed % availableSkins.length;
        const skin = availableSkins[skinIndex];
        dynamicQuests.push({
            type: 'buy_skin',
            target: 1,
            targetId: skin.id, // Store target ID
            titleTr: `'${skin.name}' Tüpünü Satın Al`,
            titleEn: `Buy '${skin.name}' Tube`,
            rewardType: 'coins' as RewardType,
            rewardAmount: 300 // High reward
        });
    }

    // 2. Chance to add a "Buy Background" quest
    if (availableBackgrounds.length > 0 && dynamicQuests.length < 1 && (seed % 2 === 0)) {
        const bgIndex = (seed * 2) % availableBackgrounds.length;
        const bg = availableBackgrounds[bgIndex];
        dynamicQuests.push({
            type: 'buy_background',
            target: 1,
            targetId: bg.id,
            titleTr: `'${bg.name}' Temasını Satın Al`,
            titleEn: `Buy '${bg.name}' Theme`,
            rewardType: 'coins' as RewardType,
            rewardAmount: 300
        });
    }

    // Shuffle templates
    const shuffled = [...QUEST_TEMPLATES].sort((a, b) => {
        const rand1 = Math.sin(seed + QUEST_TEMPLATES.indexOf(a)) * 10000;
        const rand2 = Math.sin(seed + QUEST_TEMPLATES.indexOf(b)) * 10000;
        return (rand1 - Math.floor(rand1)) - (rand2 - Math.floor(rand2));
    });

    // Combine: Use dynamic quest if exists, fill rest with templates
    const selectedTemplates = shuffled.slice(0, 3 - dynamicQuests.length);

    // Map templates to Quest objects
    const standardQuests = selectedTemplates.map((template, index) => ({
        id: `quest_${index}_${seed}`,
        type: template.type,
        target: template.target,
        progress: 0,
        rewardType: template.rewardType,
        rewardAmount: template.rewardAmount,
        completed: false,
        claimed: false,
        titleTr: template.titleTr,
        titleEn: template.titleEn
    }));

    // Map dynamic quests to Quest objects (need IDs)
    const finalDynamicQuests = dynamicQuests.map((q, index) => ({
        id: `quest_dyn_${index}_${seed}`,
        type: q.type,
        target: q.target,
        targetId: q.targetId,
        progress: 0,
        rewardType: q.rewardType,
        rewardAmount: q.rewardAmount,
        completed: false,
        claimed: false,
        titleTr: q.titleTr,
        titleEn: q.titleEn
    }));

    return [...finalDynamicQuests, ...standardQuests];
}

// Check if quests need refresh (new day)
export function shouldRefreshQuests(lastRefreshDate: string | null): boolean {
    if (!lastRefreshDate) return true;

    const today = new Date().toDateString();
    return lastRefreshDate !== today;
}

// Get time until quest refresh (midnight)
export function getTimeUntilRefresh(): { hours: number; minutes: number } {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);

    const diff = midnight.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return { hours, minutes };
}
