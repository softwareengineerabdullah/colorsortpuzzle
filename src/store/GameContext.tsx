// Game Context - Global state management with all features
import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { GameState, BACKGROUNDS, TUBE_SKINS, Quest, POURING_EFFECTS, POWERUPS, BOOSTERS } from '../game';
import { getLevel, getLevelReward, createGameState, pour, undoMove, isLevelComplete, getHint, ComboManager, Move, hasAvailableMoves, generateFastPlayLevel, generateHardcoreLevel, generateDailyPuzzle, generateTimedLevel } from '../game';
import { StorageService, SaveData, SoundManager, AdMobService } from '../services';
import { Language, translations, Translations } from '../i18n';
import { Capacitor } from '@capacitor/core';

type Screen = 'menu' | 'game' | 'levels' | 'shop' | 'stats' | 'settings' | 'quests' | 'language_select' | 'achievements' | 'leaderboard' | 'wheel' | 'trophyroad' | 'calendar';

interface HintHighlight {
    from: number;
    to: number;
}

interface GameContextType {
    // Navigation
    currentScreen: Screen;
    setScreen: (screen: Screen) => void;

    // Language
    language: Language;
    setLanguage: (lang: Language) => void;
    t: Translations;
    isFirstLaunch: boolean;

    // Player data
    playerData: SaveData;
    refreshPlayerData: () => void;

    // Game state
    currentLevel: number;
    gameState: GameState | null;
    hintHighlight: HintHighlight | null;
    activePours: Array<{ id: string; from: number; to: number; move: Move }>;
    combo: number;

    // Actions
    startLevel: (levelId: number) => void;
    selectTube: (tubeId: number) => void;
    performUndo: () => void;
    showHint: () => void;
    restartLevel: () => void;
    clearHintHighlight: () => void;

    // Victory / Game Over
    isVictory: boolean;
    isStuck: boolean;
    setIsStuck: (stuck: boolean) => void;
    claimVictoryReward: (multiplier?: number) => void;
    usedUndoThisLevel: boolean;
    usedHintThisLevel: boolean;

    // Shop
    purchaseSkin: (skinId: string) => boolean;
    purchaseBackground: (bgId: string) => boolean;
    purchaseEffect: (effectId: string) => boolean; // New
    purchaseBooster: (boosterId: string) => boolean; // New
    purchasePowerup: (powerupId: string) => boolean; // New
    purchaseNoAds: () => Promise<boolean>; // New
    selectSkin: (skinId: string) => void;
    selectBackground: (bgId: string) => void;
    selectEffect: (effectId: string) => void; // New

    // Powerups
    useExtraTube: () => void;

    // Daily reward
    showDailyReward: boolean;
    dailyRewardDay: number;
    claimDailyReward: (coins: number) => void;
    closeDailyReward: () => void;

    // Daily Quests
    dailyQuests: Quest[];
    claimQuestReward: (questId: string) => void;
    claimDailyQuestBonus: () => { type: string, reward: string } | null; // Updated return type

    // Consumables (coin-based)
    buyUndo: () => boolean;
    buyHint: () => boolean;
    buyExtraTube: () => boolean;
    buySkip: () => boolean; // New    // Ad actions
    watchAdForUndo: () => Promise<boolean>;
    watchAdForHint: () => Promise<boolean>;
    watchAdForExtraTube: () => Promise<boolean>;
    watchAdForSkip: () => Promise<boolean>; // New Skip feature

    // Skip
    performSkip: () => void;

    // Restart logic
    restartCount: number;
    canFreeRestart: boolean;

    // Sound
    soundEnabled: boolean;
    toggleSound: () => void;

    // Theme
    currentBackground: string;
    currentSkinColor: string;
    currentPouringEffect: string;

    // Achievements
    claimAchievement: (achievementId: string) => void;

    // Fast Play Mode
    isFastPlayMode: boolean;
    startFastPlay: () => void;

    // Hardcore Mode
    isHardcoreMode: boolean;
    startHardcore: () => void;

    // Daily Puzzle Mode
    isDailyPuzzleMode: boolean;
    startDailyPuzzle: () => void;
    dailyPuzzleCompleted: boolean;

    // Timed Challenge Mode
    isTimedMode: boolean;
    timerSeconds: number;
    isTimeUp: boolean;
    startTimedChallenge: () => void;
    addTimerSeconds: (seconds: number) => void;
}

const GameContext = createContext<GameContextType | null>(null);

// Cost constants — high to encourage ad watching
const UNDO_COST = 300;
const HINT_COST = 300;

export function GameProvider({ children }: { children: ReactNode }) {
    // Core state
    const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
    const [playerData, setPlayerData] = useState<SaveData>(StorageService.getData());
    const [currentLevel, setCurrentLevel] = useState(playerData.currentLevel);
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [isVictory, setIsVictory] = useState(false);
    const [isStuck, setIsStuck] = useState(false);
    const [isFastPlayMode, setIsFastPlayMode] = useState(false);
    const [isHardcoreMode, setIsHardcoreMode] = useState(false);
    const [isDailyPuzzleMode, setIsDailyPuzzleMode] = useState(false);
    const [isTimedMode, setIsTimedMode] = useState(false);
    const [timerSeconds, setTimerSeconds] = useState(60);
    const [isTimeUp, setIsTimeUp] = useState(false);

    // Daily reward state
    const [showDailyReward, setShowDailyReward] = useState(false);
    const [dailyRewardDay, setDailyRewardDay] = useState(1);

    // Hint highlight state
    const [hintHighlight, setHintHighlight] = useState<HintHighlight | null>(null);

    // Track if undo was used this level (for quest)
    const [usedUndoThisLevel, setUsedUndoThisLevel] = useState(false);
    const [usedHintThisLevel, setUsedHintThisLevel] = useState(false);

    // Language
    const [language, setLang] = useState<Language>(playerData.language || 'tr');
    const isFirstLaunch = playerData.language === null;

    // Sound
    const [soundEnabled, setSoundEnabled] = useState(playerData.soundEnabled);

    // Restart count for this level
    const restartCount = playerData.restartCountThisLevel;
    const canFreeRestart = restartCount === 0;

    // Get translations
    const t = translations[language];

    // Pouring animation state - Array to support multiple simultaneous pours
    const [activePours, setActivePours] = useState<Array<{ id: string; from: number; to: number; move: Move }>>([]);
    const [combo, setCombo] = useState(0);

    // Check first launch - show language select
    useEffect(() => {
        if (isFirstLaunch) {
            setCurrentScreen('language_select');
        } else {
            // Check daily reward
            const { canClaim, currentDay } = StorageService.checkDailyReward();
            if (canClaim) {
                setDailyRewardDay(currentDay);
                setShowDailyReward(true);
            }
        }
    }, []);

    const refreshPlayerData = useCallback(() => {
        setPlayerData(StorageService.getData());
    }, []);

    const setScreen = useCallback((screen: Screen) => {
        SoundManager.play('button');
        setCurrentScreen(screen);
    }, []);

    // Language
    const setLanguage = useCallback((lang: Language) => {
        setLang(lang);
        StorageService.setLanguage(lang);
        SoundManager.play('button');

        // If first launch, go to menu and check daily reward
        if (isFirstLaunch) {
            setCurrentScreen('menu');
            const { canClaim, currentDay } = StorageService.checkDailyReward();
            if (canClaim) {
                setDailyRewardDay(currentDay);
                setShowDailyReward(true);
            }
        }
        refreshPlayerData();
    }, [isFirstLaunch, refreshPlayerData]);

    // Sound toggle
    const toggleSound = useCallback(() => {
        const newValue = !soundEnabled;
        setSoundEnabled(newValue);
        StorageService.setSoundEnabled(newValue);
        SoundManager.setEnabled(newValue);
        if (newValue) SoundManager.play('button');
    }, [soundEnabled]);

    // Start level
    const startLevel = useCallback((levelId: number) => {
        const level = getLevel(levelId);
        if (!level) return;

        setCurrentLevel(levelId);
        setGameState(createGameState(level.tubes));
        setIsVictory(false);
        setIsStuck(false);
        setIsFastPlayMode(false);
        setIsHardcoreMode(false);
        setIsDailyPuzzleMode(false);
        setIsTimedMode(false);
        setIsTimeUp(false);
        setHintHighlight(null);
        setUsedUndoThisLevel(false);
        setUsedHintThisLevel(false);
        StorageService.resetRestartCount();
        ComboManager.resetCombo();
        setCombo(0);
        refreshPlayerData();
        setCurrentScreen('game');
        SoundManager.play('button');
    }, [refreshPlayerData]);

    // Start Fast Play Mode
    const startFastPlay = useCallback(() => {
        // Fast play difficulty scales slightly with the win streak
        const level = generateFastPlayLevel(playerData.fastPlayStreak || 0);
        setGameState(createGameState(level.tubes));
        setIsVictory(false);
        setIsStuck(false);
        setIsFastPlayMode(true);
        setHintHighlight(null);
        setUsedUndoThisLevel(false);
        setUsedHintThisLevel(false);
        StorageService.resetRestartCount();
        ComboManager.resetCombo();
        setCombo(0);
        refreshPlayerData();
        setCurrentScreen('game');
        SoundManager.play('button');
    }, [playerData.fastPlayStreak, refreshPlayerData]);

    // Start Hardcore Mode
    const startHardcore = useCallback(() => {
        const level = generateHardcoreLevel();
        setGameState(createGameState(level.tubes));
        setIsVictory(false);
        setIsStuck(false);
        setIsFastPlayMode(false);
        setIsHardcoreMode(true);
        setHintHighlight(null);
        setUsedUndoThisLevel(false);
        setUsedHintThisLevel(false);
        StorageService.resetRestartCount();
        ComboManager.resetCombo();
        setCombo(0);
        refreshPlayerData();
        setCurrentScreen('game');
        SoundManager.play('button');
    }, [refreshPlayerData]);

    // Start Daily Puzzle Mode
    const startDailyPuzzle = useCallback(() => {
        const level = generateDailyPuzzle();
        setGameState(createGameState(level.tubes));
        setIsVictory(false);
        setIsStuck(false);
        setIsFastPlayMode(false);
        setIsHardcoreMode(false);
        setIsDailyPuzzleMode(true);
        setIsTimedMode(false);
        setIsTimeUp(false);
        setHintHighlight(null);
        setUsedUndoThisLevel(false);
        setUsedHintThisLevel(false);
        StorageService.resetRestartCount();
        ComboManager.resetCombo();
        setCombo(0);
        refreshPlayerData();
        setCurrentScreen('game');
        SoundManager.play('button');
    }, [refreshPlayerData]);

    // Start Timed Challenge Mode
    const startTimedChallenge = useCallback(() => {
        const level = generateTimedLevel();
        setGameState(createGameState(level.tubes));
        setIsVictory(false);
        setIsStuck(false);
        setIsFastPlayMode(false);
        setIsHardcoreMode(false);
        setIsDailyPuzzleMode(false);
        setIsTimedMode(true);
        setIsTimeUp(false);
        setTimerSeconds(60);
        setHintHighlight(null);
        setUsedUndoThisLevel(false);
        setUsedHintThisLevel(false);
        StorageService.resetRestartCount();
        ComboManager.resetCombo();
        setCombo(0);
        refreshPlayerData();
        setCurrentScreen('game');
        SoundManager.play('button');
    }, [refreshPlayerData]);

    // Add seconds to timer (after rewarded ad)
    const addTimerSeconds = useCallback((seconds: number) => {
        setTimerSeconds(prev => prev + seconds);
        setIsTimeUp(false);
    }, []);

    // Timer countdown effect for Timed Mode
    useEffect(() => {
        if (!isTimedMode || isVictory || isTimeUp) return;

        const interval = setInterval(() => {
            setTimerSeconds(prev => {
                if (prev <= 1) {
                    setIsTimeUp(true);
                    clearInterval(interval);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isTimedMode, isVictory, isTimeUp]);

    // Select tube
    const selectTube = useCallback((tubeId: number) => {
        if (!gameState || isVictory) return;

        // Block interaction ONLY if this specific tube is currently animating (source OR target)
        const isTubeAnimating = activePours.some(pour => pour.from === tubeId || pour.to === tubeId);
        if (isTubeAnimating) return;

        // Clear hint highlight on any interaction
        if (hintHighlight) {
            setHintHighlight(null);
        }

        if (gameState.selectedTubeId === null) {
            // First selection
            SoundManager.play('select');
            setGameState(prev => prev ? { ...prev, selectedTubeId: tubeId } : null);
        } else if (gameState.selectedTubeId === tubeId) {
            // Deselect
            SoundManager.play('deselect');
            setGameState(prev => prev ? { ...prev, selectedTubeId: null } : null);
        } else {
            // Try to pour
            const fromId = gameState.selectedTubeId;
            const result = pour(gameState.tubes, fromId, tubeId);

            if (result) {
                // VALID POUR - Generate unique pour ID and Trigger Animation
                const pourId = `pour-${Date.now()}-${fromId}-${tubeId}`;
                setActivePours(prev => [...prev, { id: pourId, from: fromId, to: tubeId, move: result.move }]);
                SoundManager.play('pour');

                // Immediately clear the selected tube so the user can select another tube concurrently
                setGameState(prev => prev ? { ...prev, selectedTubeId: null } : null);

                // Wait for animation to finish (e.g. 600ms) before updating state
                setTimeout(() => {
                    SoundManager.vibrate(30);

                    // Remove the unused `newState` which was clearing `selectedTubeId: null`

                    setGameState(prev => {
                        if (!prev) return null;
                        // To avoid racing conditions when multiple animations resolve, 
                        // we calculate the actual pour logic at RESOLUTION time against the *latest* state.
                        // However, we already showed the animation based on `result`. 
                        // Assuming pours are disjoint (checked by isTubeAnimating), applying `result.tubes` directly would overwrite independent parallel pours!
                        // Instead, we just replace the two specific tubes involved in the pour in the prev state list.

                        const newTubes = prev.tubes.map(tube => {
                            const updatedTube = result.tubes.find(t => t.id === tube.id);
                            // Only update the two tubes involved in this specific pour
                            if (tube.id === fromId || tube.id === tubeId) {
                                return updatedTube || tube;
                            }
                            return tube;
                        });

                        return {
                            ...prev,
                            tubes: newTubes,
                            moves: [...prev.moves, result.move],
                            moveCount: prev.moveCount + 1,
                            isComplete: isLevelComplete(newTubes),
                            selectedTubeId: prev.selectedTubeId // DO NOT set to null here, user might have selected a new tube concurrently!
                        };
                    });

                    setActivePours(prevPours => prevPours.filter(p => p.id !== pourId)); // Animation done

                    // Report move to ComboManager
                    const { combo: newCombo, isNew } = ComboManager.reportMove();
                    setCombo(newCombo);

                    // Clear combo after timeout visually
                    if (isNew) {
                        setTimeout(() => setCombo(0), 2500);
                    }

                    // Update stats
                    StorageService.updateData({
                        totalMoves: playerData.totalMoves + 1
                    });

                    // Check victory (using isLevelComplete logic freshly since we used functional updates)
                    setGameState(latestState => {
                        if (latestState?.isComplete) {
                            setTimeout(() => { // Small delay after pour finishes for victory
                                SoundManager.play('win');
                                SoundManager.vibrate([50, 100, 50, 100, 100]);

                                // Only track level progression in normal mode
                                if (!isFastPlayMode && !isHardcoreMode && !isDailyPuzzleMode && !isTimedMode) {
                                    StorageService.completeLevel(currentLevel, usedUndoThisLevel);
                                }

                                refreshPlayerData();
                                setIsVictory(true);
                            }, 200);
                        }
                        return latestState;
                    });
                }, 400); // 400ms — faster pour cycle
            } else {
                // Invalid pour - try selecting the new tube instead
                SoundManager.play('error');
                setGameState(prev => prev ? { ...prev, selectedTubeId: tubeId } : null);
            }
        }
    }, [gameState, isVictory, hintHighlight, playerData.totalMoves, activePours, usedUndoThisLevel, currentLevel, isFastPlayMode, isHardcoreMode, isDailyPuzzleMode, isTimedMode]);

    // Perform undo (uses consumable)
    const performUndo = useCallback(() => {
        if (!gameState || gameState.moves.length === 0) return;

        // eslint-disable-next-line react-hooks/rules-of-hooks
        if (StorageService.useUndo()) {
            const lastMove = gameState.moves[gameState.moves.length - 1];
            const newTubes = undoMove(gameState.tubes, lastMove);

            setGameState({
                ...gameState,
                tubes: newTubes,
                moves: gameState.moves.slice(0, -1),
                moveCount: gameState.moveCount - 1,
                selectedTubeId: null
            });
            setIsStuck(false);

            setUsedUndoThisLevel(true);
            SoundManager.play('button');
            refreshPlayerData();
        }
    }, [gameState, refreshPlayerData]);

    // Show hint (uses consumable)
    const showHint = useCallback(() => {
        if (!gameState) return;

        // 1. Check if a move is available FIRST
        const hint = getHint(gameState.tubes, gameState.moves);

        if (!hint) {
            // No moves available - Don't consume hint
            // Ideally show a toast or shake effect here
            console.log("No moves available for hint");
            return;
        }

        // 2. Consume hint only if successful
        // eslint-disable-next-line react-hooks/rules-of-hooks
        if (StorageService.useHint()) {
            setHintHighlight(hint);
            SoundManager.play('coin');
            // Auto-clear after 3 seconds
            setTimeout(() => {
                setHintHighlight(null);
            }, 3000);
            setUsedHintThisLevel(true);
            refreshPlayerData();
        }
    }, [gameState, refreshPlayerData]);

    // Perform Skip (uses consumable)
    const performSkip = useCallback(() => {
        if (!gameState || isVictory) return;

        // eslint-disable-next-line react-hooks/rules-of-hooks
        if (StorageService.useSkip()) {
            // Trigger victory directly
            SoundManager.play('win');
            SoundManager.vibrate([50, 100, 50, 100, 100]);

            // Note: Skipping a level probably shouldn't trigger the "usedUndo" or "usedHint" penalties directly, 
            // but for safety, we flag them to false so the user just gets base level coins if you want, 
            // or we could skip giving the perfect bonus. Let's not give the perfect bonus for skipped levels.
            StorageService.completeLevel(currentLevel, true);

            refreshPlayerData();
            setIsVictory(true);
        }
    }, [gameState, isVictory, currentLevel, refreshPlayerData]);

    const clearHintHighlight = useCallback(() => {
        setHintHighlight(null);
    }, []);

    // Detect if game is stuck (Deadlock detection)
    // IMPORTANT: We use a SIMPLE check here — just "are there any valid pours?"
    // We do NOT run BFS because level generation guarantees solvability.
    // The game only declares "stuck" when there are literally ZERO valid moves.
    useEffect(() => {
        if (!gameState || isVictory || isStuck || gameState.isComplete) return;
        // Don't check while pours are animating
        if (activePours.length > 0) return;
        // Don't check stuck state until player has made at least 3 moves
        // This prevents any false game-over triggers at level start
        if (gameState.moveCount < 3) return;

        // Add a delay so it doesn't pop up suddenly and jar the user
        const checkStuckTimer = setTimeout(() => {
            // Re-verify state conditions inside timeout
            setGameState(currentState => {
                if (currentState && !currentState.isComplete && currentState.moveCount >= 3 && !hasAvailableMoves(currentState.tubes)) {
                    setIsStuck(true);
                }
                return currentState;
            });
        }, 2000);

        return () => clearTimeout(checkStuckTimer);
    }, [gameState?.tubes, gameState?.moveCount, isVictory, isStuck, activePours.length]);


    // Initialize AdMob
    useEffect(() => {
        const initAdMob = async () => {
            if (Capacitor.isNativePlatform()) {
                await AdMobService.initialize();
                if (!playerData.adsRemoved) {
                    AdMobService.showBanner();
                }
            }
        };
        initAdMob();

        return () => {
            if (Capacitor.isNativePlatform()) {
                AdMobService.hideBanner();
            }
        };
    }, [playerData.adsRemoved]);

    // Initialize Notifications
    useEffect(() => {
        const initNotifications = async () => {
            if (playerData.notificationsEnabled) {
                const { NotificationService } = await import('../services/NotificationService');
                const ok = await NotificationService.init();
                if (ok) {
                    await NotificationService.scheduleRetentionNotifications(language || 'tr');
                }
            }
        };
        initNotifications();
    }, []);

    // Purchase "No Ads"
    const purchaseNoAds = useCallback(async () => {
        try {
            // Import dynamically or use direct if available. 
            // Better to standard import if possible, but let's assume dynamic for now as requested before.
            const { IAPService } = await import('../services/IAPService');
            const result = await IAPService.purchase('remove_ads');
            if (result.success) {
                StorageService.setAdsRemoved();
                refreshPlayerData();
                AdMobService.hideBanner(); // Hide immediately
                SoundManager.play('win');
                return true;
            }
        } catch (error) {
            console.error('Purchase failed:', error);
        }
        return false;
    }, [refreshPlayerData]);

    // Restart level
    const restartLevel = useCallback(() => {
        const restartNum = StorageService.incrementRestart();
        refreshPlayerData();

        // Restart logic with Ad Check
        // Show ad every 2 restarts
        if (restartNum > 0 && restartNum % 2 === 0 && !playerData.adsRemoved) {
            AdMobService.showInterstitial();
        }

        // Broken Streak Penalty
        if (isFastPlayMode) {
            StorageService.updateData({ fastPlayStreak: 0 });
            refreshPlayerData();
        } else {
            // Only reset normal streak if it's not the first restart (to give a tiny bit of grace, or just reset immediately)
            StorageService.updateData({ normalWinStreak: 0 });
            refreshPlayerData();
        }

        const level = isFastPlayMode ? generateFastPlayLevel(0) 
            : isHardcoreMode ? generateHardcoreLevel() 
            : isDailyPuzzleMode ? generateDailyPuzzle()
            : isTimedMode ? generateTimedLevel()
            : getLevel(currentLevel);
        if (level) {
            setGameState(createGameState(level.tubes));
            setIsVictory(false);
            setIsStuck(false);
            setHintHighlight(null);
            if (isTimedMode) {
                setTimerSeconds(60);
                setIsTimeUp(false);
            }
            SoundManager.play('button');
        }
    }, [currentLevel, isFastPlayMode, isHardcoreMode, isDailyPuzzleMode, isTimedMode, playerData.adsRemoved, refreshPlayerData]);

    // Victory reward - coins + bonuses
    const claimVictoryReward = useCallback((multiplier: number = 1) => {
        let totalReward = 0;

        if (isDailyPuzzleMode) {
            // Daily Puzzle Reward: 30 coins base
            totalReward = Math.floor(30 * multiplier);
            StorageService.updateData({ dailyPuzzleCompletedDate: new Date().toDateString() });
            StorageService.updateQuestProgress('complete_levels', 1);
        } else if (isTimedMode) {
            // Timed Challenge Reward: bonus based on remaining time
            const timeBonus = Math.floor(timerSeconds * 0.5); // 0.5 coins per remaining second
            totalReward = Math.floor((15 + timeBonus) * multiplier);
            // Update high score
            const newPlays = (playerData.timedChallengePlaysToday || 0) + 1;
            const bestScore = Math.max(playerData.timedChallengeHighScore || 0, totalReward);
            StorageService.updateData({ timedChallengeHighScore: bestScore, timedChallengePlaysToday: newPlays });
            StorageService.updateQuestProgress('complete_levels', 1);
        } else if (isFastPlayMode) {
            // Fast Play Rewards
            const newStreak = (playerData.fastPlayStreak || 0) + 1;
            const bestStreak = Math.max(newStreak, playerData.bestFastPlayStreak || 0);
            StorageService.updateData({ fastPlayStreak: newStreak, bestFastPlayStreak: bestStreak });

            // Multiplier based on streak (e.g. 1.0x, 1.2x, 1.5x up to 2.0x max)
            const streakMultiplier = Math.min(2.0, 1 + (newStreak - 1) * 0.1);
            const baseReward = 10; // Base fast play reward (nerfed)

            totalReward = Math.floor(baseReward * streakMultiplier * multiplier);

            // Daily Target Logic
            const newPlaysToday = (playerData.fastPlaysToday || 0) + 1;
            StorageService.updateData({ fastPlaysToday: newPlaysToday });

            if (newPlaysToday === 3) {
                // Daily Target Bonus (nerfed)
                totalReward += 50;
                // We'll let the UI handle the visualization, but the coin drop happens now.
            }
        } else {
            // Standard Level Rewards
            const reward = getLevelReward(currentLevel);
            totalReward = reward;
            if (!usedUndoThisLevel) totalReward += 3;
            if (!usedHintThisLevel) totalReward += 3;
            totalReward *= multiplier;

            // Update Normal Win Streak
            const newStreak = (playerData.normalWinStreak || 0) + 1;
            StorageService.updateData({ normalWinStreak: newStreak });

            // Win Streak: no more free tubes (removed to encourage ad watching)
        }

        StorageService.addCoins(totalReward);
        refreshPlayerData();
        SoundManager.play('coin');

        // Add trophies for every victory
        const currentTrophies = playerData.trophies || 0;
        StorageService.updateData({ trophies: currentTrophies + 10 });
        refreshPlayerData();

        // Show interstitial ad every 2 levels IF multiplier is 1 (normal claim) or on Fast Play
        if (multiplier === 1 && !playerData.adsRemoved) {
            if (isFastPlayMode || currentLevel % 2 === 0) {
                AdMobService.showInterstitial();
            }
        }
    }, [currentLevel, playerData.adsRemoved, playerData.fastPlayStreak, playerData.fastPlaysToday, playerData.normalWinStreak, playerData.trophies, playerData.timedChallengeHighScore, playerData.timedChallengePlaysToday, usedUndoThisLevel, usedHintThisLevel, isFastPlayMode, isDailyPuzzleMode, isTimedMode, timerSeconds, refreshPlayerData]);


    // Buy undo with coins
    const buyUndo = useCallback(() => {
        if (StorageService.spendCoins(UNDO_COST)) {
            StorageService.addUndo(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    // Buy hint with coins
    const buyHint = useCallback(() => {
        if (StorageService.spendCoins(HINT_COST)) {
            StorageService.addHint(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    // Buy skip with coins (high cost to encourage ads)
    const buySkip = useCallback(() => {
        if (StorageService.spendCoins(500)) {
            StorageService.addSkip(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    // Watch ad for undo
    const watchAdForUndo = useCallback(async (): Promise<boolean> => {
        const result = await AdMobService.showRewardVideo();
        if (result) {
            StorageService.addUndo(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    // Watch ad for hint
    const watchAdForHint = useCallback(async (): Promise<boolean> => {
        const result = await AdMobService.showRewardVideo();
        if (result) {
            StorageService.addHint(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    // Watch ad for skip
    const watchAdForSkip = useCallback(async (): Promise<boolean> => {
        const result = await AdMobService.showRewardVideo();
        if (result) {
            StorageService.addSkip(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    // Shop functions
    const purchaseSkin = useCallback((skinId: string) => {
        const skin = TUBE_SKINS.find(s => s.id === skinId);
        if (!skin) return false;

        if (StorageService.spendCoins(skin.price)) {
            StorageService.unlockSkin(skinId);
            StorageService.updateQuestProgress('buy_skin', 1, skinId);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    const purchaseBackground = useCallback((bgId: string) => {
        const bg = BACKGROUNDS.find(b => b.id === bgId);
        if (!bg) return false;

        if (StorageService.spendCoins(bg.price)) {
            StorageService.unlockBackground(bgId);
            StorageService.updateQuestProgress('buy_background', 1, bgId);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    const selectSkin = useCallback((skinId: string) => {
        StorageService.updateData({ selectedTubeSkin: skinId });
        refreshPlayerData();
        SoundManager.play('button');
    }, [refreshPlayerData]);

    const selectBackground = useCallback((bgId: string) => {
        StorageService.updateData({ selectedBackground: bgId });
        refreshPlayerData();
        SoundManager.play('button');
    }, [refreshPlayerData]);

    const selectEffect = useCallback((effectId: string) => {
        StorageService.updateData({ selectedPouringEffect: effectId });
        refreshPlayerData();
        SoundManager.play('button');
    }, [refreshPlayerData]);

    const purchaseEffect = useCallback((effectId: string) => {
        const effect = POURING_EFFECTS.find(e => e.id === effectId);
        if (!effect) return false;

        if (StorageService.spendCoins(effect.price)) {
            StorageService.unlockPouringEffect(effectId);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    const purchasePowerup = useCallback((powerupId: string) => {
        const item = POWERUPS.find(p => p.id === powerupId);
        if (!item) return false;

        if (StorageService.spendCoins(item.price)) {
            if (powerupId === 'extra_tube') StorageService.addExtraTube(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    const purchaseBooster = useCallback((boosterId: string) => {
        const item = BOOSTERS.find(b => b.id === boosterId);
        if (!item) return false;

        if (StorageService.spendCoins(item.price)) {
            if (item.id === 'starter_pack') {
                StorageService.addUndo(3);
                StorageService.addHint(3);
            } else if (item.id === 'mega_pack') {
                StorageService.addUndo(10);
                StorageService.addHint(10);
                StorageService.addSkip(2); // Match new mega pack definition
            } else if (item.effectType === 'undo') {
                StorageService.addUndo(item.amount || 1);
            } else if (item.effectType === 'hint') {
                StorageService.addHint(item.amount || 1);
            } else if (item.effectType === 'skip') {
                StorageService.addSkip(item.amount || 1);
            }
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    const useExtraTube = useCallback(() => {
        if (!gameState || isVictory) return;

        if (gameState.tubes.length >= 20) return;

        // eslint-disable-next-line react-hooks/rules-of-hooks
        if (StorageService.useExtraTube()) {
            const nextId = Math.max(...gameState.tubes.map(t => t.id)) + 1;
            const newTube = {
                id: nextId,
                capacity: 4,
                layers: [null, null, null, null]
            };

            setGameState({
                ...gameState,
                tubes: [...gameState.tubes, newTube]
            });
            setIsStuck(false);

            refreshPlayerData();
            SoundManager.play('pop');
        }
    }, [gameState, isVictory, refreshPlayerData]);

    const buyExtraTube = useCallback(() => {
        if (StorageService.spendCoins(750)) {
            StorageService.addExtraTube(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    const watchAdForExtraTube = useCallback(async (): Promise<boolean> => {
        const result = await AdMobService.showRewardVideo();
        if (result) {
            StorageService.addExtraTube(1);
            refreshPlayerData();
            SoundManager.play('coin');
            return true;
        }
        return false;
    }, [refreshPlayerData]);

    const claimDailyReward = useCallback((coins: number) => {
        StorageService.addCoins(coins);
        StorageService.claimDailyReward(dailyRewardDay);
        refreshPlayerData();
        setShowDailyReward(false);
        SoundManager.play('coin');
    }, [dailyRewardDay, refreshPlayerData]);

    const closeDailyReward = useCallback(() => {
        setShowDailyReward(false);
    }, []);

    const claimQuestReward = useCallback((questId: string) => {
        StorageService.claimQuestReward(questId);
        refreshPlayerData();
        SoundManager.play('coin');
    }, [refreshPlayerData]);

    const claimDailyQuestBonus = useCallback(() => {
        const result = StorageService.claimDailyQuestBonus();
        if (result) {
            refreshPlayerData();
            SoundManager.play('win');
            return result;
        }
        return null;
    }, [refreshPlayerData]);

    const claimAchievement = useCallback(async (achievementId: string) => {
        const achievements = playerData.claimedAchievements || [];
        if (!achievements.includes(achievementId)) {
            const { ACHIEVEMENTS } = await import('../game/Achievements');
            const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
            if (achievement) {
                StorageService.addCoins(achievement.reward);
            }

            StorageService.updateData({
                claimedAchievements: [...achievements, achievementId]
            });
            refreshPlayerData();
            SoundManager.play('coin');
        }
    }, [playerData.claimedAchievements, refreshPlayerData]);

    // DYNAMIC BACKGROUND SYSTEM: Her 5 bölümde bir değişir (kullanıcı 'default' bıraktıysa)
    let dynamicBgId = playerData.selectedBackground;

    if (dynamicBgId === 'default' && !isFastPlayMode && !isHardcoreMode) {
        // Her 5 bölümde bir yeni bir tema (loop)
        // BACKGROUNDS arrayinden 0. index (default) haricindeki premium temaları döndür
        const availableThemes = BACKGROUNDS.filter(b => b.id !== 'default');
        
        if (availableThemes.length > 0) {
            // Level 1-5 -> index 0
            // Level 6-10 -> index 1 vb.
            const themeIndex = Math.floor((currentLevel - 1) / 5) % availableThemes.length;
            dynamicBgId = availableThemes[themeIndex].id;
        }
    }

    const currentBackground = BACKGROUNDS.find(b => b.id === dynamicBgId)?.gradient || BACKGROUNDS[0].gradient;
    const currentSkinColor = TUBE_SKINS.find(s => s.id === playerData.selectedTubeSkin)?.color || TUBE_SKINS[0].color;

    return (
        <GameContext.Provider value={{
            currentScreen,
            setScreen,
            language,
            setLanguage,
            t,
            isFirstLaunch,
            playerData,
            refreshPlayerData,
            currentLevel,
            gameState,
            hintHighlight,
            activePours,
            combo,
            startLevel,
            selectTube,
            performUndo,
            showHint,
            performSkip,
            restartLevel,
            clearHintHighlight,
            isVictory,
            isStuck,
            setIsStuck,
            claimVictoryReward,
            usedUndoThisLevel,
            usedHintThisLevel,
            purchaseSkin,
            purchaseBackground,
            selectSkin,
            selectBackground,
            showDailyReward,
            dailyRewardDay,
            claimDailyReward,
            closeDailyReward,
            dailyQuests: playerData.dailyQuests,
            claimQuestReward,
            claimDailyQuestBonus,
            buyUndo,
            buyHint,
            buyExtraTube,
            buySkip,
            watchAdForUndo,
            watchAdForHint,
            watchAdForExtraTube,
            watchAdForSkip,
            restartCount,
            canFreeRestart,
            soundEnabled,
            toggleSound,
            currentBackground,
            currentSkinColor,
            claimAchievement,
            currentPouringEffect: playerData.selectedPouringEffect || 'default',
            purchaseEffect,
            purchaseBooster,
            purchasePowerup,
            purchaseNoAds,
            selectEffect,
            useExtraTube,
            isFastPlayMode,
            startFastPlay,
            isHardcoreMode,
            startHardcore,
            isDailyPuzzleMode,
            startDailyPuzzle,
            dailyPuzzleCompleted: playerData.dailyPuzzleCompletedDate === new Date().toDateString(),
            isTimedMode,
            timerSeconds,
            isTimeUp,
            startTimedChallenge,
            addTimerSeconds,
        }}>
            {children}
        </GameContext.Provider>
    );
}

export function useGame() {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within GameProvider');
    }
    return context;
}

