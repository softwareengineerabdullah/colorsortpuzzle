// Level Select Screen - Chapter-based with pagination
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useGame } from '../store';
import { getLevelMeta } from '../game';
import { Icon } from '../components/Icon';
import './LevelSelect.css';

// Chapter themes - every 50 levels
const CHAPTER_THEMES = [
    { name: 'Başlangıç', icon: 'Leaf', color: '#4ade80' },
    { name: 'Keşif', icon: 'Search', color: '#60a5fa' },
    { name: 'Meydan Okuma', icon: 'Zap', color: '#a78bfa' },
    { name: 'Ustalaşma', icon: 'Flame', color: '#f59e0b' },
    { name: 'Efsane', icon: 'Gem', color: '#ec4899' },
    { name: 'Şampiyon', icon: 'Trophy', color: '#fbbf24' },
    { name: 'Titan', icon: 'Star', color: '#f97316' },
    { name: 'Mitoloji', icon: 'Ghost', color: '#ef4444' }, // Or Dragon if you used a custom icon, Ghost/Swords is a good fallback
    { name: 'Galaksi', icon: 'Sparkles', color: '#8b5cf6' },
    { name: 'Tanrısal', icon: 'Crown', color: '#fcd34d' },
];


function getChapterIndex(level: number) {
    return Math.floor((level - 1) / 50);
}

const LEVELS_PER_CHAPTER = 50;
const TOTAL_LEVELS = 5000;
const TOTAL_CHAPTERS = Math.ceil(TOTAL_LEVELS / LEVELS_PER_CHAPTER);

export function LevelSelect() {
    const { setScreen, startLevel, playerData } = useGame();
    const scrollRef = useRef<HTMLDivElement>(null);

    // Start at the chapter that contains the current level
    const currentChapterIdx = getChapterIndex(playerData.currentLevel);
    const [activeChapter, setActiveChapter] = useState(currentChapterIdx);

    // Chapter data
    const chapterStart = activeChapter * LEVELS_PER_CHAPTER + 1;
    const chapterEnd = Math.min(chapterStart + LEVELS_PER_CHAPTER - 1, TOTAL_LEVELS);
    const chapterTheme = CHAPTER_THEMES[activeChapter % CHAPTER_THEMES.length];
    const chapterLevels = useMemo(
        () => Array.from({ length: chapterEnd - chapterStart + 1 }, (_, i) => chapterStart + i),
        [chapterStart, chapterEnd]
    );

    // Stats for current chapter
    const completedInChapter = chapterLevels.filter(l => playerData.completedLevels.includes(l)).length;

    // Scroll to top when chapter changes
    useEffect(() => {
        scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeChapter]);

    const prevChapter = () => setActiveChapter(Math.max(0, activeChapter - 1));
    const nextChapter = () => setActiveChapter(Math.min(TOTAL_CHAPTERS - 1, activeChapter + 1));
    const goToCurrentLevel = () => setActiveChapter(currentChapterIdx);

    return (
        <div className="level-select-screen">
            {/* Header */}
            <header className="ls-header">
                <button className="ls-back" onClick={() => setScreen('menu')}><span className="icon"><Icon name="ArrowLeft" size={20} /></span></button>
                <h1 className="ls-title">Leveller</h1>
                <div className="ls-coins" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Icon name="Coins" size={16} color="#FFD700" glow /> {playerData.coins}</div>
            </header>

            {/* Chapter Navigator */}
            <div className="chapter-nav">
                <button className="chapter-arrow" onClick={prevChapter} disabled={activeChapter === 0}><Icon name="ChevronLeft" size={24} /></button>
                <div className="chapter-info">
                    <span className="chapter-emoji"><Icon name={chapterTheme.icon as any} size={28} /></span>
                    <div className="chapter-text">
                        <span className="chapter-name" style={{ color: chapterTheme.color }}>
                            {chapterTheme.name}
                        </span>
                        <span className="chapter-range">{chapterStart}–{chapterEnd}</span>
                    </div>
                </div>
                <button className="chapter-arrow" onClick={nextChapter} disabled={activeChapter === TOTAL_CHAPTERS - 1}><Icon name="ChevronRight" size={24} /></button>
            </div>

            {/* Chapter Progress */}
            <div className="chapter-progress">
                <div className="cp-bar">
                    <div
                        className="cp-fill"
                        style={{
                            width: `${(completedInChapter / LEVELS_PER_CHAPTER) * 100}%`,
                            background: `linear-gradient(90deg, ${chapterTheme.color}, ${chapterTheme.color}88)`
                        }}
                    />
                </div>
                <span className="cp-text">{completedInChapter}/{LEVELS_PER_CHAPTER}</span>
                {activeChapter !== currentChapterIdx && (
                    <button className="cp-jump" onClick={goToCurrentLevel} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Icon name="MapPin" size={16} color="#ef4444" /> Level {playerData.currentLevel}
                    </button>
                )}
            </div>

            {/* Level Grid */}
            <div className="ls-scroll" ref={scrollRef}>
                <div className="ls-grid">
                    {chapterLevels.map(level => {
                        const isCompleted = playerData.completedLevels.includes(level);
                        const isUnlocked = level <= playerData.highestLevel;
                        const isCurrent = level === playerData.currentLevel;
                        const meta = getLevelMeta(level);

                        let extraClass = '';
                        if (meta.isBoss) extraClass = 'boss';
                        else if (meta.isRelief) extraClass = 'relief';

                        return (
                            <button
                                key={level}
                                className={`ls-btn ${isCompleted ? 'done' : ''} ${isCurrent ? 'current' : ''} ${!isUnlocked ? 'locked' : ''} ${extraClass}`}
                                onClick={() => isUnlocked && startLevel(level)}
                                disabled={!isUnlocked}
                                style={isCurrent ? { '--glow': chapterTheme.color } as React.CSSProperties : undefined}
                            >
                                <span className="ls-num">{level}</span>
                                {isCompleted && <span className="ls-star"><Icon name="Star" size={12} color="#f59e0b" fill="#f59e0b" /></span>}
                                {!isUnlocked && <span className="ls-lock"><Icon name="Lock" size={16} /></span>}
                                {meta.isBoss && isUnlocked && !isCompleted && <span className="ls-badge"><Icon name="Crown" size={16} color="#f59e0b" /></span>}
                                {meta.isRelief && isUnlocked && !isCompleted && <span className="ls-badge"><Icon name="Leaf" size={16} color="#4ade80" /></span>}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
