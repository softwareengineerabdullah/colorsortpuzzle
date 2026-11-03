// Tube Component with completion celebration
import React, { useEffect, useRef, forwardRef } from 'react';
import { Tube as TubeType, getTubeColor, Block, TUBE_SKINS, Move, POURING_EFFECTS } from '../game'; // Updated import
import { useGame } from '../store';
import { SoundManager } from '../services';
import './Tube.css';

interface TubeProps {
    tube: TubeType;
    isSelected: boolean;
    isHintFrom?: boolean;
    isHintTo?: boolean;

    // Pouring
    isPouringSource?: boolean;
    isPouringTarget?: boolean;
    pouringTargetId?: number;
    pouringAngle?: number;
    pouringMove?: Move;

    // Style override for accurate positioning
    style?: React.CSSProperties;

    onClick: () => void;
}

export const Tube = forwardRef<HTMLDivElement, TubeProps>(({
    tube,
    isSelected,
    isHintFrom,
    isHintTo,
    isPouringSource,
    isPouringTarget,
    pouringAngle,
    pouringMove,
    style: propStyle,
    onClick
}, ref) => {
    const { playerData } = useGame();
    const prevCompleteRef = useRef(false);

    // Get selected effect icon
    const selectedEffectIcon = POURING_EFFECTS.find(e => e.id === playerData?.selectedPouringEffect)?.preview || '💧';

    // Is complete logic
    const isEmpty = tube.layers.every(layer => layer === null);
    const isComplete = !isEmpty && tube.layers.every(layer =>
        layer !== null &&
        layer.type === 'normal' &&
        layer.color === tube.layers[0]?.color
    );

    // Play sound when tube becomes complete
    useEffect(() => {
        if (isComplete && !prevCompleteRef.current) {
            SoundManager.play('complete');
            if (navigator.vibrate) navigator.vibrate([50, 100, 150]);
        }
        prevCompleteRef.current = isComplete;
    }, [isComplete]);

    // Determine highlight class
    let containerClass = `tube-container`;
    if (isSelected) containerClass += ' selected';
    if (isComplete) containerClass += ' complete';
    if (isHintFrom) containerClass += ' hint-from';
    else if (isHintTo) containerClass += ' hint-to';
    if (isPouringSource) containerClass += ' pouring-source';
    else if (isPouringTarget) containerClass += ' pouring-dest';

    // Combine styles
    const finalStyle: React.CSSProperties = { ...propStyle };

    // Get color for start of stream
    const activeLayers = tube.layers.filter(l => l !== null);
    const topBlock = activeLayers.length > 0 ? activeLayers[activeLayers.length - 1] : undefined;
    const streamColor = isPouringSource && topBlock ? getTubeColor(topBlock.color) : 'transparent';

    // Skin Logic
    const currentSkinId = playerData.selectedTubeSkin;
    const currentSkin = TUBE_SKINS.find(s => s.id === currentSkinId) || TUBE_SKINS[0];
    const isLegacySkin = ['default', 'gold', 'neon', 'crystal', 'dark', 'rainbow'].includes(currentSkinId);
    const isCustomSkin = !isLegacySkin;

    // Liquid stream style - COUNTER ROTATE to keep vertical
    // ... (rest of style logic)
    const streamStyle: React.CSSProperties = {
        backgroundColor: streamColor,
        transform: pouringAngle ? `rotate(${-pouringAngle}deg)` : undefined,
        transformOrigin: 'top center',
        left: pouringAngle && pouringAngle > 0 ? 'auto' : '5px',
        right: pouringAngle && pouringAngle > 0 ? '5px' : 'auto',
        top: '0px',
        height: '60px',
        marginRight: undefined,
        marginLeft: undefined
    };

    return (
        <div
            ref={ref}
            className={containerClass}
            onClick={onClick}
            style={finalStyle}
        >
            <div
                className={`tube skin-${currentSkinId} ${isCustomSkin ? 'skin-custom' : ''}`}
                style={{
                    // Removed inline border color to allow CSS to control skins fully
                }}
            >
                {/* Custom Skin Border Effect */}
                <div
                    className="tube-border-effect"
                    style={isCustomSkin ? { background: currentSkin.color } : undefined}
                ></div>

                {/* Liquid Stream - Clean & Simple */}
                {isPouringSource && (
                    <div
                        className="liquid-stream"
                        style={streamStyle}
                    />
                )}

                {/* Tube glass effect */}
                <div className="tube-glass"></div>

                {/* Liquid layers - render from bottom to top */}
                <div className="tube-layers">
                    {(() => {
                        // PRE-PROCESS LAYERS FOR ANIMATION
                        const displayLayers = [...tube.layers];
                        let outgoingCount = 0;
                        let incomingCount = 0;

                        if (isPouringSource && pouringMove) {
                            // Identify the top blocks and mark them for "pouring out"
                            for (let i = displayLayers.length - 1; i >= 0 && outgoingCount < pouringMove.amount; i--) {
                                const currentBlock = displayLayers[i];
                                if (currentBlock !== null && currentBlock.type === 'normal') {
                                    // Shallow copy block and inject generic properties to avoid TS type issues
                                    // Use type assertion since we add custom animation flags
                                    displayLayers[i] = { ...currentBlock, _isPouringOut: true } as Block & { _isPouringOut?: boolean };
                                    outgoingCount++;
                                }
                            }
                        } else if (isPouringTarget && pouringMove) {
                            // Generate pseudo-blocks at the bottom-most empty spots
                            // We need to find where the liquid currently ends and add incoming blocks on top.
                            for (let i = 0; i < displayLayers.length && incomingCount < pouringMove.amount; i++) {
                                if (displayLayers[i] === null) {
                                    displayLayers[i] = {
                                        id: `incoming-${i}`,
                                        color: pouringMove.color,
                                        type: 'normal',
                                        _isPouringIn: true
                                    } as Block & { _isPouringIn?: boolean };
                                    incomingCount++;
                                }
                            }
                        }

                        return displayLayers.map((block: any, index: number) => {
                            const isHidden = block?.type === 'hidden';
                            const isStone = block?.type === 'stone';
                            const isFilled = block !== null && block !== undefined;

                            const isPouringOut = block?._isPouringOut === true;
                            const isPouringIn = block?._isPouringIn === true;

                            // Check neighbors for connection (Liquid Effect)
                            // Note: Tube layers are rendered from bottom (0) to top.
                            // index 0 is bottom. index length-1 is top.

                            const prevBlock = index > 0 ? displayLayers[index - 1] as any : null;
                            const nextBlock = index < displayLayers.length - 1 ? displayLayers[index + 1] as any : null;

                            let borderRadius = '4px 4px 4px 4px'; // Default for floating blocks
                            let marginBottom = '1px'; // Tiny gap default to separate different colors

                            if (isFilled) {
                                // Determine connection based on visual similarity
                                // Connect if: Same color AND same type (hidden-hidden, normal-normal)
                                // OR if it's the bottom layer, it must take the tube shape

                                const isBottomLayer = index === 0;
                                const tubeBottomRadius = '28px'; // Matches CSS border-radius bottom

                                const isSameType = (b1: Block | null, b2: Block | null) => {
                                    if (!b1 || !b2) return false;
                                    if (b1.type !== b2.type) return false;
                                    if (b1.type === 'normal') return b1.color === b2.color;
                                    return true; // hidden connects to hidden, stone connects to stone
                                };

                                const isBottomConnected = isSameType(block, prevBlock);
                                const isTopConnected = isSameType(block, nextBlock);

                                // Top Radius
                                // If connected to top, flat (1px). Else rounded (6px).
                                const radiusTop = isTopConnected ? '1px' : '6px';

                                // Bottom Radius
                                // If connected to bottom, flat (1px).
                                // If it's the absolute bottom layer, use TUBE curve (28px).
                                // Else rounded (6px).
                                const radiusBottom = isBottomConnected ? '1px' : (isBottomLayer ? tubeBottomRadius : '6px');

                                borderRadius = `${radiusTop} ${radiusTop} ${radiusBottom} ${radiusBottom}`;
                                marginBottom = isBottomConnected ? '0px' : '1px'; // No gap if connected
                            }

                            let layerClasses = `tube-layer ${isFilled ? 'filled' : 'empty'}`;
                            if (isHidden) layerClasses += ' hidden-block';
                            if (isStone) layerClasses += ' stone-block';
                            if (isPouringOut) layerClasses += ' pouring-out';
                            if (isPouringIn) layerClasses += ' pouring-in';

                            return (
                                <div
                                    key={block?.id || `empty-${index}`}
                                    className={layerClasses}
                                    style={{
                                        backgroundColor: block && !isHidden && !isStone ? getTubeColor(block.color) : undefined,
                                        // Hidden/Stone colors handled in CSS now
                                        animationDelay: isPouringIn ? '0.2s' : (isPouringOut ? '0.2s' : `${index * 0.05}s`),
                                        borderRadius: borderRadius,
                                        marginBottom: marginBottom,
                                        zIndex: isFilled ? 1 : 0
                                    }}
                                >
                                    {block && !isHidden && !isStone && <div className="layer-shine"></div>}

                                    {/* Hidden Block Icon */}
                                    {isHidden && (
                                        <div className="hidden-icon">?</div>
                                    )}

                                    {/* Stone Block Icon */}
                                    {isStone && (
                                        <div className="stone-icon">🪨</div>
                                    )}
                                </div>
                            );
                        });
                    })()}
                </div>
            </div>

            {/* Completion indicator - dynamically selected effect */}
            {isComplete && (
                <>
                    <div className="complete-indicator">{selectedEffectIcon}</div>
                    <div className="complete-stars">
                        <span className="complete-star">✨</span>
                        <span className="complete-star">✨</span>
                        <span className="complete-star">✨</span>
                        <span className="complete-star">✨</span>
                    </div>
                </>
            )}
            {/* Hint arrow removed to rely on premium CSS glow ring */}
        </div>
    );
});

Tube.displayName = 'Tube';
