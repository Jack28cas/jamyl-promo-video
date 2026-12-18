import React from 'react';
import { Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CONFIG, FPS, Scene } from './timeline';

const f = (seconds: number) => Math.round(seconds * FPS);
const ease = Easing.inOut(Easing.cubic);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const W = CONFIG.width;
const H = CONFIG.height;

/** A slow push-in towards the part of the screen where the action is (used when a scene has no `cam`). */
const ZoomBox: React.FC<{ frames: number; zoom?: { scale: number; ox: number; oy: number }; children: React.ReactNode }> = ({ frames, zoom, children }) => {
  const frame = useCurrentFrame();
  const scale = zoom ? interpolate(frame, [0, Math.min(frames, 24)], [1, zoom.scale], { extrapolateRight: 'clamp', easing: ease }) : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: zoom ? `${zoom.ox}% ${zoom.oy}%` : '50% 50%' }}>{children}</div>
  );
};

/** Camera position at a time of the scene: it holds, then glides to the next key so that it arrives at the key's moment. */
const camAt = (scene: Scene, t: number) => {
  const keys = scene.cam!.map((k) => ({ t: scene.toOut(k.clip, k.at), cx: k.cx, cy: k.cy, s: k.s })).sort((a, b) => a.t - b.t);
  let cam = { cx: keys[0].cx, cy: keys[0].cy, s: keys[0].s };
  for (let i = 1; i < keys.length; i++) {
    const prev = keys[i - 1], next = keys[i];
    const dur = Math.min(CONFIG.camera.moveSeconds, next.t - prev.t);
    const from = next.t - dur;
    if (t >= next.t) { cam = { cx: next.cx, cy: next.cy, s: next.s }; continue; }
    if (t > from) {
      const p = ease((t - from) / dur);
      cam = { cx: prev.cx + (next.cx - prev.cx) * p, cy: prev.cy + (next.cy - prev.cy) * p, s: prev.s + (next.s - prev.s) * p };
    }
    break;
  }
  // never show beyond the edges of the recording
  return { cx: clamp(cam.cx, W / 2 / cam.s, W - W / 2 / cam.s), cy: clamp(cam.cy, H / 2 / cam.s, H - H / 2 / cam.s), s: cam.s };
};

/** Dims everything around a circle: a soft way to say "look here". */
const SpotLayer: React.FC<{ x: number; y: number; r: number; a: number; b: number }> = ({ x, y, r, a, b }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [a, a + 8, b - 9, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <div style={{ position: 'absolute', inset: 0, opacity: o, background: `radial-gradient(circle at ${x}px ${y}px, rgba(0,0,0,0) ${r}px, rgba(0,0,0,0.55) ${r * 1.9}px)` }} />;
};

/** One scene: pieces of the real recordings, each at the speed that follows the narration. */
export const ClipsScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  let offset = 0;
  const parts = scene.segs.map((seg) => {
    const frames = Math.max(1, f((seg.to - seg.from) / seg.rate));
    const part = { seg, start: offset, frames };
    offset += frames;
    return part;
  });
  // the scene can be longer than the recordings: the last piece simply keeps going
  if (parts.length) parts[parts.length - 1].frames = Math.max(parts[parts.length - 1].frames, scene.durationFrames - parts[parts.length - 1].start);

  const cam = scene.cam?.length ? camAt(scene, frame / FPS) : null;
  const video = (p: (typeof parts)[number], i: number) => (
    <Sequence key={i} from={p.start} durationInFrames={p.frames}>
      {cam ? (
        <OffthreadVideo src={staticFile(`clips/${p.seg.clip}.mp4`)} startFrom={f(p.seg.from)} playbackRate={p.seg.rate} muted style={{ width: W, height: H }} />
      ) : (
        <ZoomBox frames={p.frames} zoom={p.seg.zoom}>
          <OffthreadVideo src={staticFile(`clips/${p.seg.clip}.mp4`)} startFrom={f(p.seg.from)} playbackRate={p.seg.rate} muted style={{ width: W, height: H }} />
        </ZoomBox>
      )}
    </Sequence>
  );
  const spots = (scene.spots ?? []).map((s, i) => (
    <SpotLayer key={'s' + i} x={s.x} y={s.y} r={s.r} a={f(scene.toOut(s.clip, s.t0))} b={f(scene.toOut(s.clip, s.t1))} />
  ));
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#050505', overflow: 'hidden' }}>
      {cam ? (
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${W / 2 - cam.cx * cam.s}px, ${H / 2 - cam.cy * cam.s}px) scale(${cam.s})` }}>
          {parts.map(video)}
          {spots}
        </div>
      ) : (
        <>
          {parts.map(video)}
          {spots}
        </>
      )}
    </div>
  );
};
