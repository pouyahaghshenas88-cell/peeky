import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {COLOR} from '../theme';
import {WIDTH, HEIGHT} from '../timing';

// The dark "desk" behind everything. A near-black base, a faint cool light from above
// and a slow sweep of light so the frame never feels static. Kept very low-contrast on purpose.
export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const sweep = interpolate(frame, [0, 1200], [-30, 130]);
  return (
    <div style={{position: 'absolute', inset: 0, background: COLOR.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 900px 380px at 50% -4%, rgba(255,255,255,0.075), rgba(255,255,255,0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: WIDTH,
          height: HEIGHT,
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,255,255,0.028) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </div>
  );
};
