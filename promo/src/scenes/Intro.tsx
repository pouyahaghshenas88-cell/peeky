import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Logo} from '../components/Logo';
import {bezierEase} from '../components/ease';
import {COLOR, FONT} from '../theme';
import {EASE, f} from '../timing';

// 00:00 - 00:04  Brand introduction. The icon resolves, the name rises out of a mask,
// the tagline follows, and the scene dissolves into the live interface (the capture starts at 2.8 s).
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const tagIn = bezierEase(interpolate(frame, [f(2.0), f(2.9)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), EASE);
  const out = interpolate(frame, [f(3.5), f(4.0)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: out, justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
      <div style={{transform: 'translateY(-40px)'}}>
        <Logo start={f(0.3)} size={170} wordSize={150} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: '62%',
          fontSize: 27,
          fontWeight: 400,
          letterSpacing: 0.2,
          color: COLOR.inkDim,
          opacity: tagIn,
          transform: `translateY(${(1 - tagIn) * 14}px)`,
        }}
      >
        The dynamic island for your desktop
      </div>
    </AbsoluteFill>
  );
};
