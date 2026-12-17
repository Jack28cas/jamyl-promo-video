import React from 'react';
import { Composition } from 'remotion';
import { Promo } from './Promo';
import { CONFIG, TOTAL_FRAMES } from './timeline';

export const Root: React.FC = () => (
  <Composition id="Promo" component={Promo} durationInFrames={TOTAL_FRAMES} fps={CONFIG.fps} width={CONFIG.width} height={CONFIG.height} />
);
