// 30-Day Login Calendar Screen
import React, { useState, useCallback } from 'react';
import { useGame } from '../store';
import { StorageService, SoundManager } from '../services';
import { Icon, IconName } from '../components/Icon';
import './LoginCalendarScreen.css';

// 30 days of rewards
const CALENDAR_REWARDS = [
    { day: 1, coins: 10 },
    { day: 2, coins: 15 },
    { day: 3, coins: 20 },
    { day: 4, coins: 25 },
    { day: 5, coins: 30 },
    { day: 6, coins: 40 },
    { day: 7, coins: 75, bonusType: 'tube' as const, bonusAmount: 1, bonusIcon: 'FlaskConical' as IconName },
    { day: 8, coins: 20 },
    { day: 9, coins: 25 },
    { day: 10, coins: 30 },
    { day: 11, coins: 35 },
    { day: 12, coins: 40 },
    { day: 13, coins: 50 },
    { day: 14, coins: 100, bonusType: 'undo' as const, bonusAmount: 5, bonusIcon: 'Undo2' as IconName },
    { day: 15, coins: 30 },
    { day: 16, coins: 35 },
    { day: 17, coins: 40 },
    { day: 18, coins: 50 },
    { day: 19, coins: 60 },
    { day: 20, coins: 75 },
    { day: 21, coins: 125, bonusType: 'hint' as const, bonusAmount: 5, bonusIcon: 'Lightbulb' as IconName },
    { day: 22, coins: 50 },
    { day: 23, coins: 60 },
    { day: 24, coins: 75 },
    { day: 25, coins: 80 },
    { day: 26, coins: 100 },
    { day: 27, coins: 120 },
    { day: 28, coins: 140 },
    { day: 29, coins: 175 },
    { day: 30, coins: 200, bonusType: 'skip' as const, bonusAmount: 3, bonusIcon: 'FastForward' as IconName },
];

export function LoginCalendarScreen() {
    const { setScreen, playerData, refreshPlayerData } = useGame();

    const currentDay = playerData.loginCalendarDay || 0; // days completed
    const todayStr = new Date().toDateString();
    const hasClaimedToday = playerData.lastCalendarDate === todayStr;
    const nextDay = currentDay + 1; // next day to claim (1-indexed)

    const [claimAnimation, setClaimAnimation] = useState(false);
    const [claimedReward, setClaimedReward] = useState<typeof CALENDAR_REWARDS[0] | null>(null);

    const handleClaim = useCallback(() => {
        if (hasClaimedToday || nextDay > 30) return;

        const dayReward = CALENDAR_REWARDS[nextDay - 1];
        if (!dayReward) return;

        // Give rewards
        StorageService.addCoins(dayReward.coins);

        if (dayReward.bonusType === 'tube') {
            StorageService.addExtraTube(dayReward.bonusAmount!);
        } else if (dayReward.bonusType === 'undo') {
            StorageService.addUndo(dayReward.bonusAmount!);
        } else if (dayReward.bonusType === 'hint') {
            StorageService.addHint(dayReward.bonusAmount!);
        } else if (dayReward.bonusType === 'skip') {
            StorageService.addSkip(dayReward.bonusAmount!);
        }

        // Update calendar state
        StorageService.updateData({
            loginCalendarDay: nextDay,
            lastCalendarDate: todayStr,
        });

        SoundManager.play('coin');
        setClaimAnimation(true);
        setClaimedReward(dayReward);
        refreshPlayerData();

        setTimeout(() => setClaimAnimation(false), 1500);
    }, [hasClaimedToday, nextDay, todayStr, refreshPlayerData]);

    return (
        <div className="login-calendar-screen">
            <header className="calendar-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <span className="icon"><Icon name="ArrowLeft" size={20} /></span>
                </button>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon name="Calendar" size={24} color="#60a5fa" /> Günlük Giriş Takvimi</h1>
                <div className="coins-display" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Coins" size={16} color="#FFD700" glow /> {playerData.coins}</div>
            </header>

            <div className="calendar-subtitle">
                Her gün gir, ödülünü al! <span className="calendar-day-count">Gün {Math.min(currentDay, 30)}/30</span>
            </div>

            {/* Progress bar */}
            <div className="calendar-progress">
                <div className="calendar-progress-fill" style={{ width: `${(currentDay / 30) * 100}%` }} />
            </div>

            {/* 30-day Grid (5 columns × 6 rows) */}
            <div className="calendar-grid">
                {CALENDAR_REWARDS.map((item) => {
                    const isCompleted = item.day <= currentDay;
                    const isToday = item.day === nextDay && !hasClaimedToday;
                    const isLocked = item.day > nextDay || (item.day === nextDay && hasClaimedToday);
                    const isSpecial = item.day === 7 || item.day === 14 || item.day === 21 || item.day === 30;

                    return (
                        <div
                            key={item.day}
                            className={`calendar-day ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''} ${isLocked ? 'locked' : ''} ${isSpecial ? 'special' : ''}`}
                            onClick={isToday ? handleClaim : undefined}
                        >
                            <div className="day-number">{item.day}</div>
                            <div className="day-reward" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                                {isCompleted ? <Icon name="CheckCircle2" size={24} color="#34D399" /> : isSpecial ? <Icon name="Gift" size={24} color="#FBBF24" /> : item.coins}
                                {isSpecial && !isCompleted && <div style={{ fontSize: '10px', display: 'flex', alignItems: 'center', gap: '2px', marginTop: '2px' }}><Icon name="Coins" size={10} color="#FFD700" /> + <Icon name={item.bonusIcon!} size={10} /></div>}
                                {!isSpecial && !isCompleted && <Icon name="Coins" size={12} color="#FFD700" />}
                            </div>
                            {isToday && <div className="day-claim-hint">TAP!</div>}
                        </div>
                    );
                })}
            </div>

            {/* Claim result */}
            {claimAnimation && claimedReward && (
                <div className="claim-overlay" onClick={() => { setClaimAnimation(false); setClaimedReward(null); }}>
                    <div className="claim-card" onClick={e => e.stopPropagation()}>
                        <div className="claim-emoji" style={{ display: 'flex', justifyContent: 'center' }}><Icon name="PartyPopper" size={48} color="#FFD700" glow /></div>
                        <div className="claim-title">Gün {claimedReward.day} Ödülü!</div>
                        <div className="claim-amount" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>+{claimedReward.coins} <Icon name="Coins" size={20} color="#FFD700" glow /></div>
                        {claimedReward.bonusType && (
                            <div className="claim-bonus" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                +{claimedReward.bonusAmount} {claimedReward.bonusType === 'tube' ? <><Icon name="FlaskConical" size={16} color="#60A5FA" /> Tüp</> : claimedReward.bonusType === 'undo' ? <><Icon name="Undo2" size={16} color="#A78BFA" /> Geri Al</> : claimedReward.bonusType === 'hint' ? <><Icon name="Lightbulb" size={16} color="#34D399" /> İpucu</> : <><Icon name="FastForward" size={16} color="#F87171" /> Geç</>}
                            </div>
                        )}
                        <button className="claim-ok-btn" onClick={() => { setClaimAnimation(false); setClaimedReward(null); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            Harika! <Icon name="Sparkles" size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Info text */}
            {nextDay > 30 && (
                <div className="calendar-complete-msg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Icon name="Trophy" size={20} color="#FBBF24" /> Tebrikler! 30 günlük takvimi tamamladın!
                </div>
            )}
            {hasClaimedToday && nextDay <= 30 && (
                <div className="calendar-wait-msg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Icon name="AlarmClock" size={20} color="#94A3B8" /> Bugünkü ödülünü aldın! Yarın tekrar gel.
                </div>
            )}
        </div>
    );
}
