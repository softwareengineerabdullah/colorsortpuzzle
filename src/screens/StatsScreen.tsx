// Premium Stats Screen with hero card and glassmorphism
import React from 'react';
import { useGame } from '../store';
import { Icon } from '../components/Icon';
import './StatsScreen.css';

export function StatsScreen() {
    const { setScreen, playerData, t } = useGame();

    const achievements = [
        {
            id: 'beginner',
            name: t.beginner,
            desc: `10 ${t.completeLevels}`,
            icon: 'Star',
            unlocked: playerData.totalLevelsCompleted >= 10
        },
        {
            id: 'expert',
            name: t.expert,
            desc: `50 ${t.completeLevels}`,
            icon: 'Star',
            unlocked: playerData.totalLevelsCompleted >= 50
        },
        {
            id: 'legend',
            name: t.legend,
            desc: `100 ${t.completeLevels}`,
            icon: 'Trophy',
            unlocked: playerData.totalLevelsCompleted >= 100
        },
        {
            id: 'loyal',
            name: t.loyalPlayer,
            desc: t.complete7DayStreak,
            icon: 'Gem',
            unlocked: playerData.dailyStreak >= 7
        },
    ];

    const progressPercent = Math.min((playerData.highestLevel / 5000) * 100, 100);

    return (
        <div className="stats-screen">
            <header className="stats-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <span className="icon"><Icon name="ArrowLeft" size={20} /></span> {t.back}
                </button>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon name="BarChart" size={28} /> {t.stats}</h1>
                <div className="spacer"></div>
            </header>

            <div className="stats-content">
                {/* Hero Card - Level Progress */}
                <div className="hero-stat">
                    <div className="hero-level-label">{t.highestLevel}</div>
                    <div className="hero-level-value">{playerData.highestLevel}</div>
                    <div className="hero-progress-bar">
                        <div
                            className="hero-progress-fill"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                    <div className="hero-progress-text">
                        {playerData.completedLevels.length} / 100 {t.completedLevels}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon"><Icon name="Gamepad2" size={28} color="#60a5fa" /></div>
                        <div className="stat-value">{playerData.totalLevelsCompleted}</div>
                        <div className="stat-label">{t.completedLevels}</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon"><Icon name="Coins" size={28} color="#FFD700" glow /></div>
                        <div className="stat-value">{playerData.coins}</div>
                        <div className="stat-label">{t.totalCoins}</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon"><Icon name="Pointer" size={28} color="#f472b6" /></div>
                        <div className="stat-value">{playerData.totalMoves}</div>
                        <div className="stat-label">{t.totalMoves}</div>
                    </div>

                    <div className="stat-card streak">
                        <div className="stat-icon"><Icon name="Flame" size={28} color="#ef4444" /></div>
                        <div className="stat-value">{playerData.dailyStreak}</div>
                        <div className="stat-label">{t.dailyStreak}</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon"><Icon name="Undo2" size={28} color="#a78bfa" /></div>
                        <div className="stat-value">{playerData.undoCount}</div>
                        <div className="stat-label">{t.undo}</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon"><Icon name="Lightbulb" size={28} color="#34d399" /></div>
                        <div className="stat-value">{playerData.hintCount}</div>
                        <div className="stat-label">{t.hint}</div>
                    </div>
                </div>

                {/* Achievements */}
                <div className="achievements-section">
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon name="Medal" size={24} color="#FBBF24" /> {t.achievements}</h2>
                    <div className="achievements-list">
                        {achievements.map(ach => (
                            <div
                                key={ach.id}
                                className={`achievement-item ${ach.unlocked ? 'unlocked' : 'locked'}`}
                            >
                                <div className="achievement-icon"><Icon name={ach.icon as any} size={24} /></div>
                                <div className="achievement-info">
                                    <div className="achievement-name">{ach.name}</div>
                                    <div className="achievement-desc">{ach.desc}</div>
                                </div>
                                {ach.unlocked ? (
                                    <div className="achievement-check"><Icon name="Check" size={24} color="#10B981" /></div>
                                ) : (
                                    <div className="locked-icon"><Icon name="Lock" size={24} color="#9ca3af" /></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
