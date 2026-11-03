// Achievements System - Level milestones with coin rewards
export interface Achievement {
    id: string;
    titleTr: string;
    titleEn: string;
    descriptionTr: string;
    descriptionEn: string;
    icon: string;
    requirement: number;
    type: 'level' | 'total_levels' | 'coins' | 'streak';
    reward: number;
    unlocked: boolean;
    claimed: boolean;
}

// Define all achievements
export const ACHIEVEMENTS: Omit<Achievement, 'unlocked' | 'claimed'>[] = [
    // Level milestones
    { id: 'level_5', titleTr: 'İlk Adımlar', titleEn: 'First Steps', descriptionTr: 'Level 5\'e ulaş', descriptionEn: 'Reach Level 5', icon: '🌟', requirement: 5, type: 'level', reward: 50 },
    { id: 'level_10', titleTr: 'Başlangıç', titleEn: 'Getting Started', descriptionTr: 'Level 10\'a ulaş', descriptionEn: 'Reach Level 10', icon: '⭐', requirement: 10, type: 'level', reward: 100 },
    { id: 'level_20', titleTr: 'Kolay Bitti', titleEn: 'Easy Done', descriptionTr: 'Level 20\'ye ulaş', descriptionEn: 'Reach Level 20', icon: '🏅', requirement: 20, type: 'level', reward: 150 },
    { id: 'level_30', titleTr: 'Orta Seviye', titleEn: 'Mid Level', descriptionTr: 'Level 30\'a ulaş', descriptionEn: 'Reach Level 30', icon: '🎖️', requirement: 30, type: 'level', reward: 200 },
    { id: 'level_50', titleTr: 'Yarı Yol', titleEn: 'Halfway', descriptionTr: 'Level 50\'ye ulaş', descriptionEn: 'Reach Level 50', icon: '🏆', requirement: 50, type: 'level', reward: 300 },
    { id: 'level_75', titleTr: 'Uzman Yolunda', titleEn: 'Expert Path', descriptionTr: 'Level 75\'e ulaş', descriptionEn: 'Reach Level 75', icon: '💎', requirement: 75, type: 'level', reward: 400 },
    { id: 'level_100', titleTr: 'EFSANE!', titleEn: 'LEGENDARY!', descriptionTr: 'Tüm levelleri tamamla!', descriptionEn: 'Complete all levels!', icon: '👑', requirement: 100, type: 'level', reward: 1000 },

    // Total completed levels
    { id: 'complete_10', titleTr: '10 Level', titleEn: '10 Levels', descriptionTr: '10 level tamamla', descriptionEn: 'Complete 10 levels', icon: '🎯', requirement: 10, type: 'total_levels', reward: 75 },
    { id: 'complete_25', titleTr: '25 Level', titleEn: '25 Levels', descriptionTr: '25 level tamamla', descriptionEn: 'Complete 25 levels', icon: '🎪', requirement: 25, type: 'total_levels', reward: 150 },
    { id: 'complete_50', titleTr: '50 Level', titleEn: '50 Levels', descriptionTr: '50 level tamamla', descriptionEn: 'Complete 50 levels', icon: '🎠', requirement: 50, type: 'total_levels', reward: 300 },
];

// Check which achievements are unlocked based on player data
export function checkAchievements(
    highestLevel: number,
    completedLevels: number[],
    claimedAchievements: string[]
): Achievement[] {
    return ACHIEVEMENTS.map(achievement => {
        let unlocked = false;

        switch (achievement.type) {
            case 'level':
                unlocked = highestLevel >= achievement.requirement;
                break;
            case 'total_levels':
                unlocked = completedLevels.length >= achievement.requirement;
                break;
        }

        return {
            ...achievement,
            unlocked,
            claimed: claimedAchievements.includes(achievement.id)
        };
    });
}

// Get newly unlocked achievements (not yet claimed)
export function getUnclaimedAchievements(achievements: Achievement[]): Achievement[] {
    return achievements.filter(a => a.unlocked && !a.claimed);
}
