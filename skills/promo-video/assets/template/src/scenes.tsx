import React from 'react';
import { Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CONFIG, FPS, Scene } from './timeline';

const f = (seconds: number) => Math.round(seconds * FPS);
const ease = Easing.inOut(Easing.cubic);

/** A slow push-in towards the part of the screen where the action is. */
const ZoomBox: React.FC<{ frames: number; zoom?: { scale: number; ox: number; oy: number }; children: React.ReactNode }> = ({ frames, zoom, children }) => {
  const frame = useCurrentFrame();
  const scale = zoom ? interpolate(frame, [0, Math.min(frames, 24)], [1, zoom.scale], { extrapolateRight: 'clamp', easing: ease }) : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: zoom ? `${zoom.ox}% ${zoom.oy}%` : '50% 50%' }}>{children}</div>
  );
};

/** One scene: pieces of the real recordings, each at the speed that follows the narration. */
export const ClipsScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  let offset = 0;
  const parts = scene.segs.map((seg) => {
    const frames = Math.max(1, f((seg.to - seg.from) / seg.rate));
    const part = { seg, start: offset, frames };
    offset += frames;
    return part;
  });
  // the scene can be longer than the recordings: the last piece simply keeps going
  if (parts.length) parts[parts.length - 1].frames = Math.max(parts[parts.length - 1].frames, scene.durationFrames - parts[parts.length - 1].start);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#050505' }}>
      {parts.map((p, i) => (
        <Sequence key={i} from={p.start} durationInFrames={p.frames}>
          <ZoomBox frames={p.frames} zoom={p.seg.zoom}>
            <OffthreadVideo src={staticFile(`clips/${p.seg.clip}.mp4`)} startFrom={f(p.seg.from)} playbackRate={p.seg.rate} muted style={{ width: CONFIG.width, height: CONFIG.height }} />
          </ZoomBox>
        </Sequence>
      ))}
    </div>
  );
};
