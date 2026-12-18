import React from 'react';
import { CONFIG } from './clips';

const Dot: React.FC<{ color: string; edge: string }> = ({ color, edge }) => (
  <div style={{ width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `inset 0 0 0 0.75px ${edge}` }} />
);

/**
 * The recording inside a Mac-style window (three colored dots, dark title bar, soft shadow) over a light silver background.
 *   k:    how present the window is, 0 to 1 (1 = in place, 0 = tucked away). The caller animates it: entrance, title tucks, exit.
 *   lift: pixels to move the window up, to leave room for captions under it.
 * Set "window.enabled": false in promo.config.json for full-screen video (then `k` is a plain fade).
 */
export const MacWindow: React.FC<{ k: number; lift?: number; children: React.ReactNode }> = ({ k, lift = 0, children }) => {
  const { width: W, height: H, window: win } = CONFIG;
  if (!win.enabled) {
    return (
      <div style={{ position: 'absolute', inset: 0, background: '#000' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: k }}>{children}</div>
      </div>
    );
  }
  const screenW = Math.round(W * win.scale);
  const screenH = Math.round((screenW * H) / W);
  const winH = screenH + win.barHeight;
  return (
    <div style={{ position: 'absolute', inset: 0, background: win.background }}>
      <div
        style={{
          position: 'absolute', left: (W - screenW) / 2, top: (H - winH) / 2 - lift, width: screenW, height: winH,
          borderRadius: 14, overflow: 'hidden', background: '#1c1c1e', opacity: k,
          transform: `translateY(${(1 - k) * 70}px) scale(${0.93 + 0.07 * k})`,
          boxShadow: '0 0 0 1px rgba(0,0,0,0.22), 0 2px 6px rgba(0,0,0,0.12), 0 24px 60px rgba(40,44,52,0.28), 0 60px 120px rgba(40,44,52,0.16)',
        }}
      >
        <div style={{ height: win.barHeight, display: 'flex', alignItems: 'center', gap: 9, paddingLeft: 18, background: 'linear-gradient(#2c2c2f, #232326)', borderBottom: '1px solid #0c0c0d' }}>
          <Dot color="#ff5f57" edge="#d9443d" />
          <Dot color="#febc2e" edge="#d79b1b" />
          <Dot color="#28c840" edge="#1ea732" />
        </div>
        <div style={{ position: 'relative', width: screenW, height: screenH, overflow: 'hidden', background: '#050505' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${screenW / W})`, transformOrigin: '0 0' }}>{children}</div>
        </div>
      </div>
    </div>
  );
};
