// Shop Screen with translations
import React, { useState } from 'react';
import { useGame } from '../store';
import { TUBE_SKINS, BACKGROUNDS, POURING_EFFECTS, POWERUPS, BOOSTERS } from '../game';
// IAP temporarily disabled for v1.0 review - will re-enable in v1.1
// import { IAPService } from '../services';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/Icon';
import './ShopScreen.css';

type Tab = 'skins' | 'themes' | 'effects' | 'powerups';

// Map booster IDs to proper Lucide icon names
function getBoosterIcon(id: string): IconName {
    switch (id) {
        case 'undo_pack_5':
        case 'undo_bulk_20':
            return 'Undo2';
        case 'hint_pack_5':
        case 'hint_bulk_20':
            return 'Lightbulb';
        case 'skip_pack_3':
        case 'skip_bulk_10':
            return 'FastForward';
        case 'starter_pack':
            return 'Package';
        case 'mega_pack':
            return 'Gem';
        case 'ultimate_pack':
            return 'Crown';
        default:
            return 'Package';
    }
}

function getBoosterColor(id: string): string {
    switch (id) {
        case 'undo_pack_5':
        case 'undo_bulk_20':
            return '#3b82f6';
        case 'hint_pack_5':
        case 'hint_bulk_20':
            return '#FBBF24';
        case 'skip_pack_3':
        case 'skip_bulk_10':
            return '#8b5cf6';
        case 'starter_pack':
            return '#4ade80';
        case 'mega_pack':
            return '#6C63FF';
        case 'ultimate_pack':
            return '#FFD700';
        default:
            return '#fff';
    }
}

export function ShopScreen() {
    const {
        setScreen,
        playerData,
        purchaseSkin,
        purchaseBackground,
        purchaseEffect,
        purchasePowerup,
        purchaseBooster,
        selectSkin,
        selectBackground,
        selectEffect,
        refreshPlayerData,
        t
    } = useGame();

    const [activeTab, setActiveTab] = useState<Tab>('skins');

    // IAP temporarily disabled - COIN_PACKS kept for reference
    // const COIN_PACKS = [
    //     { id: 'coin_pack_small', name: '500 Coin', amount: 500, bonus: 0, price: '₺119,99', originalPrice: '₺219,99', discount: 45 },
    //     { id: 'coin_pack_medium', name: '1500 Coin', amount: 1500, bonus: 20, price: '₺169,99', originalPrice: '₺309,99', discount: 45 },
    //     { id: 'coin_pack_large', name: '5000 Coin', amount: 5000, bonus: 50, price: '₺179,99', originalPrice: '₺329,99', discount: 45 }
    // ];

    const handleSkinAction = (skinId: string) => {
        const isOwned = playerData.unlockedTubeSkins.includes(skinId);
        const isSelected = playerData.selectedTubeSkin === skinId;

        if (isSelected) return;
        if (isOwned) {
            selectSkin(skinId);
        } else {
            purchaseSkin(skinId);
        }
    };

    const handleBgAction = (bgId: string) => {
        const isOwned = playerData.unlockedBackgrounds.includes(bgId);
        const isSelected = playerData.selectedBackground === bgId;

        if (isSelected) return;
        if (isOwned) {
            selectBackground(bgId);
        } else {
            purchaseBackground(bgId);
        }
    };

    const handleEffectAction = (effectId: string) => {
        const isOwned = playerData.unlockedPouringEffects.includes(effectId);
        const isSelected = playerData.selectedPouringEffect === effectId;

        if (isSelected) return;
        if (isOwned) {
            selectEffect(effectId);
        } else {
            purchaseEffect(effectId);
        }
    };

    const handlePowerupAction = (powerupId: string) => {
        purchasePowerup(powerupId);
    };

    const handleBoosterAction = (boosterId: string) => {
        purchaseBooster(boosterId);
    };

    // IAP temporarily disabled for v1.0 App Store review
    // Will be re-enabled in v1.1 with handleIAPPurchase

    return (
        <div className="shop-screen">
            <header className="shop-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <Icon name="ArrowLeft" size={22} />
                </button>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Icon name="ShoppingCart" size={22} /> {t.shop}</h1>
                <div className="coins-display" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Coins" size={14} color="#FFD700" glow /> {playerData.coins}</div>
            </header>

            {/* Tabs */}
            <div className="shop-tabs">
                <button className={`tab-btn ${activeTab === 'skins' ? 'active' : ''}`} onClick={() => setActiveTab('skins')}>
                    <Icon name="FlaskConical" size={16} /> {t.tubeSkins}
                </button>
                <button className={`tab-btn ${activeTab === 'themes' ? 'active' : ''}`} onClick={() => setActiveTab('themes')}>
                    <Icon name="Palette" size={16} /> {t.themes}
                </button>
                <button className={`tab-btn ${activeTab === 'effects' ? 'active' : ''}`} onClick={() => setActiveTab('effects')}>
                    <Icon name="Sparkles" size={16} /> Efektler
                </button>
                <button className={`tab-btn ${activeTab === 'powerups' ? 'active' : ''}`} onClick={() => setActiveTab('powerups')}>
                    <Icon name="Zap" size={16} /> Güçler
                </button>
                {/* Coins tab temporarily disabled for v1.0 review */}
            </div>

            {/* Content */}
            <div className="shop-content">
                {activeTab === 'skins' && (
                    <div className="items-grid">
                        {TUBE_SKINS.map(skin => {
                            const isOwned = playerData.unlockedTubeSkins.includes(skin.id);
                            const isSelected = playerData.selectedTubeSkin === skin.id;
                            const canAfford = playerData.coins >= skin.price;
                            const isLegendary = skin.price >= 5000;

                            return (
                                <div key={skin.id} className={`shop-item ${isSelected ? 'selected' : ''} ${isLegendary ? 'legendary-item' : ''}`}>
                                    {isLegendary && <div className="tier-badge legendary-badge" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}><Icon name="Flame" size={12} /> LEGENDARY</div>}
                                    <div
                                        className="item-preview tube-preview"
                                        style={{
                                            background: skin.color.includes('gradient') ? skin.color : undefined,
                                            backgroundColor: !skin.color.includes('gradient') ? skin.color : undefined
                                        }}
                                    >
                                        <div className="preview-liquid"></div>
                                    </div>
                                    <div className="item-name">{skin.name}</div>
                                    <div className="item-price-label" style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                                        {skin.price === 0 ? 'Ücretsiz' : <><Icon name="Coins" size={14} color="#FFD700" /> {skin.price}</>}
                                    </div>
                                    <button
                                        className={`item-action ${isSelected ? 'active' : ''} ${!isOwned && !canAfford ? 'disabled' : ''}`}
                                        onClick={() => handleSkinAction(skin.id)}
                                        disabled={isSelected || (!isOwned && !canAfford)}
                                    >
                                        {isSelected ? t.selected : isOwned ? t.select : <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}><Icon name="Coins" size={14} color="#FFD700" /> {skin.price}</div>}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'themes' && (
                    <div className="items-grid">
                        {BACKGROUNDS.map(bg => {
                            const isOwned = playerData.unlockedBackgrounds.includes(bg.id);
                            const isSelected = playerData.selectedBackground === bg.id;
                            const canAfford = playerData.coins >= bg.price;
                            const isMythic = bg.price >= 10000;

                            return (
                                <div key={bg.id} className={`shop-item ${isSelected ? 'selected' : ''} ${isMythic ? 'mythic-item' : ''}`}>
                                    {isMythic && <div className="tier-badge mythic-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Crown" size={12} /> MYTHIC</div>}
                                    <div
                                        className="item-preview theme-preview"
                                        style={{ background: bg.gradient }}
                                    ></div>
                                    <div className="item-name">{bg.name}</div>
                                    <div className="item-price-label" style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                                        {bg.price === 0 ? 'Ücretsiz' : <><Icon name="Coins" size={14} color="#FFD700" /> {bg.price}</>}
                                    </div>
                                    <button
                                        className={`item-action ${isSelected ? 'active' : ''} ${!isOwned && !canAfford ? 'disabled' : ''}`}
                                        onClick={() => handleBgAction(bg.id)}
                                        disabled={isSelected || (!isOwned && !canAfford)}
                                    >
                                        {isSelected ? t.selected : isOwned ? t.select : <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}><Icon name="Coins" size={14} color="#FFD700" /> {bg.price}</div>}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'effects' && (
                    <div className="items-grid">
                        {POURING_EFFECTS.map(effect => {
                            const isOwned = playerData.unlockedPouringEffects.includes(effect.id);
                            const isSelected = playerData.selectedPouringEffect === effect.id;
                            const canAfford = playerData.coins >= effect.price;

                            return (
                                <div key={effect.id} className={`shop-item ${isSelected ? 'selected' : ''}`}>
                                    <div className="item-preview effect-preview">
                                        {/* Dynamic Effect Preview */}
                                        <div className={`effect-visual ${effect.id}`}>
                                            {effect.id === 'default' && <div className="drop"><Icon name="Droplet" size={16} color="#4ea8de" /></div>}
                                            {effect.id === 'bubble' && (
                                                <>
                                                    <div className="particle p1"></div>
                                                    <div className="particle p2"></div>
                                                    <div className="particle p3"></div>
                                                </>
                                            )}
                                            {effect.id === 'sparkle' && (
                                                <>
                                                    <div className="particle s1"><Icon name="Sparkles" size={12} color="#FBBF24" /></div>
                                                    <div className="particle s2"><Icon name="Sparkles" size={12} color="#FBBF24" /></div>
                                                    <div className="particle s3"><Icon name="Sparkles" size={12} color="#FBBF24" /></div>
                                                </>
                                            )}
                                            {effect.id === 'heart' && (
                                                <>
                                                    <div className="particle h1"><Icon name="Heart" size={12} color="#ef4444" /></div>
                                                    <div className="particle h2"><Icon name="Heart" size={12} color="#ef4444" /></div>
                                                    <div className="particle h3"><Icon name="Heart" size={12} color="#ef4444" /></div>
                                                </>
                                            )}
                                            {effect.id === 'music' && (
                                                <>
                                                    <div className="particle m1"><Icon name="Music" size={12} color="#8b5cf6" /></div>
                                                    <div className="particle m2"><Icon name="Music" size={10} color="#8b5cf6" /></div>
                                                </>
                                            )}
                                            {effect.id === 'confetti' && (
                                                <>
                                                    <div className="particle c1"></div>
                                                    <div className="particle c2"></div>
                                                    <div className="particle c3"></div>
                                                    <div className="particle c4"></div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className="item-name">{effect.name}</div>
                                    <div className="item-price-label" style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                                        {effect.price === 0 ? 'Ücretsiz' : <><Icon name="Coins" size={14} color="#FFD700" /> {effect.price}</>}
                                    </div>
                                    <button
                                        className={`item-action ${isSelected ? 'active' : ''} ${!isOwned && !canAfford ? 'disabled' : ''}`}
                                        onClick={() => handleEffectAction(effect.id)}
                                        disabled={isSelected || (!isOwned && !canAfford)}
                                    >
                                        {isSelected ? t.selected : isOwned ? t.select : <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}><Icon name="Coins" size={14} color="#FFD700" /> {effect.price}</div>}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'powerups' && (
                    <div className="powerups-container">
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Icon name="FlaskConical" size={18} color="#6C63FF" /> Güçlendiriciler</h3>
                        <div className="items-grid">
                            {POWERUPS.map(p => {
                                const canAfford = playerData.coins >= p.price;
                                const count = playerData.extraTubeCount;
                                return (
                                    <div key={p.id} className="shop-item">
                                        <div className="item-preview powerup-preview">
                                            <div className={`powerup-visual ${p.id}`}>
                                                {p.id === 'extra_tube' && (
                                                    <div className="mini-tube">
                                                        <div className="mini-liquid"></div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="item-name">{p.name}</div>
                                        <div className="item-count">Mevcut: {count}</div>
                                        <button
                                            className={`item-action ${!canAfford ? 'disabled' : ''}`}
                                            onClick={() => handlePowerupAction(p.id)}
                                            disabled={!canAfford}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}><Icon name="Coins" size={14} color="#FFD700" /> {p.price}</div>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px' }}><Icon name="Package" size={18} color="#FBBF24" /> Paketler</h3>
                        <div className="coin-packs">
                            {BOOSTERS.map(b => {
                                const canAfford = playerData.coins >= b.price;
                                const iconName = getBoosterIcon(b.id);
                                const iconColor = getBoosterColor(b.id);

                                // Determine visual style based on ID
                                let visualClass = '';
                                let badge = null;

                                if (b.id === 'undo_pack_5') {
                                    visualClass = 'undo-pack';
                                } else if (b.id === 'hint_pack_5') {
                                    visualClass = 'hint-pack';
                                } else if (b.id === 'skip_pack_3') {
                                    visualClass = 'skip-pack';
                                } else if (b.id === 'starter_pack') {
                                    visualClass = 'starter-pack popular';
                                    badge = <div className="pack-badge popular-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Flame" size={12} /> BAŞLANGIÇ</div>;
                                } else if (b.id === 'mega_pack') {
                                    visualClass = 'mega-pack best-value';
                                    badge = <div className="pack-badge value-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Gem" size={12} /> MEGA</div>;
                                } else if (b.id === 'undo_bulk_20' || b.id === 'hint_bulk_20' || b.id === 'skip_bulk_10') {
                                    visualClass = 'bulk-pack';
                                    badge = <div className="pack-badge bulk-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Package" size={12} /> TOPTAN</div>;
                                } else if (b.id === 'ultimate_pack') {
                                    visualClass = 'ultimate-pack best-value';
                                    badge = <div className="pack-badge ultimate-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Crown" size={12} /> EFSANE</div>;
                                }

                                return (
                                    <div key={b.id} className={`coin-pack-card premium-card ${visualClass} ${!canAfford ? 'disabled' : ''}`}>
                                        {badge}

                                        <div className="pack-visual">
                                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                                <Icon name={iconName} size={32} color={iconColor} />
                                            </div>
                                        </div>

                                        <div className="pack-info">
                                            <div className="pack-title">{b.name}</div>
                                            <div className="pack-desc">{b.description}</div>
                                        </div>

                                        <button
                                            className="pack-btn purchase-btn"
                                            onClick={() => handleBoosterAction(b.id)}
                                            disabled={!canAfford}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}><Icon name="Coins" size={14} color="#FFD700" /> {b.price}</div>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Coins/IAP tab temporarily disabled for v1.0 App Store review */}
            </div>
        </div>
    );
}
