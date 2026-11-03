// Lucky Wheel Screen - Şans Çarkı
import React, { useState, useCallback } from 'react';
import { useGame } from '../store';
import { StorageService, AdMobService, SoundManager } from '../services';
import { Icon } from '../components/Icon';
import './SpinWheelScreen.css';

const WHEEL_SEGMENTS = [
    { label: '5', value: 5, color: '#667eea', tier: 'Küçük Ödül' },
    { label: '10', value: 10, color: '#764ba2', tier: 'Orta Ödül' },
    { label: '25', value: 25, color: '#f093fb', tier: 'İyi Ödül' },
    { label: '50', value: 50, color: '#f5576c', tier: 'Büyük Ödül' },
    { label: '10', value: 10, color: '#4ade80', tier: 'Orta Ödül' },
    { label: '75', value: 75, color: '#FFD700', tier: 'Süper Ödül' },
    { label: '5', value: 5, color: '#ff6b6b', tier: 'Küçük Ödül' },
    { label: '150', value: 150, color: '#00c6ff', tier: 'MEGA Ödül' },
];

// Unique prizes for the legend (deduplicated by value)
const PRIZE_LEGEND = [
    { value: 5, color: '#667eea', label: 'Küçük Ödül', icon: 'Coins' },
    { value: 10, color: '#764ba2', label: 'Orta Ödül', icon: 'Coins' },
    { value: 25, color: '#f093fb', label: 'İyi Ödül', icon: 'Gem' },
    { value: 50, color: '#f5576c', label: 'Büyük Ödül', icon: 'Flame' },
    { value: 75, color: '#FFD700', label: 'Süper Ödül', icon: 'Star' },
    { value: 150, color: '#00c6ff', label: 'MEGA Ödül', icon: 'PartyPopper' },
];

const SEGMENT_COUNT = WHEEL_SEGMENTS.length;
const SEGMENT_ANGLE = 360 / SEGMENT_COUNT;

/**
 * Build an SVG arc path for a pie slice.
 * cx, cy = center; r = radius; startAngle/endAngle in degrees (0 = top, clockwise).
 */
function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
    const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startAngle));
    const y1 = cy + r * Math.sin(toRad(startAngle));
    const x2 = cx + r * Math.cos(toRad(endAngle));
    const y2 = cy + r * Math.sin(toRad(endAngle));
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function WheelSVG() {
    const size = 300;
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 2; // tiny inset for border

    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <defs>
                {/* Subtle radial overlay for depth */}
                <radialGradient id="wheelShine" cx="40%" cy="35%" r="60%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.05)" />
                </radialGradient>
            </defs>

            {/* Segment slices */}
            {WHEEL_SEGMENTS.map((seg, i) => {
                const startAngle = i * SEGMENT_ANGLE;
                const endAngle = startAngle + SEGMENT_ANGLE;
                const midAngle = startAngle + SEGMENT_ANGLE / 2;
                const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;

                // Text position — 60% outward from center for readability (no rotation!)
                const textR = r * 0.60;
                const tx = cx + textR * Math.cos(toRad(midAngle));
                const ty = cy + textR * Math.sin(toRad(midAngle));

                // Separator line endpoint
                const lineEndX = cx + r * Math.cos(toRad(startAngle));
                const lineEndY = cy + r * Math.sin(toRad(startAngle));

                return (
                    <g key={i}>
                        {/* Colored segment */}
                        <path
                            d={describeArc(cx, cy, r, startAngle, endAngle)}
                            fill={seg.color}
                            stroke="rgba(0,0,0,0.12)"
                            strokeWidth={0.5}
                        />
                        {/* Shine overlay */}
                        <path
                            d={describeArc(cx, cy, r, startAngle, endAngle)}
                            fill="url(#wheelShine)"
                        />
                        {/* Separator line */}
                        <line
                            x1={cx} y1={cy}
                            x2={lineEndX} y2={lineEndY}
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth={1.5}
                        />
                        {/* Value label — always upright, no rotation */}
                        <text
                            x={tx} y={ty}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#fff"
                            fontSize={seg.value >= 100 ? '18' : '22'}
                            fontWeight="900"
                            fontFamily="system-ui, -apple-system, sans-serif"
                            paintOrder="stroke"
                            stroke="rgba(0,0,0,0.3)"
                            strokeWidth={3}
                            strokeLinejoin="round"
                        >
                            {seg.label}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

export function SpinWheelScreen() {
    const { setScreen, playerData, refreshPlayerData } = useGame();

    const [spinning, setSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [result, setResult] = useState<{ value: number; label: string } | null>(null);
    const [adLoading, setAdLoading] = useState(false);

    const freeSpinAvailable = !playerData.freeSpinUsedToday;
    const spinsToday = playerData.wheelSpinsToday || 0;

    const doSpin = useCallback(() => {
        if (spinning) return;
        setSpinning(true);
        SoundManager.play('button');

        // Pick random segment (weighted slightly toward lower values)
        const randomIndex = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
        const segment = WHEEL_SEGMENTS[randomIndex];

        // Calculate rotation: multiple full turns + land on segment
        const extraTurns = 5 + Math.floor(Math.random() * 3); // 5-7 full turns
        const segmentCenter = randomIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
        const targetRotation = rotation + (extraTurns * 360) + (360 - segmentCenter);

        setRotation(targetRotation);

        // After spin completes (4 seconds matching CSS transition)
        setTimeout(() => {
            setSpinning(false);
            setResult(segment);

            // Grant coins
            StorageService.addCoins(segment.value);
            StorageService.updateData({
                wheelSpinsToday: spinsToday + 1
            });
            refreshPlayerData();
            SoundManager.play('coin');
        }, 4200);
    }, [spinning, rotation, spinsToday, refreshPlayerData]);

    const handleFreeSpin = useCallback(() => {
        StorageService.updateData({ freeSpinUsedToday: true });
        refreshPlayerData();
        doSpin();
    }, [doSpin, refreshPlayerData]);

    const handleAdSpin = useCallback(async () => {
        if (adLoading || spinning) return;
        setAdLoading(true);
        try {
            const success = await AdMobService.showRewardVideo();
            if (success) {
                // Clear previous result
                setResult(null);
                setAdLoading(false);
                
                // Wait longer for Android ad overlay to fully dismiss
                // and for React to re-render without the result modal
                setTimeout(() => {
                    // Pick segment first
                    const randomIndex = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
                    const segment = WHEEL_SEGMENTS[randomIndex];
                    const extraTurns = 5 + Math.floor(Math.random() * 3);
                    const segmentCenter = randomIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;

                    // Start spinning
                    setSpinning(true);
                    SoundManager.play('button');
                    
                    // Use requestAnimationFrame to ensure the browser has painted
                    // the current state before applying the new rotation
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            setRotation(prev => prev + (extraTurns * 360) + (360 - segmentCenter));
                        });
                    });

                    // After spin completes
                    setTimeout(() => {
                        setSpinning(false);
                        setResult(segment);
                        StorageService.addCoins(segment.value);
                        StorageService.updateData({
                            wheelSpinsToday: (StorageService.getData().wheelSpinsToday || 0) + 1
                        });
                        refreshPlayerData();
                        SoundManager.play('coin');
                    }, 4200);
                }, 600); // 600ms delay for ad to fully close
            } else {
                setAdLoading(false);
            }
        } catch (e) {
            console.error('Ad failed:', e);
            setAdLoading(false);
        }
    }, [adLoading, spinning, refreshPlayerData]);

    const dismissResult = useCallback(() => {
        setResult(null);
    }, []);

    return (
        <div className="spin-wheel-screen">
            <header className="spin-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <span className="icon"><Icon name="ArrowLeft" size={20} /></span>
                </button>
                <div className="coins-display" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Coins" size={16} color="#FFD700" glow /> {playerData.coins}</div>
            </header>

            <div className="spin-title">
                <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="Dices" size={28} color="#FFD700" /> Şans Çarkı</h1>
                <p>Her gün 1 ücretsiz çevirme + reklam ile sınırsız!</p>
            </div>

            {/* The Wheel — SVG based */}
            <div className="wheel-container">
                <div className="wheel-pointer"><Icon name="ChevronDown" size={32} color="#ef4444" fill="#ef4444" /></div>
                <div
                    className={`wheel ${spinning ? 'spinning' : ''}`}
                    style={{ transform: `rotate(${rotation}deg)` }}
                >
                    <WheelSVG />
                </div>
                <div className="wheel-center" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="Star" size={24} color="#f59e0b" fill="#f59e0b" /></div>
            </div>

            {/* Prizes Legend */}
            <div className="prizes-legend">
                <h3 className="prizes-legend-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="Trophy" size={20} color="#FBBF24" /> Ödüller</h3>
                <div className="prizes-grid">
                    {PRIZE_LEGEND.map((prize, i) => (
                        <div key={i} className="prize-item">
                            <span className="prize-color" style={{ background: prize.color }} />
                            <span className="prize-emoji" style={{ display: 'flex', alignItems: 'center' }}><Icon name={prize.icon as any} size={16} /></span>
                            <span className="prize-value">{prize.value}</span>
                            <span className="prize-tier">{prize.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Spin Buttons */}
            {freeSpinAvailable ? (
                <button
                    className="spin-btn free"
                    onClick={handleFreeSpin}
                    disabled={spinning}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                    <Icon name="Gift" size={20} /> Ücretsiz Çevir!
                </button>
            ) : (
                <button
                    className="spin-btn ad"
                    onClick={handleAdSpin}
                    disabled={spinning || adLoading}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                    {adLoading ? <><Icon name="Hourglass" size={20} /> Yükleniyor...</> : <><Icon name="Video" size={20} /> Reklam İzle → Tekrar Çevir</>}
                </button>
            )}

            <div className="spin-counter">
                Bugün {spinsToday} kez çevirdin
            </div>

            {/* Result Modal */}
            {result && (
                <div className="spin-result-overlay" onClick={dismissResult}>
                    <div className="spin-result-card" onClick={e => e.stopPropagation()}>
                        <div className="result-emoji" style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}><Icon name="PartyPopper" size={48} color="#FFD700" glow /></div>
                        <div className="result-amount">+{result.value}</div>
                        <div className="result-label">Altın Kazandın!</div>
                        <button className="result-btn" onClick={dismissResult} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            Harika! <Icon name="Sparkles" size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
