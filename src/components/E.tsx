// Emoji component - renders emojis as text on platforms that support them,
// and as canvas-rendered images on iOS where WKWebView has emoji rendering issues.
import React, { useEffect, useRef, useState, memo } from 'react';
import { Capacitor } from '@capacitor/core';

const isIOS = Capacitor.getPlatform() === 'ios';

// Cache rendered emoji data URIs to avoid re-rendering
const emojiCache = new Map<string, string>();

function renderEmojiToDataURI(emoji: string, size: number): string {
  const key = `${emoji}_${size}`;
  if (emojiCache.has(key)) return emojiCache.get(key)!;

  const canvas = document.createElement('canvas');
  const dpr = window.devicePixelRatio || 2;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  ctx.font = `${size * 0.85}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size / 2, size / 2);
  
  const uri = canvas.toDataURL('image/png');
  emojiCache.set(key, uri);
  return uri;
}

interface EProps {
  children: string;  // The emoji character(s)
  size?: number;     // Size in pixels (default: inherit from font-size context)
  className?: string;
}

/**
 * Cross-platform Emoji renderer.
 * On iOS: renders emoji via canvas and displays as <img>
 * On other platforms: renders emoji as plain text <span>
 * 
 * Usage: <E>🌍</E> or <E size={32}>💰</E>
 */
export const E = memo(function E({ children, size, className }: EProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [computedSize, setComputedSize] = useState(size || 24);

  useEffect(() => {
    if (!isIOS) return;

    const actualSize = size || (spanRef.current ? 
      parseFloat(getComputedStyle(spanRef.current).fontSize) : 24);
    setComputedSize(actualSize);
    
    try {
      const uri = renderEmojiToDataURI(children, Math.round(actualSize));
      setImgSrc(uri);
    } catch {
      // Fallback: just show the emoji text
      setImgSrc(null);
    }
  }, [children, size]);

  // Non-iOS: render as plain text
  if (!isIOS) {
    return <span className={className}>{children}</span>;
  }

  // iOS: render as image
  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={children}
        className={className}
        width={computedSize}
        height={computedSize}
        style={{ 
          display: 'inline-block', 
          verticalAlign: 'middle',
          width: size ? `${size}px` : '1em',
          height: size ? `${size}px` : '1em',
        }}
      />
    );
  }

  // Fallback / measuring ref
  return <span ref={spanRef} className={className}>{children}</span>;
});

export default E;
