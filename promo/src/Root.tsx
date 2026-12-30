import React from 'react';
import {Composition} from 'remotion';
import {Promo} from './Promo';
import {TourPromo} from './TourPromo';
import {DURATION_FRAMES, FPS, HEIGHT, WIDTH} from './timing';

export const Root: React.FC = () => (
  <>
    <Composition
      id="PeekyPromo"
      component={Promo}
      durationInFrames={DURATION_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="PeekyTour"
      component={TourPromo}
      durationInFrames={30 * FPS}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  </>
);
