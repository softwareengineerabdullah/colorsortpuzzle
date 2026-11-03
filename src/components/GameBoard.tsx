// Game Board with hint highlighting support
import React from 'react';
import { useGame } from '../store';
import { Tube } from './Tube';
import './GameBoard.css';

interface GameBoardProps {
    hintHighlight?: { from: number; to: number } | null;
}

export function GameBoard({ hintHighlight }: GameBoardProps) {
    const { gameState, selectTube, isVictory, activePours } = useGame();
    const tubeRefs = React.useRef<Map<number, HTMLDivElement>>(new Map());
    const [pourStyles, setPourStyles] = React.useState<Map<string, React.CSSProperties>>(new Map());
    const [pourAngles, setPourAngles] = React.useState<Map<string, number>>(new Map());

    // Calculate position when pouring starts or updates
    React.useLayoutEffect(() => {
        if (activePours && activePours.length > 0) {
            const newStyles = new Map<string, React.CSSProperties>();
            const newAngles = new Map<string, number>();

            activePours.forEach(pour => {
                const sourceEl = tubeRefs.current.get(pour.from);
                const targetEl = tubeRefs.current.get(pour.to);

                if (sourceEl && targetEl) {
                    const sourceRect = sourceEl.getBoundingClientRect();
                    const targetRect = targetEl.getBoundingClientRect();

                    // Calculate delta to move source to target
                    const deltaX = targetRect.left - sourceRect.left;
                    const deltaY = targetRect.top - sourceRect.top;

                    // Determine side (if target is to the right, pour from left, etc.)
                    const isTargetRight = deltaX >= 0;

                    // Dynamic overlap calculation based on dimensions
                    const moveX = isTargetRight ? -(sourceRect.height * 1.15) : (sourceRect.height * 1.15);
                    const moveY = -sourceRect.height - 5; // Lowered significantly based on dynamic height

                    // Rotation
                    const angle = isTargetRight ? 80 : -80; // Steeper angle for "dumping" look

                    newStyles.set(pour.id, {
                        transform: `translate(${deltaX + moveX}px, ${deltaY + moveY}px) rotate(${angle}deg)`,
                        transformOrigin: isTargetRight ? 'bottom right' : 'bottom left', // PIVOT AROUND CORNER
                        zIndex: 100,
                        transition: 'transform 0.25s cubic-bezier(0.22, 0.68, 0.36, 1)' // Snappy rotation
                    });
                    newAngles.set(pour.id, angle);
                }
            });

            setPourStyles(newStyles);
            setPourAngles(newAngles);
        } else {
            setPourStyles(new Map());
            setPourAngles(new Map());
        }
    }, [activePours]);

    if (!gameState) return null;

    return (
        <div className="game-board">
            <div className="tubes-container">
                {gameState.tubes.map(tube => {
                    const activePour = activePours.find(p => p.from === tube.id || p.to === tube.id);
                    const isSource = activePour?.from === tube.id;

                    return (
                        <Tube
                            key={tube.id}
                            ref={(el) => {
                                if (el) tubeRefs.current.set(tube.id, el);
                                else tubeRefs.current.delete(tube.id);
                            }}
                            tube={tube}
                            isSelected={gameState.selectedTubeId === tube.id}

                            // Hint props
                            isHintFrom={hintHighlight?.from === tube.id}
                            isHintTo={hintHighlight?.to === tube.id}

                            // Pouring props
                            isPouringSource={isSource}
                            isPouringTarget={activePour?.to === tube.id}
                            pouringTargetId={isSource ? activePour.to : undefined}
                            pouringAngle={isSource && activePour ? pourAngles.get(activePour.id) : undefined}
                            pouringMove={activePour ? activePour.move : undefined}

                            // Pass calculated style only to the source tube
                            style={isSource && activePour ? pourStyles.get(activePour.id) : undefined}

                            onClick={() => !isVictory && selectTube(tube.id)}
                        />
                    );
                })}
            </div>
        </div>
    );
}
