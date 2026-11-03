// Trophy Road Screen — Kupa Yolu
import React, { useState, useCallback } from 'react';
import { useGame } from '../store';
import { TROPHY_MILESTONES } from '../game/types';
import { StorageService, SoundManager } from '../services';
import { Icon } from '../components/Icon';
import './TrophyRoadScreen.css';

export function TrophyRoadScreen() {
    const { setScreen, playerData, refreshPlayerData } = useGame();
    const trophies = playerData.trophies || 0;
    const claimed = playerData.claimedTrophyRewards || [];

    const [claimResult, setClaimResult] = useState<typeof TROPHY_MILESTONES[0] | null>(null);

    const handleClaim = useCallback((milestone: typeof TROPHY_MILESTONES[0]) => {
        if (trophies < milestone.trophies || claimed.includes(milestone.id)) return;

        // Give rewards
        if (milestone.coinReward) StorageService.addCoins(milestone.coinReward);
        if (milestone.undoReward) StorageService.addUndo(milestone.undoReward);
        if (milestone.hintReward) StorageService.addHint(milestone.hintReward);
        if (milestone.skipReward) StorageService.addSkip(milestone.skipReward);
        if (milestone.tubeReward) StorageService.addExtraTube(milestone.tubeReward);

        // Mark as claimed
        const updatedClaimed = [...claimed, milestone.id];
        StorageService.updateData({ claimedTrophyRewards: updatedClaimed });

        SoundManager.play('coin');
        setClaimResult(milestone);
        refreshPlayerData();
    }, [trophies, claimed, refreshPlayerData]);

    // Find current position on the road
    const nextMilestone = TROPHY_MILESTONES.find(m => trophies < m.trophies);
    const progressPercent = nextMilestone
        ? Math.min(100, (trophies / nextMilestone.trophies) * 100)
        : 100;

    // Count unclaimed rewards
    const unclaimedCount = TROPHY_MILESTONES.filter(
        m => trophies >= m.trophies && !claimed.includes(m.id)
    ).length;

    return (
        <div className="trophy-road-screen">
            <header className="trophy-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <span className="icon"><Icon name="ArrowLeft" size={20} /></span>
                </button>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon name="Trophy" size={24} color="#FBBF24" /> Kupa Yolu</h1>
                <div className="trophy-count" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Trophy" size={16} color="#FBBF24" /> {trophies}</div>
            </header>

            <div className="trophy-subtitle">
                Her kazanımda +10 kupa! Hedefe ulaş, ödülünü al.
            </div>

            {/* Mini progress to next */}
            {nextMilestone && (
                <div className="trophy-next-info">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>Sonraki: {nextMilestone.trophies} <Icon name="Trophy" size={12} color="#FBBF24" /></span>
                    <div className="trophy-mini-bar">
                        <div className="trophy-mini-fill" style={{ width: `${progressPercent}%` }} />
                    </div>
                    <span className="trophy-mini-num">{trophies}/{nextMilestone.trophies}</span>
                </div>
            )}

            {unclaimedCount > 0 && (
                <div className="trophy-unclaimed-badge" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Icon name="Gift" size={16} /> {unclaimedCount} ödül bekliyor!
                </div>
            )}

            {/* Milestone List */}
            <div className="trophy-milestones">
                {TROPHY_MILESTONES.map((m) => {
                    const isReached = trophies >= m.trophies;
                    const isClaimed = claimed.includes(m.id);
                    const canClaim = isReached && !isClaimed;

                    return (
                        <div
                            key={m.id}
                            className={`milestone-card ${isReached ? 'reached' : 'locked'} ${isClaimed ? 'claimed' : ''} ${canClaim ? 'claimable' : ''}`}
                            onClick={canClaim ? () => handleClaim(m) : undefined}
                        >
                            <div className="milestone-icon"><Icon name={m.icon as any} size={28} /></div>
                            <div className="milestone-info">
                                <div className="milestone-name">{m.name}</div>
                                <div className="milestone-req" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>{m.trophies} <Icon name="Trophy" size={12} color="#FBBF24" /></div>
                            </div>
                            <div className="milestone-reward-display" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {m.coinReward && <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>{m.coinReward} <Icon name="Coins" size={12} color="#FFD700" /></span>}
                                {m.undoReward && <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>+{m.undoReward} <Icon name="Undo2" size={12} color="#A78BFA" /></span>}
                                {m.hintReward && <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>+{m.hintReward} <Icon name="Lightbulb" size={12} color="#34D399" /></span>}
                                {m.skipReward && <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>+{m.skipReward} <Icon name="FastForward" size={12} color="#F87171" /></span>}
                                {m.tubeReward && <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>+{m.tubeReward} <Icon name="FlaskConical" size={12} color="#60A5FA" /></span>}
                            </div>
                            <div className="milestone-status">
                                {isClaimed ? <Icon name="CheckCircle2" size={24} color="#34D399" /> : canClaim ? <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Gift" size={16} /> AL</div> : <Icon name="Lock" size={24} color="#94A3B8" />}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Claim result overlay */}
            {claimResult && (
                <div className="claim-overlay" onClick={() => setClaimResult(null)}>
                    <div className="claim-card" onClick={e => e.stopPropagation()}>
                        <div className="claim-emoji"><Icon name={claimResult.icon as any} size={48} /></div>
                        <div className="claim-title">{claimResult.name}</div>
                        <div className="claim-amount">
                            {claimResult.coinReward && <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>+{claimResult.coinReward} <Icon name="Coins" size={16} color="#FFD700" /></div>}
                            {claimResult.undoReward && <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>+{claimResult.undoReward} <Icon name="Undo2" size={16} color="#A78BFA" /> Geri Al</div>}
                            {claimResult.hintReward && <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>+{claimResult.hintReward} <Icon name="Lightbulb" size={16} color="#34D399" /> İpucu</div>}
                            {claimResult.skipReward && <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>+{claimResult.skipReward} <Icon name="FastForward" size={16} color="#F87171" /> Geç</div>}
                            {claimResult.tubeReward && <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>+{claimResult.tubeReward} <Icon name="FlaskConical" size={16} color="#60A5FA" /> Tüp</div>}
                        </div>
                        <button className="claim-ok-btn" onClick={() => setClaimResult(null)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            Harika! <Icon name="PartyPopper" size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
