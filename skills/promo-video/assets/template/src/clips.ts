// Data about the recordings and the narration, written by `npm run prep`, plus helpers to read them.
import clipsData from './data/clips.json';
import voiceData from './data/voice.json';
import configData from './data/config.json';

export const CONFIG = configData as {
  title: string; width: number; height: number; fps: number; fadeSeconds: number; outroSeconds: number;
  window: { enabled: boolean; scale: number; barHeight: number; background: string };
  audio: { voiceLevel: number; openLevel: number };
  music: { use: number };
};
export type ClipName = string;
export const CLIPS = clipsData as Record<ClipName, { seconds: number; marks: Record<string, number> }>;
export const VOICE = voiceData as Record<string, { seconds: number; text: string }>;

/** Time (seconds) of a named mark of a recording, set with scene.mark('name') while recording. */
export const mk = (clip: ClipName, name: string): number => {
  const c = CLIPS[clip];
  if (!c) throw new Error(`No recording "${clip}". Record it, then run: npm run prep`);
  const value = c.marks[name];
  if (value === undefined) throw new Error(`Missing mark ${clip}.${name}`);
  return value;
};
/** Last usable second of a recording. */
export const end = (clip: ClipName): number => {
  const c = CLIPS[clip];
  if (!c) throw new Error(`No recording "${clip}". Record it, then run: npm run prep`);
  return c.seconds - 0.15;
};
