// Turns the story into frames: where every scene starts, how long it lasts and when the narrator speaks.
import { CONFIG, VOICE, ClipName } from './clips';
import { defs } from './story';

export { CONFIG };
export const FPS = CONFIG.fps;
export const FADE = CONFIG.fadeSeconds; // seconds a scene takes to fade in over the previous one

/** A piece of a recording: seconds taken from the clip, played at `rate`, optionally with a slow push-in. */
export interface Seg {
  clip: ClipName;
  from: number;
  to: number;
  rate: number;
  /** Simple push-in for this piece. Ignored when the scene has `cam`. */
  zoom?: { scale: number; ox: number; oy: number };
}
/** A camera position, reached at `at` (seconds of the recording). The camera holds, then glides to arrive on time. */
export interface CamKey { clip: ClipName; at: number; cx: number; cy: number; s: number }
/** Dims everything except a circle around (x, y) between t0 and t1 (seconds of the recording). Coordinates are in video pixels. */
export interface Spot { clip: ClipName; t0: number; t1: number; x: number; y: number; r: number }

export interface SceneDef {
  id: string;
  /** Seconds of picture before the narrator starts. */
  delay: number;
  /** Seconds of picture kept after the narrator stops. */
  tail: number;
  segs: Seg[];
  cam?: CamKey[];
  spots?: Spot[];
  /** Click sounds at these moments of a recording. */
  clicks?: { clip: ClipName; at: number }[];
  /** A short title shown before this scene (not on the first scene): the window tucks away, the words appear, the window returns. */
  title?: string[];
}
export interface Scene extends SceneDef {
  startFrame: number;
  durationFrames: number;
  voiceStartFrame: number;
  voiceSeconds: number;
  visualSeconds: number;
  /** Frame where the title starts (end of the previous scene), or null. */
  titleStartFrame: number | null;
  /** Seconds from the start of this scene at which a moment of a recording is on screen. */
  toOut: (clip: ClipName, t: number) => number;
}

const secondsToFrames = (s: number) => Math.round(s * FPS);
let cursor = 0;
export const scenes: Scene[] = defs.map((d, i) => {
  const voice = VOICE[d.id];
  if (!voice) throw new Error(`No narration audio for scene "${d.id}". Add it to narration.json, run npm run voice and npm run prep.`);
  let off = 0;
  const parts = d.segs.map((s) => { const p = { ...s, off }; off += (s.to - s.from) / s.rate; return p; });
  const visual = off;
  const seconds = Math.max(visual, d.delay + voice.seconds + d.tail);
  const hasTitle = i > 0 && !!d.title?.length;
  const startFrame = i === 0 ? 0 : hasTitle ? cursor + secondsToFrames(CONFIG.titleCard.holdSeconds) : cursor - secondsToFrames(FADE);
  const titleStartFrame = hasTitle ? cursor : null;
  const durationFrames = secondsToFrames(seconds);
  cursor = startFrame + durationFrames;
  const toOut = (clip: ClipName, t: number) => {
    const mine = parts.filter((p) => p.clip === clip);
    for (const p of mine) if (t >= p.from && t <= p.to) return p.off + (t - p.from) / p.rate;
    // outside every piece: use the nearest edge
    let best = 0, dist = Infinity;
    for (const p of mine) {
      for (const [src, o] of [[p.from, p.off], [p.to, p.off + (p.to - p.from) / p.rate]] as const) {
        if (Math.abs(src - t) < dist) { dist = Math.abs(src - t); best = o; }
      }
    }
    return best;
  };
  return { ...d, startFrame, durationFrames, voiceStartFrame: startFrame + secondsToFrames(d.delay), voiceSeconds: voice.seconds, visualSeconds: visual, titleStartFrame, toOut };
});
export const OUTRO_FRAMES = secondsToFrames(CONFIG.outroSeconds);
export const TOTAL_FRAMES = cursor + OUTRO_FRAMES;
export const voiceWindows = scenes.map((s) => ({ start: s.voiceStartFrame, end: s.voiceStartFrame + secondsToFrames(s.voiceSeconds) }));
