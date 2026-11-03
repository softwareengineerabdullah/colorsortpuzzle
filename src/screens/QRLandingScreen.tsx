// QR Landing Screen - Eye-catching welcome for QR-code users
import React, { useState, useEffect } from 'react';
import { useGame } from '../store';
import { StorageService } from '../services/StorageService';
import { Icon } from '../components/Icon';
import './QRLandingScreen.css';

interface QRLandingScreenProps {
    source: string;
    onDismiss: () => void;
}

export function QRLandingScreen({ source, onDismiss }: QRLandingScreenProps) {
    const { t, refreshPlayerData } = useGame();
    const [claimed, setClaimed] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const playerData = StorageService.getData();

    useEffect(() => {
        // Store the QR source
        StorageService.updateData({ qrSource: source });
    }, [source]);

    const handleClaim = () => {
        if (playerData.qrBonusClaimed) {
            onDismiss();
            return;
        }

        // Give 100 bonus coins
        StorageService.addCoins(100);
        StorageService.updateData({ qrBonusClaimed: true });
        setClaimed(true);
        setShowConfetti(true);
        refreshPlayerData();

        // Auto-dismiss after 2 seconds
        setTimeout(() => {
            onDismiss();
        }, 2500);
    };

    const alreadyClaimed = playerData.qrBonusClaimed;

    return (
        <div className="qr-landing-screen">
            {/* Floating particles */}
            <div className="qr-particles">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="qr-particle" />
                ))}
            </div>

            {/* Main card */}
            <div className="qr-card">
                {/* Spinning glow ring */}
                <div className="qr-glow-ring">
                    <div className="qr-glow-ring-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="qr-trophy-icon"><Icon name="Trophy" size={48} color="#FFD700" glow /></span>
                    </div>
                </div>

                {/* Welcome text */}
                <h1 className="qr-welcome-text">{t.qrWelcome}</h1>
                <p className="qr-subtitle">Color Sort Puzzle</p>

                {/* Bonus section */}
                {!alreadyClaimed && !claimed && (
                    <div className="qr-bonus-section">
                        <div className="qr-bonus-title">{t.qrBonusTitle}</div>
                        <div className="qr-bonus-amount" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <span className="qr-coin-icon"><Icon name="Coins" size={32} color="#FFD700" glow /></span>
                            <span className="qr-coin-amount">+100</span>
                        </div>
                        <div className="qr-coin-label">Bonus Coins</div>
                        <p className="qr-bonus-desc">{t.qrBonusDesc}</p>
                    </div>
                )}

                {/* Already claimed */}
                {alreadyClaimed && !claimed && (
                    <div className="qr-already-claimed" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <Icon name="CheckCircle2" size={24} color="#34D399" /> {t.qrAlreadyClaimed}
                    </div>
                )}

                {/* Claimed success */}
                {claimed && (
                    <div className="qr-bonus-section" style={{ borderColor: 'rgba(52, 211, 153, 0.4)' }}>
                        <div className="qr-bonus-title" style={{ color: '#34D399', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="CheckCircle2" size={20} color="#34D399" /> +100 Coins!</div>
                        <div className="qr-bonus-desc" style={{ color: '#34D399' }}>
                            {t.qrStartPlaying}
                        </div>
                    </div>
                )}

                {/* CTA Button */}
                {!claimed && (
                    <button className="qr-cta-btn" onClick={handleClaim} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        {alreadyClaimed ? t.qrStartPlaying : <>{t.qrBonusTitle} <Icon name="Gift" size={20} /></>}
                    </button>
                )}

                {/* Confetti */}
                {showConfetti && (
                    <div className="qr-confetti">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div key={i} className="qr-confetti-piece" />
                        ))}
                    </div>
                )}
            </div>

            {/* Branding */}
            <div className="qr-branding" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="qr-branding-logo"><Icon name="FlaskConical" size={20} color="#60A5FA" /></span>
                <span>Tolak Studio</span>
            </div>
        </div>
    );
}
