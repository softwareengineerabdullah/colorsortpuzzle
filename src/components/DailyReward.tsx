// Daily Reward Popup with streak multiplier
import React from 'react';
import { useGame } from '../store';
import { DAILY_REWARDS } from '../game';
import { Icon } from './Icon';
import './DailyReward.css';

function getStreakMultiplier(day: number): number {
    if (day >= 6) return 2;
    if (day >= 4) return 1.5;
    return 1;
}

export function DailyReward() {
    const {
        showDailyReward,
        dailyRewardDay,
        claimDailyReward,
        t
    } = useGame();

    if (!showDailyReward) return null;

    const reward = DAILY_REWARDS.find(r => r.day === dailyRewardDay) || DAILY_REWARDS[0];
    const multiplier = getStreakMultiplier(dailyRewardDay);
    const finalCoins = Math.floor(reward.coins * multiplier);

    return (
        <div className="daily-reward-overlay">
            <div className="daily-reward-card">
                <h2 className="daily-title">{t.dailyReward}</h2>

                {/* Streak progress */}
                <div className="streak-display">
                    {DAILY_REWARDS.map((r) => (
                        <div
                            key={r.day}
                            className={`streak-day ${r.day === dailyRewardDay ? 'current' : ''} ${r.day < dailyRewardDay ? 'claimed' : ''}`}
                        >
                            <span className="day-num">{t.day} {r.day}</span>
                            <span className="day-coins" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><Icon name="Coins" size={14} color="#FFD700" /> {r.coins}</span>
                        </div>
                    ))}
                </div>

                {/* Streak multiplier badge */}
                {multiplier > 1 && (
                    <div className="streak-multiplier-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Icon name="Flame" size={16} color="#ef4444" /> {t.streakMultiplier} x{multiplier}
                    </div>
                )}

                {/* Current reward */}
                <div className="current-reward">
                    <div className="reward-icon" style={{ display: 'flex', justifyContent: 'center' }}><Icon name="Gift" size={48} color="#FBBF24" glow /></div>
                    <div className="reward-amount" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>+{finalCoins} <Icon name="Coins" size={24} color="#FFD700" glow /></div>
                    {multiplier > 1 && (
                        <div className="reward-original">
                            ({reward.coins} × {multiplier})
                        </div>
                    )}
                    {reward.bonus && <div className="reward-bonus">{t.weeklyBonus}</div>}
                </div>

                {/* Streak info */}
                <div className="streak-info" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                    <Icon name="Flame" size={20} color="#ef4444" /> {dailyRewardDay} {t.streakDay}
                    {dailyRewardDay < 7 && (
                        <span className="streak-next" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            {' · '}{getStreakMultiplier(dailyRewardDay + 1) > multiplier
                                ? <><Icon name="ArrowUp" size={16} color="#34D399" /> x{getStreakMultiplier(dailyRewardDay + 1)}</>
                                : `x${multiplier}`}
                        </span>
                    )}
                </div>

                <button
                    className="claim-reward-btn"
                    onClick={() => claimDailyReward(finalCoins)}
                >
                    {t.claimDaily}
                </button>

                <p className="daily-tip">{t.dailyTip}</p>
            </div>
        </div>
    );
}
