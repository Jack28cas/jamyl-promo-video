// THE STORY: scene by scene, which pieces of which recordings are shown while the narrator speaks.
// Replace the example below with your own scenes. The ids must match narration.json.
//
// Each piece (seg) takes seconds [from, to] of a recording and plays them at `rate` (2 = twice as fast).
// Choose rates so the picture follows the sentence: slow where the action matters, fast while waiting.
// A scene lasts as long as the longer of its pieces and delay + narration + tail.
//
// Optional per scene (all times are SECONDS OF THE RECORDING, so changing a rate does not break them):
//   cam    camera positions. { clip, at, cx, cy, s } = at that moment the camera is centered on (cx, cy) video pixels
//          with zoom s. The camera holds, then glides to arrive on time. Without cam, a seg can use a simple `zoom`.
//   spots  dim everything but a circle around (x, y): a soft "look here". No boxes or outlines, they look artificial.
//   clicks click sounds at the moments a button is pressed.
//   title  a short title shown BEFORE this scene (not the first): the window tucks away, the words appear, the window returns.
import type { SceneDef } from './timeline';
import { mk, end } from './clips';

const WIDE = { cx: 960, cy: 540, s: 1 };

export const defs: SceneDef[] = [
  {
    id: 's1-demo', delay: 0.3, tail: 0.4,
    segs: [{ clip: 'demo', from: mk('demo', 'ready'), to: mk('demo', 'clicked') - 0.3, rate: 1.1 }],
    cam: [
      { clip: 'demo', at: mk('demo', 'ready'), ...WIDE },
      { clip: 'demo', at: mk('demo', 'typed') + 0.2, cx: 960, cy: 566, s: 1.5 },
    ],
    spots: [{ clip: 'demo', t0: mk('demo', 'typed'), t1: mk('demo', 'clicked') - 0.3, x: 563, y: 651, r: 90 }],
    clicks: [{ clip: 'demo', at: mk('demo', 'clicked') - 0.05 }],
  },
  {
    id: 's2-result', delay: 0.3, tail: 0.4,
    title: ['Then', 'it', 'says', 'hello'],
    segs: [{ clip: 'demo', from: mk('demo', 'clicked') - 0.3, to: end('demo'), rate: 0.5 }],
    cam: [
      { clip: 'demo', at: mk('demo', 'clicked') - 0.3, cx: 960, cy: 566, s: 1.5 },
      { clip: 'demo', at: mk('demo', 'clicked') + 0.6, cx: 760, cy: 640, s: 1.7 },
    ],
  },
];
