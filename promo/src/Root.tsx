import React from 'react';
import {Composition} from 'remotion';
import {Promo} from './Promo';
import {DURATION_FRAMES, FPS, HEIGHT, WIDTH} from './timing';

export const Root: React.FC = () => (
  <Composition
    id="PeekyPromo"
    component={Promo}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
