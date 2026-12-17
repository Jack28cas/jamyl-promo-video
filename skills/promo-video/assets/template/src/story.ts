// THE STORY: scene by scene, which pieces of which recordings are shown while the narrator speaks.
// Replace the example below with your own scenes. The ids must match narration.json.
//
// Each piece (seg) takes seconds [from, to] of a recording and plays them at `rate` (2 = twice as fast).
// Choose rates so the picture follows the sentence: slow where the action matters, fast while waiting.
// `zoom` adds a slow push-in towards a point (ox, oy are percentages of the frame).
// A scene lasts as long as the longer of its pieces and delay + narration + tail.
import type { SceneDef } from './timeline';
import { mk, end } from './clips';

export const defs: SceneDef[] = [
  {
    id: 's1-demo', delay: 0.3, tail: 0.4,
    segs: [
      { clip: 'demo', from: mk('demo', 'ready'), to: mk('demo', 'typed'), rate: 1.2 },
      { clip: 'demo', from: mk('demo', 'typed'), to: end('demo'), rate: 1, zoom: { scale: 1.12, ox: 50, oy: 45 } },
    ],
  },
];
