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
  zoom?: { scale: number; ox: number; oy: number };
}
export interface SceneDef {
  id: string;
  /** Seconds of picture before the narrator starts. */
  delay: number;
  /** Seconds of picture kept after the narrator stops. */
  tail: number;
  segs: Seg[];
}
export interface Scene extends SceneDef {
  startFrame: number;
  durationFrames: number;
  voiceStartFrame: number;
  voiceSeconds: number;
  visualSeconds: number;
}

const secondsToFrames = (s: number) => Math.round(s * FPS);
let cursor = 0;
export const scenes: Scene[] = defs.map((d, i) => {
  const voice = VOICE[d.id];
  if (!voice) throw new Error(`No narration audio for scene "${d.id}". Add it to narration.json, run npm run voice and npm run prep.`);
  const visual = d.segs.reduce((n, seg) => n + (seg.to - seg.from) / seg.rate, 0);
  const seconds = Math.max(visual, d.delay + voice.seconds + d.tail);
  const startFrame = i === 0 ? 0 : cursor - secondsToFrames(FADE);
  const durationFrames = secondsToFrames(seconds);
  cursor = startFrame + durationFrames;
  return { ...d, startFrame, durationFrames, voiceStartFrame: startFrame + secondsToFrames(d.delay), voiceSeconds: voice.seconds, visualSeconds: visual };
});
export const OUTRO_FRAMES = secondsToFrames(CONFIG.outroSeconds);
export const TOTAL_FRAMES = cursor + OUTRO_FRAMES;
export const voiceWindows = scenes.map((s) => ({ start: s.voiceStartFrame, end: s.voiceStartFrame + secondsToFrames(s.voiceSeconds) }));
