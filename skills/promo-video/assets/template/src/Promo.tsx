import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import musicData from './data/music.json';
import { ClipsScene } from './scenes';
import { MacWindow } from './MacWindow';
import { CONFIG, FADE, FPS, TOTAL_FRAMES, Scene, scenes, voiceWindows } from './timeline';

const Shell: React.FC<{ scene: Scene; index: number; extraFrames: number }> = ({ scene, index, extraFrames }) => {
  const frame = useCurrentFrame();
  // a scene fades in over the previous one, which keeps playing underneath
  const o = index === 0 ? 1 : interpolate(frame, [0, Math.round(FADE * FPS)], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <ClipsScene scene={{ ...scene, durationFrames: scene.durationFrames + extraFrames }} />
    </AbsoluteFill>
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
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <MacWindow>
        {scenes.map((s, i) => {
          // the last scene keeps playing under the closing fade
          const extra = i === scenes.length - 1 ? TOTAL_FRAMES - (s.startFrame + s.durationFrames) : 0;
          return (
            <Sequence key={s.id} from={s.startFrame} durationInFrames={s.durationFrames + extra}>
              <Shell scene={s} index={i} extraFrames={extra} />
            </Sequence>
          );
        })}
      </MacWindow>
      {scenes.map((s) => (
        <Sequence key={'v-' + s.id} from={s.voiceStartFrame}>
          <Audio src={staticFile(`voice/${s.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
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
