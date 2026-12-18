import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Outfit';
import musicData from './data/music.json';
import { CAPTIONS, SFX } from './clips';
import { ClipsScene } from './scenes';
import { MacWindow } from './MacWindow';
import { Title } from './Title';
import { CONFIG, FADE, FPS, TOTAL_FRAMES, OUTRO_FRAMES, Scene, scenes, voiceWindows } from './timeline';

const { fontFamily } = loadFont('normal', { weights: ['400', '500'], subsets: ['latin'] });
const ease = Easing.inOut(Easing.cubic);
const e01 = (x: number) => ease(Math.min(1, Math.max(0, x)));

const Shell: React.FC<{ scene: Scene; index: number; extraFrames: number }> = ({ scene, index, extraFrames }) => {
  const frame = useCurrentFrame();
  // a scene fades in over the previous one, which keeps playing underneath (unless a title comes first)
  const crossfade = index > 0 && scene.titleStartFrame === null;
  const o = crossfade ? interpolate(frame, [0, Math.round(FADE * FPS)], [0, 1], { extrapolateRight: 'clamp' }) : 1;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <ClipsScene scene={{ ...scene, durationFrames: scene.durationFrames + extraFrames }} />
    </AbsoluteFill>
  );
};

/** Small captions: one short phrase at a time, a soft fade between them, no box. They sit on the strip under the window. */
const Captions: React.FC<{ k: number }> = ({ k }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { fontSize, color } = CONFIG.captions;
  const inWindow = CONFIG.window.enabled;
  return (
    <>
      {!inWindow ? <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 170, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.4))' }} /> : null}
      {scenes.map((s) => {
        const list = CAPTIONS[s.id] ?? [];
        return list.map((c, i) => {
          // each phrase fades out exactly when the next one starts to fade in, so two phrases never overlap
          const a = s.voiceStartFrame / FPS + c.start;
          const b = s.voiceStartFrame / FPS + (list[i + 1] ? list[i + 1].start : c.end + 0.25);
          const o = interpolate(t, [a, a + 0.18, b - 0.14, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * k;
          if (o <= 0) return null;
          return (
            <div
              key={s.id + i}
              style={{
                position: 'absolute', left: 0, right: 0, bottom: inWindow ? 20 : 46, height: fontSize + 8, lineHeight: `${fontSize + 8}px`, textAlign: 'center',
                fontFamily, fontSize, fontWeight: 500, letterSpacing: '0.01em', color: inWindow ? color : 'rgba(255,255,255,0.93)', opacity: o, transform: `translateY(${(1 - o) * 5}px)`,
                textShadow: inWindow ? 'none' : '0 1px 3px rgba(0,0,0,0.85), 0 0 16px rgba(0,0,0,0.6)',
              }}
            >
              {c.text}
            </div>
          );
        });
      })}
    </>
  );
};

/** Music level: low while the narrator speaks, fuller in the gaps, with a fade in and a fade out. */
const musicLevel = (frame: number): number => {
  let distance = Infinity;
  for (const w of voiceWindows) {
    const d = frame < w.start ? w.start - frame : frame > w.end ? frame - w.end : 0;
    distance = Math.min(distance, d);
  }
  const duck = interpolate(distance, [0, 18], [CONFIG.audio.voiceLevel, CONFIG.audio.openLevel], { extrapolateRight: 'clamp' });
  const fadeIn = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(frame, [TOTAL_FRAMES - 60, TOTAL_FRAMES], [1, 0], { extrapolateLeft: 'clamp' });
  return duck * fadeIn * fadeOut;
};

// The music track is looped with a crossfade until the video ends.
const track = (musicData as { file: string; seconds: number }[])[CONFIG.music.use] ?? null;
const MUSIC_FRAMES = track ? Math.floor(track.seconds * FPS) : 0;
const MUSIC_OVERLAP = Math.min(Math.round(2.4 * FPS), Math.floor(MUSIC_FRAMES / 3));
const musicStarts: number[] = [];
if (track) for (let s = 0; s < TOTAL_FRAMES; s += MUSIC_FRAMES - MUSIC_OVERLAP) musicStarts.push(s);

export const Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  // how present the window is: it enters, tucks away for each title and comes back, and leaves at the end
  const enter = e01(frame / 14);
  const leave = interpolate(frame, [TOTAL_FRAMES - OUTRO_FRAMES, TOTAL_FRAMES - 4], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let vis = 1;
  for (const s of scenes) {
    if (s.titleStartFrame === null) continue;
    const a0 = s.titleStartFrame / FPS - 0.1; // starts to tuck just before the previous scene ends
    const b0 = s.startFrame / FPS - 0.1; // starts to come back just before this scene starts
    if (t >= a0 && t < b0 + 0.45) vis = Math.min(vis, t < b0 ? 1 - e01((t - a0) / 0.35) : e01((t - b0) / 0.45));
  }
  const k = Math.min(enter, vis, leave);
  const captionsOn = CONFIG.captions.enabled;
  const titled = scenes.filter((s) => s.titleStartFrame !== null);
  const sfxOn = CONFIG.sfx.enabled;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <MacWindow k={k} lift={captionsOn && CONFIG.window.enabled ? 26 : 0}>
        {scenes.map((s, i) => {
          // the last scene keeps playing under the closing fade
          const extra = i === scenes.length - 1 ? TOTAL_FRAMES - (s.startFrame + s.durationFrames) : 0;
          return (
            <Sequence key={s.id} from={s.startFrame} durationInFrames={s.durationFrames + extra}>
              <Shell scene={s} index={i} extraFrames={extra} />
            </Sequence>
          );
        })}
        {captionsOn && !CONFIG.window.enabled ? <Captions k={k} /> : null}
      </MacWindow>
      {captionsOn && CONFIG.window.enabled ? <Captions k={k} /> : null}
      {titled.map((s) => {
        const from = (s.titleStartFrame as number) + Math.round(0.25 * FPS);
        const frames = Math.max(12, Math.round(CONFIG.titleCard.holdSeconds * FPS) - Math.round(0.3 * FPS));
        return (
          <Sequence key={'t-' + s.id} from={from} durationInFrames={frames}>
            <Title words={s.title as string[]} durationFrames={frames} />
          </Sequence>
        );
      })}
      {scenes.map((s) => (
        <Sequence key={'v-' + s.id} from={s.voiceStartFrame}>
          <Audio src={staticFile(`voice/${s.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
      {sfxOn && SFX.click ? scenes.flatMap((s) => (s.clicks ?? []).map((c, i) => (
        <Sequence key={'c-' + s.id + i} from={s.startFrame + Math.round(s.toOut(c.clip, c.at) * FPS)}>
          <Audio src={staticFile('sfx/click.wav')} volume={CONFIG.sfx.clickVolume} />
        </Sequence>
      ))) : null}
      {sfxOn && SFX.whoosh ? titled.map((s) => (
        <Sequence key={'w-' + s.id} from={Math.max(0, (s.titleStartFrame as number) - Math.round(0.2 * FPS))}>
          <Audio src={staticFile('sfx/whoosh.wav')} volume={CONFIG.sfx.whooshVolume} />
        </Sequence>
      )) : null}
      {track && musicStarts.map((start, i) => (
        <Sequence key={'m' + i} from={start} durationInFrames={MUSIC_FRAMES}>
          <Audio
            src={staticFile(`music/${track.file}`)}
            volume={(local) => {
              const edgeIn = i === 0 ? 1 : interpolate(local, [0, MUSIC_OVERLAP], [0, 1], { extrapolateRight: 'clamp' });
              const edgeOut = interpolate(local, [MUSIC_FRAMES - MUSIC_OVERLAP, MUSIC_FRAMES], [1, 0], { extrapolateLeft: 'clamp' });
              return musicLevel(start + local) * edgeIn * edgeOut;
            }}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
