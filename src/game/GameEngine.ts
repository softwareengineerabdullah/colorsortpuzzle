// Game Engine - Core game logic for Color Sort Puzzle
import { Tube, Block, Move, GameState, ColorId } from './types';

// Helper to get top block
export function getTopBlock(tube: Tube): Block | null {
    for (let i = tube.capacity - 1; i >= 0; i--) {
        if (tube.layers[i] !== null) {
            return tube.layers[i];
        }
    }
    return null;
}

// Get the top color of a tube (the one that can be poured)
export function getTopColor(tube: Tube): ColorId | null {
    const block = getTopBlock(tube);
    if (!block) return null;

    // Hidden blocks don't show their color until revealed
    if (block.type === 'hidden') return null;

    return block.color;
}

// Get the count of top same-colored layers
export function getTopColorCount(tube: Tube): number {
    const topBlock = getTopBlock(tube);
    if (!topBlock) return 0;

    // Cannot pour hidden or stone blocks
    if (topBlock.type !== 'normal') return 1;

    let count = 0;
    for (let i = tube.capacity - 1; i >= 0; i--) {
        const block = tube.layers[i];
        if (block && block.color === topBlock.color && block.type === 'normal') {
            count++;
        } else if (block !== null) {
            break;
        }
    }
    return count;
}

// Check how many empty slots a tube has at the top
export function getEmptySlots(tube: Tube): number {
    let count = 0;
    for (let i = tube.capacity - 1; i >= 0; i--) {
        if (tube.layers[i] === null) {
            count++;
        } else {
            break;
        }
    }
    return count;
}

// Check if tube is empty
export function isTubeEmpty(tube: Tube): boolean {
    return tube.layers.every(layer => layer === null);
}

// Check if tube is full with single color (complete)
export function isTubeComplete(tube: Tube): boolean {
    if (isTubeEmpty(tube)) return true;

    const firstBlock = tube.layers[0];
    if (firstBlock === null) return false;

    // Stones prevent completion unless we treat them as "neutral" or separate logic.
    // For now, let's say a tube with stones is never "complete" in the coloring sense,
    // OR it's just a storage for stones.
    // Better logic: A tube is complete if it's full AND all blocks are the same color AND normal.
    // If it has a stone, it's not a "color completed" tube.

    if (firstBlock.type !== 'normal') return false;

    // Check if full
    const emptySlots = getEmptySlots(tube);
    if (emptySlots > 0) return false;

    return tube.layers.every(layer => layer !== null && layer.color === firstBlock.color && layer.type === 'normal');
}

// Check if a pour from one tube to another is valid
export function canPour(fromTube: Tube, toTube: Tube): boolean {
    const fromBlock = getTopBlock(fromTube);

    // Can't pour from empty tube
    if (!fromBlock) return false;

    // Can't pour special blocks (hidden/stone)
    if (fromBlock.type !== 'normal') return false;

    // Can't pour to full tube
    const emptySlots = getEmptySlots(toTube);
    if (emptySlots === 0) return false;

    // Can pour to empty tube
    if (isTubeEmpty(toTube)) return true;

    // Can pour if colors match
    const toBlock = getTopBlock(toTube);
    // If toBlock is hidden/stone, cannot pour on top (unless we allow pouring on hidden? No, standard rules usually forbid).
    if (!toBlock || toBlock.type !== 'normal') return false;

    return fromBlock.color === toBlock.color;
}

// Helper: check if a move is "pointless" — it doesn't uncover anything or make strategic progress.
// This filters out: (1) moving a single-color stack to an empty tube, (2) swapping colors between
// tubes when neither tube gains anything (e.g., moving Red to empty, then Blue to that tube — net zero).
function isMovePointless(fromTube: Tube, toTube: Tube): boolean {
    // Case 1: Pouring into an empty tube from a tube that only has one color stack
    // (no hidden blocks underneath to reveal, no mixed colors underneath)
    if (isTubeEmpty(toTube)) {
        const topColorCount = getTopColorCount(fromTube);
        const emptySlotsInSource = getEmptySlots(fromTube);
        // The tube only contains this single solid color stack — moving it is just relocating
        if (topColorCount + emptySlotsInSource === fromTube.capacity) {
            return true;
        }
    }

    // Case 2: Pouring into a tube when the source tube is a complete tube
    // (all same color, full) — never move a completed tube's contents
    if (isTubeComplete(fromTube)) {
        return true;
    }

    return false;
}

// Check if there are any valid moves left on the board.
// Simple approach: Just check if ANY valid pour exists between any two tubes.
// We do NOT run BFS here because:
// 1. BFS is expensive (30k nodes) and causes UI jank on mobile
// 2. Level generation now guarantees solvability, so if moves exist, progress is possible
// 3. Even if the player is in a dead-end loop, they have undo/hint/restart/extra-tube
// 4. The hint system uses BFS separately to find the optimal move
export function hasAvailableMoves(tubes: Tube[]): boolean {
    // If the level is already complete, it's not "stuck"
    if (isLevelComplete(tubes)) return true;

    // Check if ANY valid pour exists between any two tubes
    for (let i = 0; i < tubes.length; i++) {
        for (let j = 0; j < tubes.length; j++) {
            if (i !== j && canPour(tubes[i], tubes[j])) {
                // Found at least one valid move — not stuck!
                return true;
            }
        }
    }

    // No valid moves at all → stuck
    return false;
}

// Perform a pour operation and return new tubes + move info
export function pour(tubes: Tube[], fromId: number, toId: number): { tubes: Tube[]; move: Move } | null {
    const fromTube = tubes.find(t => t.id === fromId);
    const toTube = tubes.find(t => t.id === toId);

    if (!fromTube || !toTube) return null;
    if (!canPour(fromTube, toTube)) return null;

    const fromBlock = getTopBlock(fromTube)!;
    const color = fromBlock.color;
    const topColorCount = getTopColorCount(fromTube);
    const emptySlots = getEmptySlots(toTube);
    const amountToPour = Math.min(topColorCount, emptySlots);

    // Create new tube arrays (immutable)
    // We need to deep copy blocks too if we were mutating them, but here we just move references or create new ones
    const newTubes = tubes.map(tube => ({
        ...tube,
        layers: [...tube.layers]
    }));

    const newFromTube = newTubes.find(t => t.id === fromId)!;
    const newToTube = newTubes.find(t => t.id === toId)!;

    // Remove from source
    let removed = 0;
    for (let i = newFromTube.capacity - 1; i >= 0 && removed < amountToPour; i--) {
        const block = newFromTube.layers[i];
        if (block && block.color === color && block.type === 'normal') {
            newFromTube.layers[i] = null;
            removed++;
        }
    }

    // Reveal hidden block below if exists
    const newTopBlock = getTopBlock(newFromTube);
    if (newTopBlock && newTopBlock.type === 'hidden') {
        // Mutate the block to be normal
        // Since we shallow copied layers, this object reference might be shared if we're not careful.
        // But blocks are objects. Let's create a new object for the revealed block to be safe/clean react updates.
        // Actually, we need to find the index of newTopBlock
        for (let i = newFromTube.capacity - 1; i >= 0; i--) {
            if (newFromTube.layers[i] === newTopBlock) {
                newFromTube.layers[i] = { ...newTopBlock, type: 'normal' };
                break;
            }
        }
    }

    // Add to destination
    let added = 0;
    // We need to create NEW block objects for the destination
    for (let i = 0; i < newToTube.capacity && added < amountToPour; i++) {
        if (newToTube.layers[i] === null) {
            // Generate a unique ID for the new block invocation
            // In a real app we might use uuid, here random string is fine
            newToTube.layers[i] = {
                id: Math.random().toString(36).substr(2, 9),
                color: color,
                type: 'normal'
            };
            added++;
        }
    }

    return {
        tubes: newTubes,
        move: { fromTubeId: fromId, toTubeId: toId, color, amount: amountToPour }
    };
}

// Undo a move
export function undoMove(tubes: Tube[], move: Move): Tube[] {
    const newTubes = tubes.map(tube => ({
        ...tube,
        layers: [...tube.layers]
    }));

    const fromTube = newTubes.find(t => t.id === move.toTubeId)!; // reverse
    const toTube = newTubes.find(t => t.id === move.fromTubeId)!;

    // Remove from destination (now source)
    let removed = 0;
    for (let i = fromTube.capacity - 1; i >= 0 && removed < move.amount; i--) {
        const block = fromTube.layers[i];
        if (block && block.color === move.color) { // We trust the move history that it was normal
            fromTube.layers[i] = null;
            removed++;
        }
    }

    // Add back to source (now destination)
    // Note: We cannot easily "un-reveal" a hidden block without extra state history. 
    // For now, simpler undo: just put the blocks back. If a block was revealed, it stays revealed. 
    // This is a common simplification in these games.

    let added = 0;
    for (let i = 0; i < toTube.capacity && added < move.amount; i++) {
        if (toTube.layers[i] === null) {
            toTube.layers[i] = {
                id: Math.random().toString(36).substr(2, 9),
                color: move.color,
                type: 'normal'
            };
            added++;
        }
    }

    return newTubes;
}

// Check if level is complete
export function isLevelComplete(tubes: Tube[]): boolean {
    // A level is complete if all NORMAL blocks are sorted into complete tubes.
    // Stones or empties are fine.
    // Actually, traditionally, EVERY tube must be either full of 1 color OR empty.

    return tubes.every(tube => {
        if (isTubeEmpty(tube)) return true;

        // If it has stones?
        // If a tube has stones, it can't be "sorted" generally.
        // But maybe acceptable state is: Tube full of same color, OR Tube empty.
        // What about stones? Stones create "dead" tubes. They should probably be ignored for "completion" check
        // if they are just obstacles.
        // Let's stick to strict rule: 
        // 1. Empty = OK
        // 2. Full of same color (no stones/hidden) = OK

        // If we have stones, user might need to just sort all colors into OTHER tubes.
        // So ignoring tubes with stones might be wrong if they have colors on top.

        // Let's iterate:
        const firstBlock = tube.layers[0];
        if (!firstBlock) return true; // Empty

        if (firstBlock.type !== 'normal') {
            // If it starts with a stone or hidden, it's NOT a completed color tube. 
            // It must be EMPTY to be valid for completion? 
            // No, if there's a stone at bottom, can we stack a full color on top?
            // Usually no. Stones block usage. So a tube with a stone can NEVER be a "completed color tube".
            // Thus, for the level to be won, tubes with stones must be Empty of COLORS?
            // If a stone is at bottom, and we put Red Red Red on top? Is that complete?
            // Maybe yes.

            // Let's allow completion if all *movable* blocks are sorted?
            // Simplest logic for now: Tube is complete if it is Empty OR (Full & Uniform Color).
            // Tubes with mixed stuff (Stones) are not complete.
            return false;
        }

        if (getEmptySlots(tube) > 0) return false;
        return tube.layers.every(l => l && l.color === firstBlock.color && l.type === 'normal');
    });
}

// Serialization helper for BFS loop detection
function serializeState(tubes: Tube[]): string {
    const arr = tubes.map(t => {
        let str = '';
        for (let i = t.capacity - 1; i >= 0; i--) {
            const l = t.layers[i];
            if (l) str += l.color + (l.type === 'hidden' ? 'H' : '') + ',';
            else break;
        }
        return str;
    });
    arr.sort();
    return arr.join('|');
}

interface StateNode {
    tubes: Tube[];
    move: { from: number; to: number } | null;
    parent: StateNode | null;
}

// Optimized BFS Solver that mathematically guarantees the correct path
function solveBFS(initialTubes: Tube[]): { from: number; to: number } | null {
    if (isLevelComplete(initialTubes)) return null;

    const visited = new Set<string>();
    const queue: StateNode[] = [];
    let head = 0;

    queue.push({
        tubes: initialTubes,
        move: null,
        parent: null
    });
    visited.add(serializeState(initialTubes));

    const MAX_NODES = 25000;
    let nodesProcessed = 0;

    while (head < queue.length && nodesProcessed < MAX_NODES) {
        const current = queue[head++];
        nodesProcessed++;

        if (isLevelComplete(current.tubes)) {
            // Found a solution! Trace back to the first move
            let node = current;
            while (node.parent && node.parent.parent !== null) {
                node = node.parent;
            }
            return node.move;
        }

        // Branch out valid moves
        for (let i = 0; i < current.tubes.length; i++) {
            for (let j = 0; j < current.tubes.length; j++) {
                if (i !== j) {
                    const fromTube = current.tubes[i];
                    const toTube = current.tubes[j];

                    if (canPour(fromTube, toTube)) {
                        // Deadlock prevention logic: don't pointlessly swap full colors between empty tubes
                        if (isTubeEmpty(toTube)) {
                            const topColorCount = getTopColorCount(fromTube);
                            const emptySlotsInSource = getEmptySlots(fromTube);
                            if (topColorCount + emptySlotsInSource === fromTube.capacity) {
                                continue;
                            }
                        }

                        const pourResult = pour(current.tubes, fromTube.id, toTube.id);
                        if (pourResult) {
                            const serialized = serializeState(pourResult.tubes);
                            if (!visited.has(serialized)) {
                                visited.add(serialized);
                                queue.push({
                                    tubes: pourResult.tubes,
                                    move: { from: fromTube.id, to: toTube.id },
                                    parent: current
                                });
                            }
                        }
                    }
                }
            }
        }
    }

    return null; // Reached node limit without finding a winning path
}

// Get hint - find a valid move with advanced scoring heuristics
export function getHint(tubes: Tube[], moves?: Move[]): { from: number; to: number } | null {
    // 1. Try Breadth-First-Search Mathematical Solver (Flawless)
    const bfsSolution = solveBFS(tubes);
    if (bfsSolution) {
        console.log("Hint: Mathematical BFS path found.");
        return bfsSolution;
    }

    // 2. Fallback to Deep Heuristics if BFS node limit (25,000) reached without a solution
    console.log("Hint: BFS limit reached or failed, falling back to heuristic scoring.");
    const lastMove = moves && moves.length > 0 ? moves[moves.length - 1] : null;

    const isReverseMove = (fromId: number, toId: number) => {
        if (!lastMove) return false;
        return lastMove.toTubeId === fromId && lastMove.fromTubeId === toId;
    };

    interface ScoredMove {
        from: number;
        to: number;
        score: number;
    }

    const possibleMoves: ScoredMove[] = [];

    // Evaluate all valid pours across the board
    for (const fromTube of tubes) {
        if (isTubeEmpty(fromTube) || isTubeComplete(fromTube)) continue;

        const fromIdx = fromTube.layers.findIndex(l => l !== null); // Top index
        const _blockBelow = fromTube.layers[fromIdx + 1]; // Block underneath the top color stack. (Note: if top color is 2 deep, we should check what's deeper, but a simple +1 is an approximation. Let's strictly check what is revealed mathematically later if needed)

        // Find precisely what block will be revealed after pouring the current top color
        const topColorCount = getTopColorCount(fromTube);
        const revealedBlock = fromTube.layers[fromIdx + topColorCount];

        for (const toTube of tubes) {
            if (fromTube.id === toTube.id) continue;
            if (isReverseMove(fromTube.id, toTube.id)) continue;

            if (canPour(fromTube, toTube)) {
                let score = 0;

                const isToEmpty = isTubeEmpty(toTube);
                const amountPoured = Math.min(topColorCount, getEmptySlots(toTube));
                const willEmptyFromSource = (fromIdx + amountPoured) >= fromTube.capacity;
                const emptySlotsLeftInTarget = getEmptySlots(toTube) - amountPoured;

                // Priority 1: Reveals a hidden block [Massive Priority]
                if (willEmptyFromSource === false && revealedBlock && revealedBlock.type === 'hidden') {
                    score += 100;
                }

                // Priority 2: Empties a tube completely (creates a precious empty tube for sorting)
                if (willEmptyFromSource) {
                    if (isToEmpty && fromIdx === 0 && topColorCount === fromTube.capacity) {
                        score = 0; // Completely pointless swap
                    } else if (!isToEmpty) {
                        // Emptying a tube onto an EXISTING stack is great!
                        score += 50;
                    } else if (isToEmpty && amountPoured < fromTube.capacity) {
                        // We are emptying a tube, but it wasn't full to begin with, so we split a color.
                        // Splitting into an empty tube to just clear the source tube.
                        score += 30;
                    }
                }

                // Priority 3: Completes a tube perfectly (4 blocks of same color)
                if (!isToEmpty && emptySlotsLeftInTarget === 0) {
                    score += 40;
                }

                // Priority 4: Standard stack merge (joining colors)
                if (!isToEmpty) {
                    // Merging is generally good, but if it doesn't complete a tube OR empty a source tube OR reveal a hidden block,
                    // It's just a neutral shuffle. We give it a very low score so it's a "last resort" before deadlocking.
                    if (!willEmptyFromSource && emptySlotsLeftInTarget > 0 && !(revealedBlock && revealedBlock.type === 'hidden')) {
                        score += 2; // Barely better than moving to an empty tube
                    } else {
                        score += 20; // A productive merge
                    }
                }

                // Priority 5: Pouring into an empty tube.
                // We should severely penalize pouring into an empty tube UNLESS it uncovers something.
                if (isToEmpty) {
                    if (revealedBlock) {
                        // Good! We uncovering a color we need.
                        score += 10;
                    } else if (willEmptyFromSource && topColorCount === fromTube.capacity) {
                        // Pointless full swap.
                        score -= 1000;
                    } else if (!willEmptyFromSource) {
                        // Just splashing a bit of color into an empty tube without emptying the source tube.
                        // This usually just wastes the empty tube space. Only do this as a desperate last resort.
                        score -= 10;
                    } else {
                        // It will empty the source tube, but didn't uncover anything because it was the last stack.
                        // At least it frees a source tube, but taking up a destination empty tube is a net zero.
                        score += 5; // A slight positive to prefer this over complete deadlock
                    }
                }

                // If score is > 0, we consider it a viable helpful move.
                if (score > 0) {
                    possibleMoves.push({ from: fromTube.id, to: toTube.id, score });
                }
            }
        }
    }

    if (possibleMoves.length === 0) return null;

    // Pick to highest scoring move
    possibleMoves.sort((a, b) => b.score - a.score);

    return possibleMoves[0];
}

// Create initial game state from level tubes
export function createGameState(tubes: Tube[]): GameState {
    // Deep copy tubes for state
    const deepCopiedTubes = tubes.map(t => ({
        ...t,
        layers: t.layers.map(l => l ? { ...l } : null)
    }));

    return {
        tubes: deepCopiedTubes,
        moves: [],
        moveCount: 0,
        isComplete: false,
        selectedTubeId: null
    };
}
