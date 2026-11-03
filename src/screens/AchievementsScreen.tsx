// Achievements Screen
import React from 'react';
import { useGame } from '../store';
import { checkAchievements, Achievement } from '../game';
import { Icon } from '../components/Icon';
import './AchievementsScreen.css';

export function AchievementsScreen() {
    const { setScreen, playerData, claimAchievement, language, t } = useGame();

    const achievements = checkAchievements(
        playerData.highestLevel,
        playerData.completedLevels,
        playerData.claimedAchievements || []
    );

    const _unclaimedCount = achievements.filter(a => a.unlocked && !a.claimed).length;

    const getTitle = (a: Achievement) => language === 'tr' ? a.titleTr : a.titleEn;
    const getDesc = (a: Achievement) => language === 'tr' ? a.descriptionTr : a.descriptionEn;

    return (
        <div className="achievements-screen">
            <header className="ach-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <span className="icon"><Icon name="ArrowLeft" size={20} /></span> {t.back}
                </button>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon name="Trophy" size={24} color="#FBBF24" /> {t.achievementsTitle}</h1>
                <div className="coins-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Coins" size={16} color="#FFD700" glow /> {playerData.coins}</div>
            </header>

            <div className="ach-summary">
                <span className="ach-count">
                    {achievements.filter(a => a.claimed).length} / {achievements.length}
                </span>
                <span className="ach-label">{t.earned}</span>
            </div>

            <div className="ach-list">
                {achievements.map(achievement => (
                    <div
                        key={achievement.id}
                        className={`ach-card ${achievement.unlocked ? 'unlocked' : 'locked'} ${achievement.claimed ? 'claimed' : ''}`}
                    >
                        <div className="ach-icon"><Icon name={achievement.icon as any} size={24} /></div>
                        <div className="ach-info">
                            <div className="ach-title">{getTitle(achievement)}</div>
                            <div className="ach-desc">{getDesc(achievement)}</div>
                        </div>
                        <div className="ach-reward-section">
                            <div className="ach-reward" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Coins" size={16} color="#FFD700" /> {achievement.reward}</div>
                            {achievement.unlocked && !achievement.claimed ? (
                                <button
                                    className="ach-claim-btn"
                                    onClick={() => claimAchievement(achievement.id)}
                                >
                                    {t.claim}
                                </button>
                            ) : achievement.claimed ? (
                                <span className="ach-done"><Icon name="Check" size={24} /></span>
                            ) : null}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
