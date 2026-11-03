// Leaderboard Screen
import React, { useEffect, useState } from 'react';
import { useGame } from '../store';
import { LeaderboardService, LeaderboardEntry } from '../services';
import { Icon } from '../components/Icon';
import './LeaderboardScreen.css';

export function LeaderboardScreen() {
    const { setScreen, t } = useGame();
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [playerRank, setPlayerRank] = useState(0);

    useEffect(() => {
        // Refresh leaderboard on mount
        const data = LeaderboardService.getLeaderboard();
        setEntries(data);

        const rank = data.findIndex(e => e.isPlayer) + 1;
        setPlayerRank(rank);
    }, []);

    const getLeagueIcon = (league: string) => {
        switch (league) {
            case 'Master': return <Icon name="Crown" size={16} color="#FFD700" glow />;
            case 'Diamond': return <Icon name="Gem" size={16} color="#00c6ff" glow />;
            case 'Gold': return <Icon name="Medal" size={16} color="#bf953f" />;
            case 'Silver': return <Icon name="Medal" size={16} color="#e0e0e0" />;
            case 'Bronze': return <Icon name="Medal" size={16} color="#cd7f32" />;
            default: return <Icon name="Shield" size={16} color="#9ca3af" />;
        }
    };

    const getLeagueColor = (league: string) => {
        switch (league) {
            case 'Master': return 'linear-gradient(135deg, #FFD700, #FFA500)';
            case 'Diamond': return 'linear-gradient(135deg, #b9f2ff, #00c6ff)';
            case 'Gold': return 'linear-gradient(135deg, #bf953f, #fcf6ba, #b38728)';
            case 'Silver': return 'linear-gradient(135deg, #e0e0e0, #ffffff, #a0a0a0)';
            case 'Bronze': return 'linear-gradient(135deg, #cd7f32, #d2691e)';
            default: return '#666';
        }
    };

    return (
        <div className="leaderboard-screen fade-in">
            <div className="header">
                <button className="back-button" onClick={() => setScreen('menu')}><span className="icon"><Icon name="ArrowLeft" size={20} /></span></button>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon name="Trophy" size={24} color="#FBBF24" /> {t.leaderboard || "Sıralama"}</h1>
                <div className="scspacer"></div>
            </div>

            <div className="rank-summary">
                <div className="rank-card">
                    <div className="rank-title">Sıralaman</div>
                    <div className="rank-value">#{playerRank}</div>
                    <div className="rank-league" style={{ background: getLeagueColor(entries.find(e => e.isPlayer)?.league || 'Bronze') }}>
                        {entries.find(e => e.isPlayer)?.league} Ligi
                    </div>
                </div>
            </div>

            <div className="leaderboard-list">
                {entries.map((entry, index) => (
                    <div
                        key={entry.id}
                        className={`leaderboard-item ${entry.isPlayer ? 'active-player' : ''}`}
                        style={{ animationDelay: `${index * 0.05}s` }}
                    >
                        <div className="rank-number">
                            {index === 0 ? <Icon name="Medal" size={20} color="#FFD700" glow /> :
                                index === 1 ? <Icon name="Medal" size={20} color="#e0e0e0" /> :
                                    index === 2 ? <Icon name="Medal" size={20} color="#cd7f32" /> :
                                        index + 1}
                        </div>
                        <div className="player-avatar"><Icon name={entry.avatar as any || 'User'} size={24} /></div>
                        <div className="player-info">
                            <div className="player-name">{entry.name}</div>
                            <div className="player-league" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {getLeagueIcon(entry.league)} {entry.league}
                            </div>
                        </div>
                        <div className="player-score">
                            {entry.score.toLocaleString()} Puan
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
