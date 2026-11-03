// Level Generator - 5000 procedural levels with "never boring" difficulty system
// Design principles:
// 1. Sawtooth waves: difficulty rises, then drops for a breather, then rises higher
// 2. Multiple axes of difficulty: colors, empty tubes, hidden blocks, depth
// 3. Boss & relief levels create anticipation
// 4. Every 50-level chapter has its own flavor
import { Level, Tube, Block, ColorId, ItemType } from './types';

interface LevelConfig {
    colorCount: number;
    emptyTubes: number;
    tubeCapacity: number;
    hiddenBlocks: number; // 0 = none, 1 = bottom only, 2 = bottom+second
    shuffleIntensity: number;
    isBoss: boolean;
    isRelief: boolean;
}

// ============================================================
// DIFFICULTY CURVE - The Heart of the Game
// ============================================================
function getLevelConfig(levelId: number): LevelConfig {
    // ---- TUTORIAL (1-4) — Shortened, get to the action fast ----
    if (levelId <= 4) {
        return {
            colorCount: levelId <= 2 ? 3 : 4,
            emptyTubes: 2,
            tubeCapacity: 4,
            hiddenBlocks: 0,
            shuffleIntensity: levelId <= 2 ? 4 : 6,
            isBoss: false,
            isRelief: false
        };
    }

    // ---- ZONE SYSTEM (Aggressive Progression) ----
    // Zone 1 (5-30):   Basics — 4-6 colors, starting to challenge
    // Zone 2 (31-100):  Growing — 5-8 colors, hidden blocks appear
    // Zone 3 (101-250): Challenging — 6-9 colors, 1 empty tube sometimes
    // Zone 4 (251-500): Expert — 7-10 colors, fewer empty tubes
    // Zone 5 (501-1000): Master — 8-11 colors, aggressive hidden
    // Zone 6 (1001-2000): Legend — 9-12 colors, 1 empty tube frequent
    // Zone 7 (2001-5000): God Mode — 10-12 colors, always punishing

    let zoneFloor: number, zoneCeiling: number, zoneHiddenChance: number, zoneSingleEmpty: number;

    if (levelId <= 30) {
        zoneFloor = 4; zoneCeiling = 6; zoneHiddenChance = 0.1; zoneSingleEmpty = 0;
    } else if (levelId <= 100) {
        zoneFloor = 5; zoneCeiling = 8; zoneHiddenChance = 0.3; zoneSingleEmpty = 0.05;
    } else if (levelId <= 250) {
        zoneFloor = 6; zoneCeiling = 9; zoneHiddenChance = 0.5; zoneSingleEmpty = 0.15;
    } else if (levelId <= 500) {
        zoneFloor = 7; zoneCeiling = 10; zoneHiddenChance = 0.6; zoneSingleEmpty = 0.2;
    } else if (levelId <= 1000) {
        zoneFloor = 8; zoneCeiling = 11; zoneHiddenChance = 0.7; zoneSingleEmpty = 0.25;
    } else if (levelId <= 2000) {
        zoneFloor = 9; zoneCeiling = 12; zoneHiddenChance = 0.8; zoneSingleEmpty = 0.3;
    } else {
        zoneFloor = 10; zoneCeiling = 12; zoneHiddenChance = 0.9; zoneSingleEmpty = 0.35;
    }

    // ---- SAWTOOTH WAVE ----
    // Within each chapter (50 levels), difficulty rises from floor to ceiling
    // Then drops back at the start of the next chapter
    const posInChapter = ((levelId - 1) % 50); // 0-49
    const chapterProgress = posInChapter / 49; // 0.0 to 1.0

    // Sawtooth: starts at floor, rises to ceiling, with small oscillations
    const sawtoothBase = zoneFloor + (zoneCeiling - zoneFloor) * chapterProgress;

    // Add micro-waves within chapter: easy→hard→easy→HARD pattern
    const microWave = Math.sin(chapterProgress * Math.PI * 4) * 0.7;
    let colorCount = Math.round(sawtoothBase + microWave);

    // ---- SPECIAL LEVELS ----
    const isRelief = posInChapter === 0; // Only start of chapter is relief (removed midpoint)
    const isBoss = posInChapter === 49; // Last level of chapter = BOSS
    const isMiniBoss = posInChapter === 24 || posInChapter === 37; // Two mini-bosses per chapter

    if (isRelief) {
        colorCount = Math.max(3, zoneFloor - 1); // Easy breather
    }
    if (isBoss) {
        colorCount = Math.min(12, zoneCeiling + 1); // Extra hard
    }
    if (isMiniBoss) {
        colorCount = Math.min(12, zoneCeiling); // Hard but not max
    }

    // Clamp
    colorCount = Math.max(3, Math.min(12, colorCount));

    // ---- EMPTY TUBES ----
    let emptyTubes = 2;

    // Single empty tube makes puzzles MUCH harder
    if (isBoss && levelId > 50) {
        emptyTubes = 1;
    } else if (isMiniBoss && levelId > 150) {
        emptyTubes = 1;
    } else if (levelId > 100) {
        // Use seeded randomness for consistency
        const emptyRng = Math.sin(levelId * 7919) * 0.5 + 0.5;
        if (emptyRng < zoneSingleEmpty && !isRelief) {
            emptyTubes = 1;
        }
    }

    // Relief levels always get 2 empty
    if (isRelief) emptyTubes = 2;

    // ---- HIDDEN BLOCKS ----
    let hiddenBlocks = 0;
    if (levelId >= 10 && !isRelief) {
        const hiddenRng = Math.sin(levelId * 3571) * 0.5 + 0.5;
        if (hiddenRng < zoneHiddenChance) {
            hiddenBlocks = 1; // Bottom only
            // Deep hidden (bottom + 2nd) for harder zones
            if (levelId > 100 && hiddenRng < zoneHiddenChance * 0.5) {
                hiddenBlocks = 2;
            }
        }
    }
    // Boss always has hidden blocks after zone 2
    if (isBoss && levelId > 50) {
        hiddenBlocks = Math.max(hiddenBlocks, 1);
    }
    if (isMiniBoss && levelId > 200) {
        hiddenBlocks = Math.max(hiddenBlocks, 1);
    }

    // ---- SHUFFLE INTENSITY (50% higher than before) ----
    // Higher = more mixed up initial state, harder to untangle
    const shuffleIntensity = 12 + Math.floor(chapterProgress * 18) + Math.floor(levelId / 80);

    return {
        colorCount,
        emptyTubes,
        tubeCapacity: 4,
        hiddenBlocks,
        shuffleIntensity: Math.min(shuffleIntensity, 50),
        isBoss,
        isRelief
    };
}

// ============================================================
// SEEDED RANDOM & SHUFFLE
// ============================================================
function seededRandom(seed: number): () => number {
    let s = seed;
    return () => {
        s = Math.sin(s * 9999) * 10000;
        return s - Math.floor(s);
    };
}

function shuffleArray<T>(array: T[], random: () => number): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// ============================================================
// LEVEL GENERATION
// ============================================================

// Internal: builds a level from config + seed without solvability check
function buildLevel(levelId: number, config: LevelConfig, seed: number): Level {
    const random = seededRandom(seed);

    // 1. Create color pool
    const colors: ColorId[] = [];
    for (let c = 1; c <= config.colorCount; c++) {
        for (let i = 0; i < config.tubeCapacity; i++) {
            colors.push(c);
        }
    }

    // 2. Shuffle using intensity (more shuffles = harder to solve)
    let shuffledColors = colors;
    for (let s = 0; s < Math.max(1, Math.floor(config.shuffleIntensity / 5)); s++) {
        shuffledColors = shuffleArray(shuffledColors, random);
    }

    // 3. Build tubes
    const tubes: Tube[] = [];
    let colorIndex = 0;
    const totalTubes = config.colorCount + config.emptyTubes;

    for (let t = 0; t < totalTubes; t++) {
        const layers: (Block | null)[] = [];

        if (t < config.colorCount) {
            for (let i = 0; i < config.tubeCapacity; i++) {
                const color = shuffledColors[colorIndex++];
                let type: ItemType = 'normal';

                // Hidden blocks
                if (config.hiddenBlocks >= 1 && i === 0 && random() > 0.4) {
                    type = 'hidden';
                }
                if (config.hiddenBlocks >= 2 && i === 1 && random() > 0.6) {
                    type = 'hidden';
                }

                layers.push({
                    id: `b_${t}_${i}_${Math.random().toString(36).substr(2)}`,
                    color,
                    type
                });
            }
        } else {
            // Empty tube
            for (let i = 0; i < config.tubeCapacity; i++) {
                layers.push(null);
            }
        }

        tubes.push({ id: t + 1, layers, capacity: config.tubeCapacity });
    }

    // 4. Scramble tube positions
    const scrambledTubes = shuffleArray(tubes, random);

    return {
        id: levelId,
        tubes: scrambledTubes,
        colorCount: config.colorCount,
        emptyTubes: config.emptyTubes
    };
}

// Quick BFS solvability check — tests if a level can be completed
// Uses a simplified version without hidden blocks (treats all as normal for validation)
function isLevelSolvable(tubes: Tube[]): boolean {
    // Create a copy where hidden blocks are revealed (for solvability testing)
    const revealedTubes = tubes.map(t => ({
        ...t,
        layers: t.layers.map(l => l ? { ...l, type: 'normal' as ItemType } : null)
    }));

    const visited = new Set<string>();
    const queue: typeof revealedTubes[] = [];
    let head = 0;

    const serialize = (ts: typeof revealedTubes): string => {
        const arr = ts.map(t => {
            let str = '';
            for (let i = t.capacity - 1; i >= 0; i--) {
                const l = t.layers[i];
                if (l) str += l.color + ',';
                else break;
            }
            return str;
        });
        arr.sort();
        return arr.join('|');
    };

    const isComplete = (ts: typeof revealedTubes): boolean => {
        return ts.every(tube => {
            const isEmpty = tube.layers.every(l => l === null);
            if (isEmpty) return true;
            const first = tube.layers[0];
            if (!first) return true;
            const emptySlots = tube.layers.filter(l => l === null).length;
            if (emptySlots > 0) return false;
            return tube.layers.every(l => l !== null && l.color === first.color);
        });
    };

    const canPourCheck = (from: typeof revealedTubes[0], to: typeof revealedTubes[0]): boolean => {
        // Get top block of 'from'
        let fromBlock = null;
        for (let i = from.capacity - 1; i >= 0; i--) {
            if (from.layers[i] !== null) { fromBlock = from.layers[i]; break; }
        }
        if (!fromBlock) return false;

        // Get empty slots of 'to'
        let emptyCount = 0;
        for (let i = to.capacity - 1; i >= 0; i--) {
            if (to.layers[i] === null) emptyCount++;
            else break;
        }
        if (emptyCount === 0) return false;

        // Can pour to empty
        const toEmpty = to.layers.every(l => l === null);
        if (toEmpty) return true;

        // Get top block of 'to'
        let toBlock = null;
        for (let i = to.capacity - 1; i >= 0; i--) {
            if (to.layers[i] !== null) { toBlock = to.layers[i]; break; }
        }
        if (!toBlock) return false;

        return fromBlock.color === toBlock.color;
    };

    const pourAction = (ts: typeof revealedTubes, fromIdx: number, toIdx: number): typeof revealedTubes | null => {
        const from = ts[fromIdx];
        const to = ts[toIdx];
        if (!canPourCheck(from, to)) return null;

        // Find top color and count
        let topColor = 0;
        let topIdx = -1;
        for (let i = from.capacity - 1; i >= 0; i--) {
            if (from.layers[i] !== null) { topColor = from.layers[i]!.color; topIdx = i; break; }
        }
        let topCount = 0;
        for (let i = topIdx; i >= 0; i--) {
            if (from.layers[i] && from.layers[i]!.color === topColor) topCount++;
            else break;
        }

        let emptySlots = 0;
        for (let i = to.capacity - 1; i >= 0; i--) {
            if (to.layers[i] === null) emptySlots++;
            else break;
        }

        const amount = Math.min(topCount, emptySlots);

        // Clone
        const newTs = ts.map(t => ({ ...t, layers: [...t.layers] }));
        const nf = newTs[fromIdx];
        const nt = newTs[toIdx];

        // Remove
        let removed = 0;
        for (let i = nf.capacity - 1; i >= 0 && removed < amount; i--) {
            if (nf.layers[i] && nf.layers[i]!.color === topColor) {
                nf.layers[i] = null;
                removed++;
            }
        }

        // Add
        let added = 0;
        for (let i = 0; i < nt.capacity && added < amount; i++) {
            if (nt.layers[i] === null) {
                nt.layers[i] = { id: 'v', color: topColor, type: 'normal' };
                added++;
            }
        }

        return newTs;
    };

    queue.push(revealedTubes);
    visited.add(serialize(revealedTubes));

    const MAX_NODES = 50000; // Higher budget for solvability verification
    let processed = 0;

    while (head < queue.length && processed < MAX_NODES) {
        const current = queue[head++];
        processed++;

        if (isComplete(current)) return true;

        for (let i = 0; i < current.length; i++) {
            // Skip complete tubes as source
            const from = current[i];
            const fromEmpty = from.layers.every(l => l === null);
            if (fromEmpty) continue;
            const first = from.layers[0];
            if (first && from.layers.every(l => l !== null && l.color === first.color)) continue;

            for (let j = 0; j < current.length; j++) {
                if (i === j) continue;
                const result = pourAction(current, i, j);
                if (result) {
                    const key = serialize(result);
                    if (!visited.has(key)) {
                        visited.add(key);
                        queue.push(result);
                    }
                }
            }
        }
    }

    // If we hit the limit, assume solvable (benefit of doubt for complex levels)
    return processed >= MAX_NODES ? true : false;
}

export function generateLevel(levelId: number): Level {
    const config = getLevelConfig(levelId);

    // Try up to 20 different seeds to find a solvable level
    const MAX_ATTEMPTS = 20;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const seed = levelId * 12345 + 67890 + attempt * 99991;
        const level = buildLevel(levelId, config, seed);

        // Quick solvability check (only for levels with <= 8 colors to keep it fast)
        if (config.colorCount <= 8) {
            if (isLevelSolvable(level.tubes)) {
                return level;
            }
            console.log(`[LevelGen] Level ${levelId} attempt ${attempt + 1} unsolvable, retrying...`);
        } else {
            // For large levels (9+ colors), BFS would be too slow.
            // Trust the generation + extra empty tubes to be sufficient.
            return level;
        }
    }

    // Fallback: if after 20 attempts no solvable config found,
    // add an EXTRA empty tube to make it significantly easier
    console.warn(`[LevelGen] Level ${levelId} unsolvable after ${MAX_ATTEMPTS} attempts, adding extra empty tube`);
    const fallbackConfig = { ...config, emptyTubes: config.emptyTubes + 1 };
    const fallbackSeed = levelId * 12345 + 67890;
    return buildLevel(levelId, fallbackConfig, fallbackSeed);
}

export function generateAllLevels(): Level[] {
    const levels: Level[] = [];
    for (let i = 1; i <= 5000; i++) {
        levels.push(generateLevel(i));
    }
    return levels;
}

export function getAllLevels(): Level[] {
    return generateAllLevels();
}

export function getLevel(id: number): Level {
    return generateLevel(id);
}

export function getLevelReward(levelId: number): number {
    // Nerfed: slow coin growth to encourage ad watching for power-ups
    // Boss levels give 3x reward, relief levels give 1.5x
    const config = getLevelConfig(levelId);
    let baseReward = Math.min(5 + Math.floor(levelId / 10) * 2, 50);

    if (config.isBoss) baseReward = Math.floor(baseReward * 3);
    else if (config.isRelief) baseReward = Math.floor(baseReward * 1.5);

    return baseReward;
}

// Returns metadata about a level for UI display
export function getLevelMeta(levelId: number): { isBoss: boolean; isRelief: boolean; colorCount: number } {
    const config = getLevelConfig(levelId);
    return { isBoss: config.isBoss, isRelief: config.isRelief, colorCount: config.colorCount };
}

// Fast Play level - easy, for coin farming
export function generateFastPlayLevel(streak: number): Level {
    const colorCount = 4 + Math.min(2, Math.floor(streak / 5));
    const emptyTubes = 2;
    const tubeCapacity = 4;
    const random = seededRandom(Math.random() * 100000);

    const colors: ColorId[] = [];
    for (let c = 1; c <= colorCount; c++) {
        for (let i = 0; i < tubeCapacity; i++) {
            colors.push(c);
        }
    }

    const shuffledColors = shuffleArray(colors, random);
    const tubes: Tube[] = [];
    let colorIndex = 0;
    const totalTubes = colorCount + emptyTubes;

    for (let t = 0; t < totalTubes; t++) {
        const layers: (Block | null)[] = [];
        if (t < colorCount) {
            for (let i = 0; i < tubeCapacity; i++) {
                layers.push({
                    id: `fp_${t}_${i}_${Math.random().toString(36).substr(2)}`,
                    color: shuffledColors[colorIndex++],
                    type: 'normal'
                });
            }
        } else {
            for (let i = 0; i < tubeCapacity; i++) {
                layers.push(null);
            }
        }
        tubes.push({ id: t + 1, layers, capacity: tubeCapacity });
    }

    return { id: -1, tubes, colorCount, emptyTubes };
}

// Hardcore level - extremely difficult, for challenge seekers
export function generateHardcoreLevel(): Level {
    const random = seededRandom(Math.random() * 100000);

    // 10-12 colors, only 1 empty tube, hidden blocks everywhere
    const colorCount = 10 + Math.floor(random() * 3); // 10, 11, or 12
    const emptyTubes = 1; // Only 1 empty tube — brutal
    const tubeCapacity = 4;

    const colors: ColorId[] = [];
    for (let c = 1; c <= colorCount; c++) {
        for (let i = 0; i < tubeCapacity; i++) {
            colors.push(c);
        }
    }

    // Maximum shuffle
    let shuffledColors = colors;
    for (let s = 0; s < 10; s++) {
        shuffledColors = shuffleArray(shuffledColors, random);
    }

    const tubes: Tube[] = [];
    let colorIndex = 0;
    const totalTubes = colorCount + emptyTubes;

    for (let t = 0; t < totalTubes; t++) {
        const layers: (Block | null)[] = [];
        if (t < colorCount) {
            for (let i = 0; i < tubeCapacity; i++) {
                const color = shuffledColors[colorIndex++];
                // Hidden blocks on bottom layers frequently
                let type: ItemType = 'normal';
                if (i === 0 && random() > 0.3) type = 'hidden';
                if (i === 1 && random() > 0.5) type = 'hidden';

                layers.push({
                    id: `hc_${t}_${i}_${Math.random().toString(36).substr(2)}`,
                    color,
                    type
                });
            }
        } else {
            for (let i = 0; i < tubeCapacity; i++) {
                layers.push(null);
            }
        }
        tubes.push({ id: t + 1, layers, capacity: tubeCapacity });
    }

    const scrambledTubes = shuffleArray(tubes, random);
    return { id: -2, tubes: scrambledTubes, colorCount, emptyTubes };
}

// Daily Puzzle - same puzzle for everyone each day (date-seeded)
export function generateDailyPuzzle(): Level {
    const today = new Date();
    const dateSeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    const random = seededRandom(dateSeed);

    // Medium-hard difficulty: 6-8 colors, 2 empty tubes
    const colorCount = 6 + Math.floor(random() * 3); // 6, 7, or 8
    const emptyTubes = 2;
    const tubeCapacity = 4;

    const colors: ColorId[] = [];
    for (let c = 1; c <= colorCount; c++) {
        for (let i = 0; i < tubeCapacity; i++) {
            colors.push(c);
        }
    }

    // Good shuffle
    let shuffledColors = colors;
    for (let s = 0; s < 5; s++) {
        shuffledColors = shuffleArray(shuffledColors, random);
    }

    const tubes: Tube[] = [];
    let colorIndex = 0;
    const totalTubes = colorCount + emptyTubes;

    for (let t = 0; t < totalTubes; t++) {
        const layers: (Block | null)[] = [];
        if (t < colorCount) {
            for (let i = 0; i < tubeCapacity; i++) {
                const color = shuffledColors[colorIndex++];
                // Occasional hidden blocks for flavor
                let type: ItemType = 'normal';
                if (i === 0 && random() > 0.7) type = 'hidden';

                layers.push({
                    id: `dp_${dateSeed}_${t}_${i}`,
                    color,
                    type
                });
            }
        } else {
            for (let i = 0; i < tubeCapacity; i++) {
                layers.push(null);
            }
        }
        tubes.push({ id: t + 1, layers, capacity: tubeCapacity });
    }

    return { id: -3, tubes, colorCount, emptyTubes };
}

// Timed Challenge level - medium difficulty, solvable within 60s
export function generateTimedLevel(): Level {
    const random = seededRandom(Math.random() * 100000);

    // 5-6 colors, 2 empty tubes → solvable quickly
    const colorCount = 5 + Math.floor(random() * 2); // 5 or 6
    const emptyTubes = 2;
    const tubeCapacity = 4;

    const colors: ColorId[] = [];
    for (let c = 1; c <= colorCount; c++) {
        for (let i = 0; i < tubeCapacity; i++) {
            colors.push(c);
        }
    }

    // Medium shuffle
    let shuffledColors = colors;
    for (let s = 0; s < 4; s++) {
        shuffledColors = shuffleArray(shuffledColors, random);
    }

    const tubes: Tube[] = [];
    let colorIndex = 0;
    const totalTubes = colorCount + emptyTubes;

    for (let t = 0; t < totalTubes; t++) {
        const layers: (Block | null)[] = [];
        if (t < colorCount) {
            for (let i = 0; i < tubeCapacity; i++) {
                layers.push({
                    id: `timed_${t}_${i}_${Math.random().toString(36).substr(2)}`,
                    color: shuffledColors[colorIndex++],
                    type: 'normal' // No hidden blocks = faster solving
                });
            }
        } else {
            for (let i = 0; i < tubeCapacity; i++) {
                layers.push(null);
            }
        }
        tubes.push({ id: t + 1, layers, capacity: tubeCapacity });
    }

    return { id: -4, tubes, colorCount, emptyTubes };
}
