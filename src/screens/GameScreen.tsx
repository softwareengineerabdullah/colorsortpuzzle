import React, { useState, useEffect } from 'react';
import { useGame } from '../store';
import { GameBoard, VictoryOverlay } from '../components';
import { SoundManager } from '../services';
import { Icon } from '../components/Icon';
import './GameScreen.css';

export function GameScreen() {
    const {
        setScreen,
        currentLevel,
        gameState,
        isVictory,
        performUndo,
        showHint,
        restartLevel,
        playerData,
        t,
        hintHighlight,
        buyUndo,
        buyHint,
        buyExtraTube,
        watchAdForUndo,
        watchAdForHint,
        watchAdForExtraTube,
        watchAdForSkip,
        useExtraTube,
        canFreeRestart,
        restartCount,
        combo,
        performSkip,
        buySkip,
        isStuck,
        isFastPlayMode,
        refreshPlayerData,
        isDailyPuzzleMode,
        isTimedMode,
        timerSeconds,
        isTimeUp,
        startTimedChallenge,
        addTimerSeconds
    } = useGame();

    const [showUndoModal, setShowUndoModal] = useState(false);
    const [showHintModal, setShowHintModal] = useState(false);
    const [showExtraTubeModal, setShowExtraTubeModal] = useState(false);
    const [showSkipModal, setShowSkipModal] = useState(false);
    const [showRestartModal, setShowRestartModal] = useState(false);
    const [showTutorial, setShowTutorial] = useState(false);
    const [tutorialStep, setTutorialStep] = useState(1);

    const [showPityModal, setShowPityModal] = useState(false);
    const [pityShown, setPityShown] = useState(false);

    // Reset pity flag on new level
    useEffect(() => {
        setPityShown(false);
    }, [currentLevel]);

    // Show pity modal on 3rd restart
    useEffect(() => {
        if (!isFastPlayMode && restartCount >= 3 && !pityShown && !isVictory) {
            setShowPityModal(true);
            setPityShown(true);
        }
    }, [restartCount, isFastPlayMode, isVictory, pityShown]);

    // Ad loading state
    const [isAdLoading, setIsAdLoading] = useState(false);
    const [adErrorMsg, setAdErrorMsg] = useState<string | null>(null);

    // Show tutorial on level 1 for first time
    useEffect(() => {
        if (currentLevel === 1 && !localStorage.getItem('tutorial_done')) {
            setShowTutorial(true);
        }
    }, [currentLevel]);

    const dismissTutorial = () => {
        if (tutorialStep < 3) {
            setTutorialStep(prev => prev + 1);
        } else {
            setShowTutorial(false);
            localStorage.setItem('tutorial_done', '1');
        }
    };

    const undoCount = playerData.undoCount;
    const hintCount = playerData.hintCount;
    const extraTubeCount = playerData.extraTubeCount;
    const skipCount = playerData.skipCount;

    // Handle undo button
    const handleUndoClick = () => {
        if (undoCount > 0) {
            performUndo();
        } else {
            setShowUndoModal(true);
        }
    };

    // Handle hint button
    const handleHintClick = () => {
        if (hintCount > 0) {
            showHint();
        } else {
            setShowHintModal(true);
        }
    };

    // Handle extra tube button
    // Handle extra tube button
    const handleExtraTubeClick = () => {
        if (extraTubeCount > 0) {
            // eslint-disable-next-line react-hooks/rules-of-hooks
            useExtraTube();
        } else {
            setShowExtraTubeModal(true);
        }
    };

    // Handle skip
    const handleSkipClick = () => {
        if (skipCount > 0) {
            performSkip();
        } else {
            setShowSkipModal(true);
        }
    };

    // Handle restart
    const handleRestartClick = () => {
        if (canFreeRestart) {
            restartLevel();
        } else {
            setShowRestartModal(true);
        }
    };

    // Buy undo with coins (20 coins)
    const handleBuyUndo = () => {
        if (buyUndo()) {
            setShowUndoModal(false);
        }
    };

    // Buy hint with coins (30 coins)
    const handleBuyHint = () => {
        if (buyHint()) {
            setShowHintModal(false);
        }
    };

    // Buy extra tube with coins (50 coins) // Wait, actually it's 250 in buyExtraTube
    const handleBuyExtraTube = () => {
        if (buyExtraTube()) {
            setShowExtraTubeModal(false);
        }
    };

    // Buy skip with coins (150 coins)
    const handleBuySkip = () => {
        if (buySkip()) {
            setShowSkipModal(false);
        }
    };

    // Generic Ad Handler
    const handleWatchAd = async (adAction: () => Promise<boolean>, setModalState: (v: boolean) => void) => {
        if (isAdLoading) return;
        setIsAdLoading(true);
        setAdErrorMsg(null);

        try {
            const success = await adAction();
            if (success) {
                setModalState(false);
            } else {
                setAdErrorMsg("Reklam henüz hazır değil. Lütfen biraz bekleyip tekrar deneyin.");
            }
        } catch (_e) {
            setAdErrorMsg("Bilinmeyen bir hata oluştu.");
        } finally {
            setIsAdLoading(false);
        }
    };

    return (
        <div className="game-screen">
            {/* Header */}
            {/* Header */}
            <header className="game-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <Icon name="ArrowLeft" size={24} color="#fff" />
                </button>

                <div className="header-center">
                    <div className="level-info" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: '1.2' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {isDailyPuzzleMode ? <><Icon name="CalendarCheck" size={16} color="#4cd964"/> Günün Bölümü</>
                                : isTimedMode ? <><Icon name="Timer" size={16} color="#fff"/> Zamana Karşı</>
                                : isFastPlayMode ? <><Icon name="Zap" size={16} color="#FFD700"/> Seri: {playerData.fastPlayStreak || 0}</>
                                : `Level ${currentLevel}`}
                        </span>
                        {!isFastPlayMode && !isDailyPuzzleMode && !isTimedMode && (playerData.normalWinStreak || 0) > 0 && (
                            <span style={{ fontSize: '0.7em', color: '#ffb199', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Icon name="Flame" size={12} color="#ffb199"/> Seri: {playerData.normalWinStreak}
                            </span>
                        )}
                    </div>
                </div>

                <div className="coins-display" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Icon name="Coins" size={16} color="#FFD700" glow /> {playerData.coins}
                </div>
            </header>

            {/* Sub-header with Moves & Combo */}
            <div className="game-subheader">
                <div className="move-counter">
                    {t.moves}: {gameState?.moveCount || 0}
                </div>

                {combo > 1 && (
                    <div key={combo} className="combo-badge">
                        <Icon name="Flame" size={16} color="#FF5722" glow />
                        <span className="combo-text">x{combo}</span>
                    </div>
                )}
            </div>

            {/* Game Board with hint highlight */}
            <GameBoard hintHighlight={hintHighlight} />

            {/* Timer Bar for Timed Mode */}
            {isTimedMode && (
                <div className="timer-bar-container">
                    <div className="timer-bar">
                        <div
                            className={`timer-fill ${timerSeconds <= 10 ? 'timer-critical' : timerSeconds <= 20 ? 'timer-warning' : ''}`}
                            style={{ width: `${(timerSeconds / 60) * 100}%` }}
                        />
                    </div>
                    <span className={`timer-text ${timerSeconds <= 10 ? 'timer-text-critical' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Icon name="Timer" size={16} color={timerSeconds <= 10 ? '#ef4444' : '#fff'} /> {timerSeconds}s
                    </span>
                </div>
            )}

            {/* Control Dock */}
            <div className="controls-dock-container">
                <div className="controls-dock">
                    <button
                        className={`dock-btn ${undoCount === 0 ? 'empty' : ''}`}
                        onClick={handleUndoClick}
                        disabled={!gameState || gameState.moves.length === 0}
                    >
                        <span className="dock-icon"><Icon name="Undo2" size={24} color={undoCount === 0 ? "#666" : "#fff"} /></span>
                        <span className="dock-count">{undoCount > 0 ? undoCount : '+'}</span>
                    </button>

                    <button
                        className={`dock-btn ${playerData.extraTubeCount === 0 || (gameState && gameState.tubes.length >= 20) ? 'empty' : ''}`}
                        onClick={handleExtraTubeClick}
                        disabled={gameState ? gameState.tubes.length >= 20 : false}
                    >
                        <span className="dock-icon"><Icon name="FlaskConical" size={24} color={playerData.extraTubeCount === 0 ? "#666" : "#fff"} /></span>
                        <span className="dock-count">{playerData.extraTubeCount > 0 ? playerData.extraTubeCount : '+'}</span>
                    </button>

                    <button
                        className="dock-btn restart-btn"
                        onClick={handleRestartClick}
                    >
                        <span className="dock-icon"><Icon name="RotateCcw" size={24} color="#fff" /></span>
                    </button>

                    <button
                        className={`dock-btn ${skipCount === 0 || isFastPlayMode ? 'empty' : ''}`}
                        onClick={handleSkipClick}
                        disabled={isVictory || isFastPlayMode}
                    >
                        <span className="dock-icon"><Icon name="FastForward" size={24} color={skipCount === 0 ? "#666" : "#fff"} /></span>
                        <span className="dock-count">{skipCount > 0 ? skipCount : '+'}</span>
                    </button>

                    <button
                        className={`dock-btn ${hintCount === 0 ? 'empty' : ''}`}
                        onClick={handleHintClick}
                    >
                        <span className="dock-icon"><Icon name="Lightbulb" size={24} color={hintCount === 0 ? "#666" : "#fff"} /></span>
                        <span className="dock-count">{hintCount > 0 ? hintCount : '+'}</span>
                    </button>
                </div>
            </div>

            {/* Tutorial Overlay */}
            {showTutorial && (
                <div className="tutorial-overlay" onClick={dismissTutorial}>
                    <div className="tutorial-card">
                        <div className="tutorial-step-indicator">
                            <span className={tutorialStep === 1 ? 'active' : ''}>●</span>
                            <span className={tutorialStep === 2 ? 'active' : ''}>●</span>
                            <span className={tutorialStep === 3 ? 'active' : ''}>●</span>
                        </div>
                        <div className="tutorial-icon">
                            {tutorialStep === 1 ? <Icon name="Pointer" size={48} color="#6C63FF" glow /> 
                             : tutorialStep === 2 ? <Icon name="RotateCcw" size={48} color="#6C63FF" glow /> 
                                 : <Icon name="Flame" size={48} color="#FF5722" glow />}
                        </div>
                        <p className="tutorial-text">
                            {tutorialStep === 1 ? t.tutorialStep1 :
                                tutorialStep === 2 ? t.tutorialStep2 :
                                    "Hızlı oyna, KOMBO yap! "}
                            {tutorialStep === 3 && <Icon name="Flame" size={16} color="#FF5722" display="inline-block" />}
                        </p>
                        <button className="tutorial-btn" onClick={dismissTutorial}>
                            {tutorialStep < 3 ? '→' : t.tutorialGotIt}
                        </button>
                    </div>
                </div>
            )}

            {/* ===== TIME'S UP — Timed Challenge Game Over ===== */}
            {isTimedMode && isTimeUp && !isVictory && (
                <div className="modal-overlay game-over-overlay">
                    <div className="modal-content game-over-content" onClick={e => e.stopPropagation()}>
                        <div className="go-header">
                            <div className="go-skull">
                                <Icon name="Timer" size={48} color="#ef4444" glow />
                            </div>
                            <h2 className="go-title">SÜRE DOLDU!</h2>
                            <div className="go-line" />
                            <p className="go-message">60 saniye yetmedi!<br />Biraz daha zamana ihtiyacın var.</p>
                        </div>

                        {adErrorMsg && <p className="game-over-error">{adErrorMsg}</p>}

                        <div className="game-over-actions">
                            {/* Option 1: Watch Ad → +15 seconds */}
                            <button
                                className={`go-action-btn go-continue ${isAdLoading ? 'loading' : ''}`}
                                onClick={async () => {
                                    if (isAdLoading) return;
                                    setIsAdLoading(true);
                                    setAdErrorMsg(null);
                                    try {
                                        const success = await watchAdForExtraTube();
                                        if (success) {
                                            addTimerSeconds(15);
                                        } else {
                                            setAdErrorMsg("Reklam hazır değil. Tekrar dene.");
                                        }
                                    } catch {
                                        setAdErrorMsg("Bir hata oluştu.");
                                    } finally {
                                        setIsAdLoading(false);
                                    }
                                }}
                                disabled={isAdLoading}
                            >
                                <span className="go-action-icon"><Icon name="Timer" size={24} color="#fff" /></span>
                                <div className="go-action-info">
                                    <strong>+15 Saniye</strong>
                                    <span>Devam et!</span>
                                </div>
                                <span className="go-action-badge">
                                    {isAdLoading ? <Icon name="Loader2" size={16} className="animate-spin" /> : <><Icon name="Video" size={14} /> AD</>}
                                </span>
                            </button>

                            {/* Option 2: Restart Timed Challenge (Interstitial Ad) */}
                            <button
                                className={`go-action-btn go-restart ${isAdLoading ? 'loading' : ''}`}
                                onClick={async () => {
                                    if (isAdLoading) return;
                                    setIsAdLoading(true);
                                    try {
                                        if (!playerData.adsRemoved) {
                                            const { AdMobService } = await import('../services/AdMobService');
                                            await AdMobService.showInterstitial();
                                        }
                                    } catch { /* ignore */ }
                                    finally {
                                        setIsAdLoading(false);
                                        startTimedChallenge();
                                    }
                                }}
                                disabled={isAdLoading}
                            >
                                <span className="go-action-icon"><Icon name="RotateCcw" size={24} color="#fff" /></span>
                                <div className="go-action-info">
                                    <strong>Tekrar Dene</strong>
                                    <span>Yeni bölüm, 60 saniye</span>
                                </div>
                                <span className="go-action-badge">
                                    {isAdLoading ? <Icon name="Loader2" size={16} className="animate-spin" /> : (playerData.adsRemoved ? '' : <><Icon name="Video" size={14} /> AD</>)}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Victory Overlay */}
            {isVictory && <VictoryOverlay />}

            {/* Pity Modal */}
            {showPityModal && (
                <div className="modal-overlay" onClick={() => !isAdLoading && setShowPityModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 style={{ fontSize: '24px', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <Icon name="Gift" size={24} color="#F472B6" glow /> Pes Etme!
                        </h3>
                        <p style={{ marginBottom: '20px', lineHeight: '1.5' }}>Bu bölüm biraz zorlu mu geldi? Reklam izleyerek ücretsiz bir Boş Tüp kazanabilirsin!</p>

                        {adErrorMsg && <p className="game-over-error">{adErrorMsg}</p>}

                        <div className="modal-options" style={{ display: 'flex', justifyContent: 'center' }}>
                            <button
                                className={`modal-btn ad-btn-primary ${isAdLoading ? 'loading' : ''}`}
                                onClick={async () => {
                                    if (isAdLoading) return;
                                    setIsAdLoading(true);
                                    setAdErrorMsg(null);
                                    try {
                                        const success = await watchAdForExtraTube();
                                        if (success) {
                                            SoundManager.play('win');
                                            if (refreshPlayerData) refreshPlayerData();
                                            setShowPityModal(false);
                                        } else {
                                            setAdErrorMsg('Reklam hazır değil. Tekrar dene.');
                                        }
                                    } catch {
                                        setAdErrorMsg('Bir hata oluştu.');
                                    } finally {
                                        setIsAdLoading(false);
                                    }
                                }}
                                disabled={isAdLoading}
                            >
                                {isAdLoading 
                                    ? <><Icon name="Loader2" size={16} className="animate-spin" /> Yükleniyor...</> 
                                    : <><Icon name="Video" size={16} /> Reklam İzle <Icon name="ArrowRight" size={16} /> <Icon name="FlaskConical" size={16} /> Ücretsiz Tüp</>}
                            </button>
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setShowPityModal(false)}
                            disabled={isAdLoading}
                        >
                            İstemiyorum
                        </button>
                    </div>
                </div>
            )}

            {/* ===== GAME OVER — Dramatic Stuck Screen ===== */}
            {isStuck && (
                <div className="modal-overlay game-over-overlay">
                    <div className="modal-content game-over-content" onClick={e => e.stopPropagation()}>
                        {/* Dramatic header */}
                        <div className="go-header">
                            <div className="go-skull">
                                <Icon name="Skull" size={48} color="#ff3b30" glow />
                            </div>
                            <h2 className="go-title">GAME OVER</h2>
                            <div className="go-line" />
                            <p className="go-message">Yapabileceğin hamle kalmadı!<br />Çıkmaza girdin.</p>
                        </div>

                        {adErrorMsg && <p className="game-over-error">{adErrorMsg}</p>}

                        <div className="game-over-actions">
                            {/* Option 1: Extra Tube — Rewarded Ad (ödüllü reklam) */}
                            <button
                                className={`go-action-btn go-continue ${isAdLoading ? 'loading' : ''}`}
                                onClick={async () => {
                                    // If player already has extra tubes in inventory, use directly
                                    if (playerData.extraTubeCount > 0) {
                                        useExtraTube();
                                        return;
                                    }
                                    // Otherwise, show REWARDED AD
                                    if (isAdLoading) return;
                                    setIsAdLoading(true);
                                    setAdErrorMsg(null);
                                    try {
                                        const success = await watchAdForExtraTube();
                                        if (success) {
                                            // watchAdForExtraTube already adds the tube to inventory.
                                            // refreshPlayerData is called inside watchAdForExtraTube.
                                            // Now use it — small delay for state propagation
                                            await new Promise(r => setTimeout(r, 150));
                                            useExtraTube();
                                        } else {
                                            setAdErrorMsg("Reklam henüz hazır değil. Lütfen biraz bekleyip tekrar deneyin.");
                                        }
                                    } catch {
                                        setAdErrorMsg("Bir hata oluştu. Tekrar deneyin.");
                                    } finally {
                                        setIsAdLoading(false);
                                    }
                                }}
                                disabled={isAdLoading}
                            >
                                <span className="go-action-icon"><Icon name="FlaskConical" size={24} color="#fff" /></span>
                                <div className="go-action-info">
                                    <strong>Devam Et</strong>
                                    <span>+1 Boş Tüp Ekle</span>
                                </div>
                                <span className="go-action-badge">
                                    {playerData.extraTubeCount > 0
                                        ? <>{playerData.extraTubeCount}x</>
                                        : isAdLoading
                                            ? <Icon name="Loader2" size={16} className="animate-spin" />
                                            : <><Icon name="Video" size={14} /> Ödüllü</>}
                                </span>
                            </button>

                            {/* Option 2: Restart Level — Interstitial Ad (geçiş reklamı) */}
                            <button
                                className={`go-action-btn go-restart ${isAdLoading ? 'loading' : ''}`}
                                onClick={async () => {
                                    if (isAdLoading) return;
                                    setIsAdLoading(true);
                                    setAdErrorMsg(null);
                                    try {
                                        // Show INTERSTITIAL AD before restart (not rewarded)
                                        if (!playerData.adsRemoved) {
                                            const { AdMobService } = await import('../services/AdMobService');
                                            await AdMobService.showInterstitial();
                                        }
                                    } catch {
                                        // Interstitial fail is non-blocking — still restart
                                    } finally {
                                        setIsAdLoading(false);
                                        restartLevel();
                                    }
                                }}
                                disabled={isAdLoading}
                            >
                                <span className="go-action-icon"><Icon name="RotateCcw" size={24} color="#fff" /></span>
                                <div className="go-action-info">
                                    <strong>Baştan Başla</strong>
                                    <span>Seviyeyi sıfırla</span>
                                </div>
                                <span className="go-action-badge">
                                    {isAdLoading
                                        ? <Icon name="Loader2" size={16} className="animate-spin" />
                                        : playerData.adsRemoved ? <Icon name="Check" size={14} /> : <><Icon name="MonitorPlay" size={14} /> Reklam</>}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Undo Purchase Modal */}
            {showUndoModal && (
                <div className="modal-overlay" onClick={() => !isAdLoading && setShowUndoModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="Undo2" size={24} color="#3b82f6" /> {t.undo}</h3>
                        <p>{adErrorMsg || 'Geri alma hakkın bitti!'}</p>

                        <div className="modal-options">
                            <button
                                className={`modal-btn ad-btn-primary ${isAdLoading ? 'loading' : ''}`}
                                onClick={() => handleWatchAd(watchAdForUndo, setShowUndoModal)}
                                disabled={isAdLoading}
                            >
                                {isAdLoading ? <><Icon name="Loader2" size={16} className="animate-spin" /> Yükleniyor...</> : <><Icon name="Video" size={16} /> Reklam İzle (Ücretsiz)</>}
                            </button>

                            <button
                                className="modal-btn coin-btn-secondary"
                                onClick={handleBuyUndo}
                                disabled={playerData.coins < 300 || isAdLoading}
                            >
                                <Icon name="Coins" size={16} color="#FFD700" /> 300 Coin
                            </button>
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setShowUndoModal(false)}
                            disabled={isAdLoading}
                        >
                            {t.cancel}
                        </button>
                    </div>
                </div>
            )}

            {/* Hint Purchase Modal */}
            {showHintModal && (
                <div className="modal-overlay" onClick={() => !isAdLoading && setShowHintModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="Lightbulb" size={24} color="#FFD700" /> {t.hint}</h3>
                        <p>{adErrorMsg || 'İpucu hakkın bitti!'}</p>

                        <div className="modal-options">
                            <button
                                className={`modal-btn ad-btn-primary ${isAdLoading ? 'loading' : ''}`}
                                onClick={() => handleWatchAd(watchAdForHint, setShowHintModal)}
                                disabled={isAdLoading}
                            >
                                {isAdLoading ? <><Icon name="Loader2" size={16} className="animate-spin" /> Yükleniyor...</> : <><Icon name="Video" size={16} /> Reklam İzle (Ücretsiz)</>}
                            </button>

                            <button
                                className="modal-btn coin-btn-secondary"
                                onClick={handleBuyHint}
                                disabled={playerData.coins < 300 || isAdLoading}
                            >
                                <Icon name="Coins" size={16} color="#FFD700" /> 300 Coin
                            </button>
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setShowHintModal(false)}
                            disabled={isAdLoading}
                        >
                            {t.cancel}
                        </button>
                    </div>
                </div>
            )}

            {/* Extra Tube Purchase Modal */}
            {showExtraTubeModal && (
                <div className="modal-overlay" onClick={() => !isAdLoading && setShowExtraTubeModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="FlaskConical" size={24} color="#6C63FF" /> Ekstra Tüp</h3>
                        <p>{adErrorMsg || 'Ekstra tüp hakkın bitti!'}</p>

                        <div className="modal-options">
                            <button
                                className={`modal-btn ad-btn-primary ${isAdLoading ? 'loading' : ''}`}
                                onClick={() => handleWatchAd(watchAdForExtraTube, setShowExtraTubeModal)}
                                disabled={isAdLoading}
                            >
                                {isAdLoading ? <><Icon name="Loader2" size={16} className="animate-spin" /> Yükleniyor...</> : <><Icon name="Video" size={16} /> Reklam İzle (Ücretsiz)</>}
                            </button>

                            <button
                                className="modal-btn coin-btn-secondary"
                                onClick={handleBuyExtraTube}
                                disabled={playerData.coins < 750 || isAdLoading}
                            >
                                <Icon name="Coins" size={16} color="#FFD700" /> 750 Coin
                            </button>
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setShowExtraTubeModal(false)}
                            disabled={isAdLoading}
                        >
                            {t.cancel}
                        </button>
                    </div>
                </div>
            )}

            {/* Skip Purchase Modal */}
            {showSkipModal && (
                <div className="modal-overlay" onClick={() => !isAdLoading && setShowSkipModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="FastForward" size={24} color="#8B5CF6" /> Bölümü Geç</h3>
                        <p>{adErrorMsg || 'Geçiş hakkın bitti!'}</p>

                        <div className="modal-options">
                            <button
                                className={`modal-btn ad-btn-primary ${isAdLoading ? 'loading' : ''}`}
                                onClick={() => handleWatchAd(watchAdForSkip, setShowSkipModal)}
                                disabled={isAdLoading}
                            >
                                {isAdLoading ? <><Icon name="Loader2" size={16} className="animate-spin" /> Yükleniyor...</> : <><Icon name="Video" size={16} /> Reklam İzle (Ücretsiz)</>}
                            </button>

                            <button
                                className="modal-btn coin-btn-secondary"
                                onClick={handleBuySkip}
                                disabled={playerData.coins < 500 || isAdLoading}
                            >
                                <Icon name="Coins" size={16} color="#FFD700" /> 500 Coin
                            </button>
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setShowSkipModal(false)}
                            disabled={isAdLoading}
                        >
                            {t.cancel}
                        </button>
                    </div>
                </div>
            )}

            {/* Restart Modal (for 2nd+ restart) */}
            {showRestartModal && (
                <div className="modal-overlay" onClick={() => setShowRestartModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icon name="RotateCcw" size={24} color="#ef4444" /> {t.restart}</h3>
                        <p>{t.watchAdToRestart}</p>

                        <div className="modal-options">
                            <button
                                className="modal-btn ad-btn"
                                onClick={() => { restartLevel(); setShowRestartModal(false); }}
                            >
                                <Icon name="Video" size={16} /> {t.adRestart.replace('📺 ', '')}
                            </button>
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setShowRestartModal(false)}
                        >
                            {t.cancel}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
