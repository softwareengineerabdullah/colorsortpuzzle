// i18n - Translations for Turkish & English
export type Language = 'tr' | 'en';

export interface Translations {
    // App
    appName: string;
    enjoyTheGame: string;

    // Menu
    play: string;
    continue: string;
    levels: string;
    shop: string;
    stats: string;
    settings: string;
    dailyQuests: string;
    progressLabel: string;
    quests: string;
    achievementsTitle: string;

    // Game
    level: string;
    moves: string;
    menu: string;
    undo: string;
    restart: string;
    hint: string;

    // Victory
    levelComplete: string;
    claimReward: string;
    claimRewardBtn: string;
    claimed: string;
    nextLevel: string;
    nextLevelBtn: string;
    mainMenu: string;
    congratulations: string;
    newChaptersSoon: string;
    total: string;
    totalLabel: string;
    levelSkipped: string;

    // Daily Reward
    dailyReward: string;
    day: string;
    weeklyBonus: string;
    claimDaily: string;
    dailyTip: string;

    // Shop
    tubeSkins: string;
    themes: string;
    coins: string;
    select: string;
    selected: string;
    coinPacksSoon: string;
    removeAds: string;
    restorePurchases: string;
    buyCoins: string;

    // Stats
    completedLevels: string;
    highestLevel: string;
    totalCoins: string;
    totalMoves: string;
    dailyStreak: string;
    unlockedSkins: string;
    achievements: string;
    leaderboard: string;
    beginner: string;
    expert: string;
    legend: string;
    loyalPlayer: string;
    completeLevels: string;
    complete7DayStreak: string;

    // Settings
    language: string;
    sound: string;
    noAds: string;

    // Quests
    questsRefreshIn: string;
    allQuestsComplete: string;
    useHints: string;
    noUndoLevel: string;
    refreshIn: string;
    allQuestsDone: string;
    claim: string;
    earned: string;
    dailyBonus: string;
    claimBonusInfo: string;
    bonusClaimed: string;
    completeAll: string;

    // Level Select
    totalLevels: string;
    easyTier: string;
    mediumTier: string;
    hardTier: string;
    expertTier: string;

    // Tutorial
    tutorialStep1: string;
    tutorialStep2: string;
    tutorialGotIt: string;

    // Common
    back: string;
    cancel: string;
    notEnoughCoins: string;
    adRestart: string;
    watchAdToRestart: string;
    freeRestart: string;

    // Perfect Play Bonuses
    perfectNoUndo: string;
    perfectNoHint: string;

    // Streak
    streakMultiplier: string;
    streakDay: string;

    // Notifications
    notifications: string;
    notificationsDesc: string;

    // QR Landing
    qrWelcome: string;
    qrBonusTitle: string;
    qrBonusDesc: string;
    qrStartPlaying: string;
    qrAlreadyClaimed: string;
}

const tr: Translations = {
    appName: 'Color Sort',
    enjoyTheGame: '🎮 Renkleri sırala, zihni rahatlat',

    play: 'Oyna',
    continue: 'Devam Et',
    levels: 'Leveller',
    shop: 'Mağaza',
    stats: 'İstatistikler',
    settings: 'Ayarlar',
    dailyQuests: 'Günlük Görevler',
    progressLabel: 'İlerleme',
    quests: 'Görevler',
    achievementsTitle: 'Başarımlar',

    level: 'Level',
    moves: 'Hamle',
    menu: 'Menü',
    undo: 'Geri Al',
    restart: 'Baştan',
    hint: 'İpucu',

    levelComplete: '🎉 Tebrikler!',
    claimReward: 'Ödülü Al',
    claimRewardBtn: '🎁 ÖDÜLÜ AL',
    claimed: 'Alındı ✓',
    nextLevel: 'Sonraki Level →',
    nextLevelBtn: '▶ SONRAKİ LEVEL',
    mainMenu: 'Ana Menü',
    congratulations: '🏆 Harikasın!',
    newChaptersSoon: 'Yeni bölümler yakında!',
    total: 'Toplam',
    totalLabel: 'Toplam:',
    levelSkipped: '⏩ Bölüm Geçildi',

    dailyReward: '🎁 Günlük Ödül',
    day: 'Gün',
    weeklyBonus: '🌟 Haftalık Bonus!',
    claimDaily: 'Ödülü Al',
    dailyTip: 'Her gün gel, daha fazla kazan!',

    tubeSkins: 'Tüpler',
    themes: 'Temalar',
    coins: 'Coin',
    select: 'Seç',
    selected: '✓ Seçili',
    coinPacksSoon: 'Coin paketleri yakında eklenecek!',
    removeAds: '🚫 Reklamları Kaldır',
    restorePurchases: 'Satın Almaları Geri Yükle',
    buyCoins: 'Coin Satın Al',

    completedLevels: 'Tamamlanan',
    highestLevel: 'En Yüksek',
    totalCoins: 'Toplam Coin',
    totalMoves: 'Toplam Hamle',
    dailyStreak: 'Günlük Seri',
    unlockedSkins: 'Açılan Skinler',
    achievements: '🏆 Başarımlar',
    beginner: 'Başlangıç',
    expert: 'Uzman',
    legend: 'Efsane',
    loyalPlayer: 'Sadık Oyuncu',
    completeLevels: 'Level Tamamla',
    complete7DayStreak: '7 günlük seri yap',
    leaderboard: 'Liderlik Tablosu',

    language: 'Dil',
    sound: 'Ses',
    noAds: 'Reklamsız',

    questsRefreshIn: 'Görevler yenilenecek:',
    allQuestsComplete: 'Tüm görevler tamamlandı!',
    useHints: 'İpucu Kullan',
    noUndoLevel: 'Geri Almadan Bitir',
    refreshIn: '🕐 Yenileme:',
    allQuestsDone: '✅ Tüm görevler tamamlandı! Yarın tekrar gel.',
    claim: 'AL',
    earned: 'Kazanılan',
    dailyBonus: 'Sürpriz Ödül',
    claimBonusInfo: 'Hepsini bitir, sürprizi kap!',
    bonusClaimed: 'Ödül Alındı!',
    completeAll: 'Hepsini Tamamla',

    totalLevels: 'Toplam',
    easyTier: '🟢 Kolay',
    mediumTier: '🟡 Orta',
    hardTier: '🟠 Zor',
    expertTier: '🔴 Uzman',

    tutorialStep1: 'Bir tüpe dokun, rengi seç',
    tutorialStep2: 'Aynı renkli tüpe dokun, rengi aktar',
    tutorialGotIt: 'Anladım! 👍',

    back: 'Geri',
    cancel: 'İptal',
    notEnoughCoins: 'Coin veya reklam ile alabilirsin',
    adRestart: 'Reklam İzle',
    watchAdToRestart: 'Baştan başlamak için reklam izle',
    freeRestart: 'Ücretsiz',

    perfectNoUndo: 'Geri Almadan',
    perfectNoHint: 'İpucu Kullanmadan',
    streakMultiplier: 'Seri Çarpanı',
    streakDay: 'gün serisi',
    notifications: '🔔 Bildirimler',
    notificationsDesc: 'Günlük hatırlatmalar',
    qrWelcome: '🎉 Hoş Geldin!',
    qrBonusTitle: '🎁 QR Bonus!',
    qrBonusDesc: 'QR kod ile geldiğin için sana 100 bonus coin!',
    qrStartPlaying: '🎮 Oynamaya Başla!',
    qrAlreadyClaimed: 'QR bonusunu zaten aldın!'
};

const en: Translations = {
    appName: 'Color Sort',
    enjoyTheGame: '🎮 Sort colors, relax your mind',

    play: 'Play',
    continue: 'Continue',
    levels: 'Levels',
    shop: 'Shop',
    stats: 'Stats',
    settings: 'Settings',
    dailyQuests: 'Daily Quests',
    progressLabel: 'Progress',
    quests: 'Quests',
    achievementsTitle: 'Achievements',

    level: 'Level',
    moves: 'Moves',
    menu: 'Menu',
    undo: 'Undo',
    restart: 'Restart',
    hint: 'Hint',

    levelComplete: '🎉 Congrats!',
    claimReward: 'Claim Reward',
    claimRewardBtn: '🎁 CLAIM REWARD',
    claimed: 'Claimed ✓',
    nextLevel: 'Next Level →',
    nextLevelBtn: '▶ NEXT LEVEL',
    mainMenu: 'Main Menu',
    congratulations: '🏆 Amazing!',
    newChaptersSoon: 'New chapters coming soon!',
    total: 'Total',
    totalLabel: 'Total:',
    levelSkipped: '⏩ Level Skipped',

    dailyReward: '🎁 Daily Reward',
    day: 'Day',
    weeklyBonus: '🌟 Weekly Bonus!',
    claimDaily: 'Claim',
    dailyTip: 'Come back daily for more rewards!',

    tubeSkins: 'Tubes',
    themes: 'Themes',
    coins: 'Coins',
    select: 'Select',
    selected: '✓ Selected',
    coinPacksSoon: 'Coin packs coming soon!',
    removeAds: '🚫 Remove Ads',
    restorePurchases: 'Restore Purchases',
    buyCoins: 'Buy Coins',

    completedLevels: 'Completed',
    highestLevel: 'Highest',
    totalCoins: 'Total Coins',
    totalMoves: 'Total Moves',
    dailyStreak: 'Daily Streak',
    unlockedSkins: 'Unlocked Skins',
    achievements: '🏆 Achievements',
    beginner: 'Beginner',
    expert: 'Expert',
    legend: 'Legend',
    loyalPlayer: 'Loyal Player',
    completeLevels: 'Complete Levels',
    complete7DayStreak: 'Complete 7-day streak',
    leaderboard: 'Leaderboard',

    language: 'Language',
    sound: 'Sound',
    noAds: 'No Ads',

    questsRefreshIn: 'Quests refresh in:',
    allQuestsComplete: 'All quests completed!',
    useHints: 'Use Hints',
    noUndoLevel: 'Complete Without Undo',
    refreshIn: '🕐 Refresh:',
    allQuestsDone: '✅ All quests done! Come back tomorrow.',
    claim: 'CLAIM',
    earned: 'Earned',
    dailyBonus: 'Surprise Reward',
    claimBonusInfo: 'Complete all to get the surprise!',
    bonusClaimed: 'Reward Claimed!',
    completeAll: 'Complete All',

    totalLevels: 'Total',
    easyTier: '🟢 Easy',
    mediumTier: '🟡 Medium',
    hardTier: '🟠 Hard',
    expertTier: '🔴 Expert',

    tutorialStep1: 'Tap a tube to select a color',
    tutorialStep2: 'Tap another tube to pour the color',
    tutorialGotIt: 'Got it! 👍',

    back: 'Back',
    cancel: 'Cancel',
    notEnoughCoins: 'Buy with coins or watch ad',
    adRestart: 'Watch Ad',
    watchAdToRestart: 'Watch ad to restart',
    freeRestart: 'Free',

    perfectNoUndo: 'No Undo Used',
    perfectNoHint: 'No Hint Used',
    streakMultiplier: 'Streak Bonus',
    streakDay: 'day streak',
    notifications: '🔔 Notifications',
    notificationsDesc: 'Daily reminders',
    qrWelcome: '🎉 Welcome!',
    qrBonusTitle: '🎁 QR Bonus!',
    qrBonusDesc: 'You get 100 bonus coins for coming via QR code!',
    qrStartPlaying: '🎮 Start Playing!',
    qrAlreadyClaimed: 'QR bonus already claimed!',
};

export const translations: Record<Language, Translations> = { tr, en };
