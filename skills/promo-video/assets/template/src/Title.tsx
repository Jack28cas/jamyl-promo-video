import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Outfit';
import { CONFIG } from './clips';

const { fontFamily } = loadFont('normal', { weights: ['500', '600'], subsets: ['latin'] });

/**
 * A short title between two scenes: the words rise in one after another, then everything leaves.
 * Nothing else is drawn: no underline, no shape. Set "titleCard.accentColor" in promo.config.json to color the last word.
 */
export const Title: React.FC<{ words: string[]; durationFrames: number }> = ({ words, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = CONFIG.titleCard.accentColor;
  const leave = interpolate(frame, [durationFrames - 9, durationFrames], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily }}>
      <div style={{ display: 'flex', gap: 30, opacity: 1 - leave, transform: `translateY(${-leave * 18}px)`, filter: `blur(${leave * 8}px)` }}>
        {words.map((w, i) => {
          const p = spring({ frame: frame - i * 3, fps, config: { damping: 200 } });
          const last = !!accent && i === words.length - 1;
          return (
            <span key={i} style={{ fontSize: 116, fontWeight: 600, letterSpacing: '-0.025em', color: last ? accent : CONFIG.window.enabled ? '#14171c' : '#ffffff', opacity: p, transform: `translateY(${(1 - p) * 46}px)`, filter: `blur(${(1 - p) * 12}px)` }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};
