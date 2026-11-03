// Main Menu Screen - Clean Redesign with Onboarding
import React, { useState, useCallback, useEffect } from 'react';
import { useGame } from '../store';
import { checkAchievements, TROPHY_MILESTONES } from '../game';
import { StorageService } from '../services';
import { Share } from '@capacitor/share';
import { Icon, IconName } from '../components/Icon';
import './MainMenu.css';

// Onboarding steps - each step highlights a feature
const ONBOARDING_STEPS: Array<{ id: string, icon: IconName, title: string, desc: string }> = [
    {
        id: 'play',
        icon: 'FlaskConical',
        title: 'Oyna!',
        desc: 'Bölümleri sırayla tamamla veya Hızlı Oyna ile hızlıca coin kazan!',
    },
    {
        id: 'shop',
        icon: 'ShoppingCart',
        title: 'Mağaza',
        desc: 'Tüp kaplamaları, arkaplanlar ve güçlü boosterlar satın al!',
    },
    {
        id: 'quests',
        icon: 'ScrollText',
        title: 'Görevler & Başarımlar',
        desc: 'Günlük görevleri tamamla, başarım ödüllerini topla!',
    },
    {
        id: 'wheel',
        icon: 'Dna',
        title: 'Şans Çarkı',
        desc: 'Her gün 1 ücretsiz çevirme! Reklam izleyerek daha fazla çevir!',
    },
    {
        id: 'calendar',
        icon: 'CalendarDays',
        title: 'Günlük Takvim',
        desc: 'Her gün giriş yap, artan ödüller kazan! 30 günde büyük bonus!',
    },
    {
        id: 'worlds',
        icon: 'Sparkles',
        title: 'Eşsiz Dünyalar!',
        desc: 'Her 5 bölümde bir farklı bir evren! Oynadıkça atmosfer hep değişecek.',
    },
    {
        id: 'trophyroad',
        icon: 'Trophy',
        title: 'Kupa Yolu',
        desc: 'Her kazanımda kupa kazan! Milestone ödüllerini topla!',
    },
];


export function MainMenu() {
    const {
        setScreen,
        startLevel,
        playerData,
        t,
        dailyQuests,
        startFastPlay,
        startHardcore,
        refreshPlayerData,
        startDailyPuzzle,
        startTimedChallenge,
        dailyPuzzleCompleted
    } = useGame();

    const progress = (playerData.completedLevels.length / 5000) * 100;
    const hasUnclaimedQuests = dailyQuests.some(q => q.completed && !q.claimed);

    const achievements = checkAchievements(
        playerData.highestLevel,
        playerData.completedLevels,
        playerData.claimedAchievements || []
    );
    const hasUnclaimedAchievements = achievements.some(a => a.unlocked && !a.claimed);

    const freeSpinAvailable = !playerData.freeSpinUsedToday;
    const dailyStreak = playerData.dailyStreak || 0;
    const _bestStreak = playerData.bestFastPlayStreak || 0;
    const currentStreak = playerData.fastPlayStreak || 0;

    // Calendar notification
    const calendarCanClaim = (playerData.lastCalendarDate !== new Date().toDateString()) && (playerData.loginCalendarDay || 0) < 30;

    // Trophy Road notification
    const trophies = playerData.trophies || 0;
    const claimedTrophies = playerData.claimedTrophyRewards || [];
    const hasUnclaimedTrophyRewards = TROPHY_MILESTONES.some(
        m => trophies >= m.trophies && !claimedTrophies.includes(m.id)
    );

    // Total notification count for nav items
    const _hasAnyNotif = hasUnclaimedQuests || hasUnclaimedAchievements || freeSpinAvailable || calendarCanClaim || hasUnclaimedTrophyRewards;

    // Onboarding state
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [onboardingStep, setOnboardingStep] = useState(0);
    const [showMoreMenu, setShowMoreMenu] = useState(false);

    useEffect(() => {
        if (!playerData.menuOnboardingDone) {
            // Small delay so the menu renders first
            const timer = setTimeout(() => setShowOnboarding(true), 500);
            return () => clearTimeout(timer);
        }
    }, [playerData.menuOnboardingDone]);

    const nextOnboardingStep = useCallback(() => {
        if (onboardingStep < ONBOARDING_STEPS.length - 1) {
            setOnboardingStep(s => s + 1);
        } else {
            // Done
            setShowOnboarding(false);
            StorageService.updateData({ menuOnboardingDone: true });
            refreshPlayerData();
        }
    }, [onboardingStep, refreshPlayerData]);

    const skipOnboarding = useCallback(() => {
        setShowOnboarding(false);
        StorageService.updateData({ menuOnboardingDone: true });
        refreshPlayerData();
    }, [refreshPlayerData]);

    const currentStep = ONBOARDING_STEPS[onboardingStep];

    const handleInviteFriend = useCallback(async () => {
        try {
            await Share.share({
                title: 'Color Sort Puzzle',
                text: '🧪 Color Sort Puzzle oynuyor musun? Renkleri sırala, bölümleri geç! Beni geçebilir misin? 🔥\n\nHemen indir:',
                url: 'https://play.google.com/store/apps/details?id=com.tolak.colorsort.puzzle',
                dialogTitle: 'Arkadaşını Davet Et'
            });
        } catch (e) {
            console.log('Share cancelled or failed:', e);
        }
    }, []);

    return (
        <div className="main-menu">
            {/* Top Bar */}
            <div className="top-bar">
                <button className="top-bar-btn" onClick={() => setScreen('settings')}>
                    <Icon name="Settings" size={20} color="#a0a0c0" />
                </button>
                <div className="top-bar-center">
                    <span className="app-title">Color Sort</span>
                </div>
                <div className="coin-badge">
                    <Icon name="Coins" size={16} color="#FFD700" glow />
                    <span className="coin-amount">{playerData.coins}</span>
                </div>
            </div>

            {/* Streak Warning */}
            {dailyStreak >= 2 && (
                <div className="streak-banner">
                    <Icon name="Flame" size={16} color="#FF5722" /> <strong>{dailyStreak} günlük seri!</strong> Kaybetme!
                </div>
            )}

            {/* Hero Section - Play Buttons */}
            <div className="hero-section">
                <div className="hero-icon">
                    <Icon name="FlaskConical" size={48} color="#6C63FF" glow />
                </div>

                {/* Two action buttons side by side */}
                <div className="action-row">
                    <button className="action-btn action-play" onClick={() => startLevel(playerData.currentLevel)}>
                        <Icon name="Play" size={20} color="#fff" />
                        <span className="action-label">{playerData.currentLevel > 1 ? 'Devam Et' : 'Oyna'}</span>
                        <span className="action-sub">Level {playerData.currentLevel}</span>
                    </button>
                    <button className="action-btn action-hardcore" onClick={() => startHardcore()}>
                        <Icon name="Skull" size={20} color="#ff3b30" glow />
                        <span className="action-label">Hardcore</span>
                        <span className="action-sub">Aşırı Zor</span>
                    </button>
                </div>
            </div>

            {/* Fast Play + Daily Target — Merged Card */}
            <button className="fast-daily-card" onClick={() => startFastPlay()}>
                <div className="fdc-left">
                    <span className="fdc-icon">
                        <Icon name="Zap" size={24} color="#FFD700" glow />
                    </span>
                    <div className="fdc-info">
                        <span className="fdc-title" style={{ display: 'flex', alignItems: 'center', gap: '4px'}}>
                            Hızlı Oyna{currentStreak > 0 ? <><Icon name="Flame" size={14} color="#FF5722"/>{currentStreak}</> : ''}
                        </span>
                        <span className="fdc-sub">
                            {(playerData.fastPlaysToday || 0) >= 3
                                ? <><Icon name="CheckCircle2" size={12} color="#4cd964"/> Hedef tamamlandı!</>
                                : `${Math.min(playerData.fastPlaysToday || 0, 3)}/3 → +500 Altın`}
                        </span>
                    </div>
                </div>
                <div className="fdc-right">
                    <div className="fdc-progress">
                        <div className="fdc-progress-fill" style={{ width: `${Math.min(100, ((playerData.fastPlaysToday || 0) / 3) * 100)}%` }} />
                    </div>
                    <span className="fdc-play">OYNA <Icon name="ChevronRight" size={14} /></span>
                </div>
            </button>

            {/* Daily Puzzle + Timed Challenge Row */}
            <div className="action-row" style={{ gap: '10px', marginTop: '10px' }}>
                <button
                    className={`action-btn ${dailyPuzzleCompleted ? 'action-completed' : 'action-daily'}`}
                    onClick={() => !dailyPuzzleCompleted && startDailyPuzzle()}
                    disabled={dailyPuzzleCompleted}
                    style={{ flex: 1 }}
                >
                    <Icon name={dailyPuzzleCompleted ? "CheckCircle2" : "CalendarCheck"} size={20} color={dailyPuzzleCompleted ? "#4cd964" : "#fff"} />
                    <span className="action-label">Günün Bölümü</span>
                    <span className="action-sub">{dailyPuzzleCompleted ? 'Tamamlandı!' : <><Icon name="Coins" size={13} color="#FFD700" /> 150 Coin</>}</span>
                </button>
                <button
                    className="action-btn action-timed"
                    onClick={() => startTimedChallenge()}
                    style={{ flex: 1 }}
                >
                    <Icon name="Timer" size={20} color="#fff" />
                    <span className="action-label">Zamana Karşı</span>
                    <span className="action-sub">60 Saniye!</span>
                </button>
            </div>

            {/* Progress Bar */}
            <div className="level-progress-row">
                <span className="level-progress-label">{t.progressLabel}</span>
                <div className="level-progress-track">
                    <div className="level-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <span className="level-progress-num">{playerData.completedLevels.length}/5000</span>
            </div>

            {/* ---- PREMIUM BOTTOM NAV ---- */}
            <nav className="bottom-nav">
                <button className="bnav-item" onClick={() => setScreen('levels')}>
                    <Icon name="Layers" size={20} className="bnav-icon" />
                    <span className="bnav-label">{t.levels}</span>
                </button>

                <button className="bnav-item" onClick={() => setScreen('shop')}>
                    <Icon name="ShoppingCart" size={20} className="bnav-icon" />
                    <span className="bnav-label">{t.shop}</span>
                </button>

                <button className={`bnav-item bnav-center ${freeSpinAvailable ? 'bnav-glow' : ''}`} onClick={() => setScreen('wheel')}>
                    <span className="bnav-center-ring">
                        <Icon name="Dna" size={24} color="#FFD700" className="bnav-icon" />
                    </span>
                    <span className="bnav-label">Çark</span>
                    {freeSpinAvailable && <span className="bnav-dot" />}
                </button>

                <button className={`bnav-item ${hasUnclaimedQuests ? 'bnav-notif' : ''}`} onClick={() => setScreen('quests')}>
                    <Icon name="ScrollText" size={20} className="bnav-icon" />
                    <span className="bnav-label">{t.quests}</span>
                    {hasUnclaimedQuests && <span className="bnav-dot" />}
                </button>

                <button className={`bnav-item ${(calendarCanClaim || hasUnclaimedTrophyRewards || hasUnclaimedAchievements) ? 'bnav-notif' : ''}`} onClick={() => setShowMoreMenu(prev => !prev)}>
                    <Icon name="Menu" size={20} className="bnav-icon" />
                    <span className="bnav-label">Menü</span>
                    {(calendarCanClaim || hasUnclaimedTrophyRewards || hasUnclaimedAchievements) && <span className="bnav-dot" />}
                </button>
            </nav>

            {/* More Menu Popup */}
            {showMoreMenu && (
                <div className="more-menu-overlay" onClick={() => setShowMoreMenu(false)}>
                    <div className="more-menu" onClick={e => e.stopPropagation()}>
                        <button className="more-item" onClick={() => { setScreen('calendar'); setShowMoreMenu(false); }}>
                            <Icon name="CalendarDays" size={18} color="#A78BFA" /><span>Takvim</span>
                            {calendarCanClaim && <span className="bnav-dot" />}
                        </button>
                        <button className="more-item" onClick={() => { setScreen('trophyroad'); setShowMoreMenu(false); }}>
                            <Icon name="Trophy" size={18} color="#FBBF24" /><span>Kupalar</span>
                            {hasUnclaimedTrophyRewards && <span className="bnav-dot" />}
                        </button>
                        <button className="more-item" onClick={() => { setScreen('achievements'); setShowMoreMenu(false); }}>
                            <Icon name="Award" size={18} color="#34D399" /><span>Başarım</span>
                            {hasUnclaimedAchievements && <span className="bnav-dot" />}
                        </button>
                        <div className="more-divider" />
                        <button className="more-item" onClick={() => { setScreen('settings'); setShowMoreMenu(false); }}>
                            <Icon name="Bug" size={18} color="#F87171" /><span>Hata & Öneri</span>
                        </button>
                        <button className="more-item more-item-invite" onClick={() => { handleInviteFriend(); setShowMoreMenu(false); }}>
                            <Icon name="Gift" size={18} color="#F472B6" /><span>Arkadaşını Davet Et</span>
                        </button>
                    </div>
                </div>
            )}

            {/* ---- ONBOARDING OVERLAY ---- */}
            {showOnboarding && currentStep && (
                <div className="onboarding-overlay">
                    {/* Skip button at top */}
                    <button className="onboarding-skip" onClick={skipOnboarding}>
                        Eğiticiyi Atla →
                    </button>

                    {/* Step card */}
                    <div className="onboarding-card">
                        <div className="onboarding-icon">
                            <Icon name={currentStep.icon} size={48} color="#6C63FF" glow />
                        </div>
                        <h3 className="onboarding-title">{currentStep.title}</h3>
                        <p className="onboarding-desc">{currentStep.desc}</p>

                        {/* Step dots */}
                        <div className="onboarding-dots">
                            {ONBOARDING_STEPS.map((_, i) => (
                                <span key={i} className={`ob-dot ${i === onboardingStep ? 'active' : ''} ${i < onboardingStep ? 'done' : ''}`} />
                            ))}
                        </div>

                        <button className="onboarding-next" onClick={nextOnboardingStep}>
                            {onboardingStep < ONBOARDING_STEPS.length - 1 ? 'Sonraki →' : 'Başla! 🚀'}
                        </button>
                    </div>

                    {/* Step counter */}
                    <div className="onboarding-counter">
                        {onboardingStep + 1} / {ONBOARDING_STEPS.length}
                    </div>
                </div>
            )}
        </div>
    );
}
