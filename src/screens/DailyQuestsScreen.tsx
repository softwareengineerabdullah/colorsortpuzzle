// Daily Quests Screen - Premium Design
import React, { useEffect } from 'react';
import { useGame } from '../store';
import { getTimeUntilRefresh, RewardType, BACKGROUNDS } from '../game';
import { StorageService } from '../services'; // Import StorageService directly for force refresh
import { Icon } from '../components/Icon';
import './DailyQuestsScreen.css';

export function DailyQuestsScreen() {
    const {
        setScreen,
        t,
        dailyQuests,
        claimQuestReward,
        claimDailyQuestBonus,
        playerData,
        language,
        refreshPlayerData
    } = useGame();
    const { hours, minutes } = getTimeUntilRefresh();

    // Toast state
    const [toast, setToast] = React.useState<string | null>(null);

    // Auto-hide toast
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    // Get selected background gradient
    const activeBackground = BACKGROUNDS.find(bg => bg.id === playerData.selectedBackground) || BACKGROUNDS[0];

    const completedCount = dailyQuests.filter(q => q.completed).length;
    const totalQuests = dailyQuests.length;
    const progressPercent = totalQuests > 0 ? (completedCount / totalQuests) * 100 : 0;
    const isBonusReady = dailyQuests.length > 0 && dailyQuests.every(q => q.completed) && !playerData.dailyBonusClaimed;

    // Get reward icon
    const getRewardIcon = (type: RewardType): React.ReactNode => {
        switch (type) {
            case 'coins': return <Icon name="Coins" size={16} color="#FFD700" />;
            case 'undo': return <Icon name="Undo2" size={16} color="#A78BFA" />;
            case 'hint': return <Icon name="Lightbulb" size={16} color="#34D399" />;
            default: return <Icon name="Gift" size={16} color="#F87171" />;
        }
    };

    // Get quest title based on language
    const getQuestTitle = (quest: any): string => {
        return language === 'tr' ? quest.titleTr : quest.titleEn;
    };

    const handleClaim = (questId: string) => {
        claimQuestReward(questId);
    };

    const handleClaimBonus = () => {
        const result = claimDailyQuestBonus();
        if (result) {
            setToast(`🎉 ${result.reward}`); // Assuming toast can handle simple strings or we keep string for simplicity 
        } else {
            // Retry logic
            if (!playerData.dailyBonusClaimed && dailyQuests.every(q => q.completed)) {
                const retry = StorageService.claimDailyQuestBonus();
                if (retry) {
                    setToast(`🎉 ${retry.reward}`);
                    refreshPlayerData();
                }
            }
        }
    };

    return (
        <div className="quests-screen" style={{ background: activeBackground.gradient }}>
            {/* Header */}
            <header className="quests-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <span className="icon"><Icon name="ArrowLeft" size={20} /></span>
                </button>
                <h1>{t.quests}</h1>
                <div className="header-currency" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Icon name="Coins" size={16} color="#FFD700" glow /> {playerData.coins}
                </div>
            </header>

            <div className="quests-container">
                {/* Big Reward Progress Section */}
                <div className="daily-progress-card">
                    <div className="progress-header">
                        <div className="progress-title">
                            <h3>{t.dailyBonus || "Sürpriz Ödül"}</h3>
                            <span className="timer" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Timer" size={14} /> {hours}:{minutes.toString().padStart(2, '0')}</span>
                        </div>
                        <div className="progress-status">
                            {completedCount}/{totalQuests}
                        </div>
                    </div>

                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>

                    <div className={`chest-container ${isBonusReady ? 'ready' : ''} ${playerData.dailyBonusClaimed ? 'opened' : ''}`}>
                        <div className="chest-icon">
                            {playerData.dailyBonusClaimed ? <Icon name="CheckCircle2" size={32} color="#34D399" /> : isBonusReady ? <Icon name="Gift" size={32} color="#FBBF24" /> : <Icon name="HelpCircle" size={32} color="#94A3B8" />}
                        </div>
                        <div className="chest-info">
                            {playerData.dailyBonusClaimed ? (
                                <span className="completed-text" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Icon name="CheckCircle2" size={16} /> {t.bonusClaimed || "Ödül Alındı"}</span>
                            ) : isBonusReady ? (
                                <button
                                    className="claim-bonus-btn"
                                    onClick={handleClaimBonus}
                                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                                >
                                    {t.claim || "AÇ"} <Icon name="Gift" size={16} />
                                </button>
                            ) : (
                                <span className="locked-text" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    {t.completeAll || "Hepsini Tamamla"}: <span className="reward-preview"><Icon name="HelpCircle" size={16} /></span>
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quests List */}
                <div className="quests-list">
                    {dailyQuests.map(quest => (
                        <div
                            key={quest.id}
                            className={`quest-card ${quest.completed ? 'completed' : ''} ${quest.claimed ? 'claimed' : ''}`}
                        >
                            <div className="quest-icon">
                                {quest.type.includes('buy') ? <Icon name="ShoppingCart" size={24} color="#60A5FA" /> :
                                    quest.type.includes('coin') ? <Icon name="Coins" size={24} color="#FBBF24" /> :
                                        quest.type.includes('undo') ? <Icon name="Undo2" size={24} color="#A78BFA" /> : <Icon name="Gamepad2" size={24} color="#34D399" />}
                            </div>

                            <div className="quest-content">
                                <div className="quest-info">
                                    <span className="quest-title">
                                        {getQuestTitle(quest)}
                                    </span>
                                    <span className="quest-reward-badge">
                                        {getRewardIcon(quest.rewardType)} {quest.rewardAmount}
                                    </span>
                                </div>

                                <div className="quest-progress-bar">
                                    <div
                                        className="bar-fill"
                                        style={{ width: `${Math.max(5, Math.min((quest.progress / quest.target) * 100, 100))}%` }}
                                    />
                                </div>
                                <div className="quest-status-text">
                                    {quest.progress} / {quest.target}
                                </div>
                            </div>

                            <div className="quest-action">
                                {quest.completed && !quest.claimed ? (
                                    <button
                                        className="claim-btn"
                                        onClick={() => handleClaim(quest.id)}
                                    >
                                        {t.claim}
                                    </button>
                                ) : quest.claimed ? (
                                    <span className="check-icon"><Icon name="Check" size={24} /></span>
                                ) : (
                                    <span className="locked-icon"><Icon name="Lock" size={24} /></span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Toast Notification */}
            {toast && (
                <div className="toast-notification">
                    {toast}
                </div>
            )}
        </div>
    );
}
