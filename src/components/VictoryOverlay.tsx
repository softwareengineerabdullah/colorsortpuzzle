// Victory Overlay - Premium design with bonus breakdown
import React, { useState, useEffect } from 'react';
import { useGame } from '../store';
import { getLevelReward } from '../game';
import { AdMobService } from '../services'; // Import AdMobService
import { Icon } from './Icon';
import './VictoryOverlay.css';

export function VictoryOverlay() {
    const {
        currentLevel,
        claimVictoryReward,
        startLevel,
        setScreen,
        t,
        playerData,
        usedUndoThisLevel,
        usedHintThisLevel,
        isFastPlayMode,
        startFastPlay
    } = useGame();

    const [isAdLoading, setIsAdLoading] = useState(false);

    const [claimed, setClaimed] = useState(false);
    const [showBonuses, setShowBonuses] = useState(false);
    const [confetti, setConfetti] = useState<Array<{ id: number; left: number; delay: number; color: string }>>([]);

    // 1. Regular calculations
    const regularCost = getLevelReward(currentLevel);
    const undoBonus = !usedUndoThisLevel ? 10 : 0;
    const hintBonus = !usedHintThisLevel ? 10 : 0;

    // 2. Fast Play calculations
    const fastPlayBase = 30;
    const currentStreak = playerData.fastPlayStreak || 0;
    // Note: The streak is already incremented in claimVictoryReward conditionally, but we need to display it BEFORE claim happens.
    // If we assume claim handles the +1, we show the anticipated multiplier:
    const anticipatedStreak = claimed ? currentStreak : currentStreak + 1;
    const streakMultiplier = Math.min(2.0, 1 + (anticipatedStreak - 1) * 0.1);
    const fastPlayBonus = Math.floor(fastPlayBase * streakMultiplier) - fastPlayBase;

    // Daily Target Check
    const playsToday = playerData.fastPlaysToday || 0;
    const hitDailyTarget = isFastPlayMode && !claimed && playsToday === 2; // Right before claim it's 2
    const dailyTargetBonus = (claimed && playsToday === 3) || hitDailyTarget ? 500 : 0;

    const originalReward = isFastPlayMode ? fastPlayBase : regularCost;
    const totalReward = isFastPlayMode
        ? Math.floor(fastPlayBase * streakMultiplier) + dailyTargetBonus // Claim handles exactly this logic
        : regularCost + undoBonus + hintBonus;

    const isLastLevel = currentLevel >= 5000;

    useEffect(() => {
        // Generate confetti
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
        const newConfetti = Array.from({ length: 40 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 2,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));
        setConfetti(newConfetti);

        // Show bonuses with delay for animation
        const timer = setTimeout(() => setShowBonuses(true), 400);
        return () => clearTimeout(timer);
    }, []);

    const handleClaim = () => {
        if (!claimed) {
            claimVictoryReward();
            setClaimed(true);
        }
    };

    const handleNext = () => {
        if (isFastPlayMode) {
            // Instantly start another fast play level
            startFastPlay();
        } else if (!isLastLevel) {
            startLevel(currentLevel + 1);
        }
    };

    const handleDoubleReward = async () => {
        setIsAdLoading(true);
        const result = await AdMobService.showRewardVideo();
        if (result) {
            claimVictoryReward(2);
            setClaimed(true);
        }
        setIsAdLoading(false);
    };

    return (
        <div className="victory-overlay">
            {/* Confetti */}
            <div className="confetti-container">
                {confetti.map(c => (
                    <div
                        key={c.id}
                        className="confetti-piece"
                        style={{
                            left: `${c.left}%`,
                            animationDelay: `${c.delay}s`,
                            backgroundColor: c.color
                        }}
                    />
                ))}
            </div>

            <div className="victory-card">
                {/* Celebration emoji */}
                <div className="victory-emoji" style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                    <Icon name="PartyPopper" size={48} color="#FFD700" glow />
                </div>

                {/* Title */}
                <h2 className="victory-title">{isFastPlayMode ? 'Mükemmel Hız!' : t.levelComplete}</h2>
                <p className="victory-level" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                    {isFastPlayMode ? <><Icon name="Flame" size={16} color="#FF5722" /> Seri: {anticipatedStreak}</> : `${t.level} ${currentLevel}`}
                </p>

                {/* Reward Breakdown */}
                <div className="reward-breakdown">
                    <div className="reward-row base-row">
                        <span className="reward-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Coins" size={16} color="#FFD700" /> {isFastPlayMode ? 'Hızlı Oyna' : t.level} {t.claimReward}</span>
                        <span className="reward-value">+{originalReward}</span>
                    </div>

                    {!isFastPlayMode && showBonuses && undoBonus > 0 && (
                        <div className="reward-row bonus-row animate-in">
                            <span className="reward-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Sparkles" size={16} color="#A78BFA" /> {t.perfectNoUndo}</span>
                            <span className="reward-value bonus-value">+{undoBonus}</span>
                        </div>
                    )}

                    {!isFastPlayMode && showBonuses && hintBonus > 0 && (
                        <div className="reward-row bonus-row animate-in" style={{ animationDelay: '0.15s' }}>
                            <span className="reward-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Brain" size={16} color="#34D399" /> {t.perfectNoHint}</span>
                            <span className="reward-value bonus-value">+{hintBonus}</span>
                        </div>
                    )}

                    {isFastPlayMode && showBonuses && fastPlayBonus > 0 && (
                        <div className="reward-row bonus-row animate-in">
                            <span className="reward-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Flame" size={16} color="#FF5722" /> Seri Çarpanı ({streakMultiplier.toFixed(1)}x)</span>
                            <span className="reward-value bonus-value">+{fastPlayBonus}</span>
                        </div>
                    )}

                    {isFastPlayMode && showBonuses && dailyTargetBonus > 0 && (
                        <div className="reward-row bonus-row animate-in" style={{ animationDelay: '0.3s' }}>
                            <span className="reward-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Target" size={16} color="#FFD700" /> GÜNLÜK HEDEF (3/3)</span>
                            <span className="reward-value bonus-value" style={{ color: '#FFD700', fontWeight: 'bold' }}>+{dailyTargetBonus}</span>
                        </div>
                    )}

                    <div className="reward-row total-row">
                        <span className="reward-label">{t.total}</span>
                        <span className="reward-value total-value">+{totalReward}</span>
                    </div>
                </div>

                {/* Claim or Next Buttons */}
                {!claimed ? (
                    <div className="claim-buttons-container">
                        <button
                            className="claim-reward-btn double-reward-btn"
                            onClick={handleDoubleReward}
                            disabled={isAdLoading}
                            style={{
                                background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                                marginBottom: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                fontSize: '1.1rem',
                                fontWeight: 'bold',
                                color: '#1a1a2e',
                                textShadow: 'none',
                                boxShadow: '0 4px 15px rgba(255, 215, 0, 0.4)'
                            }}
                        >
                            <span style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center' }}><Icon name="Video" size={24} color="#1a1a2e" /></span>
                            {isAdLoading ? '...' : `${t.claim} x2 (+${totalReward * 2})`}
                        </button>

                        <button
                            className="claim-reward-btn simple-claim-btn"
                            onClick={handleClaim}
                            style={{
                                background: 'rgba(255, 255, 255, 0.1)',
                                fontSize: '0.9rem',
                                padding: '10px 20px',
                                opacity: 0.8
                            }}
                        >
                            {t.claimRewardBtn} (+{totalReward})
                        </button>
                    </div>
                ) : (
                    <div className="victory-actions">
                        {isFastPlayMode ? (
                            <button className="next-level-btn" onClick={handleNext}>
                                Devam Et (Yeni Hızlı Oyna)
                            </button>
                        ) : !isLastLevel ? (
                            <button className="next-level-btn" onClick={handleNext}>
                                {t.nextLevelBtn}
                            </button>
                        ) : (
                            <div className="last-level-message" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Icon name="Trophy" size={24} color="#FBBF24" /> {t.congratulations}
                                </div>
                                <p>{t.newChaptersSoon}</p>
                            </div>
                        )}

                        <button className="back-menu-btn" onClick={() => setScreen('menu')}>
                            {t.mainMenu}
                        </button>
                    </div>
                )}

                {/* Total coins */}
                <div className="total-coins-display" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    {t.totalLabel} <Icon name="Coins" size={16} color="#FFD700" glow /> {playerData.coins}
                </div>
            </div>
        </div>
    );
}
