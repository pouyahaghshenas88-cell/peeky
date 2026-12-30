import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Logo} from '../components/Logo';
import {bezierEase} from '../components/ease';
import {COLOR, FONT} from '../theme';
import {EASE, f} from '../timing';

// 00:35 - 00:40  Final brand card (times are absolute seconds on the 40 s timeline), after the primary (black) look returns in the capture.
// Timed so the logo lands on the final chord (36.6 s), and the card holds for the last 2 s.
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const line = (a: number, b: number) =>
    bezierEase(interpolate(frame, [f(a - 35.6), f(b - 35.6)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), EASE);
  const meta = line(37.9, 38.9);
  const tag = line(37.2, 38.2);
  const fadeIn = interpolate(frame, [f(36.1 - 35.6), f(36.9 - 35.6)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: fadeIn, justifyContent: 'center', alignItems: 'center', fontFamily: FONT}}>
      <div style={{transform: 'translateY(-46px)'}}>
        <Logo start={f(36.5 - 35.6)} size={150} wordSize={132} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: '62%',
          fontSize: 27,
          color: COLOR.inkDim,
          opacity: tag,
          transform: `translateY(${(1 - tag) * 14}px)`,
        }}
      >
        A tiny dynamic island for Windows, macOS and Linux
      </div>
      <div
        style={{
          position: 'absolute',
          top: '71%',
          fontSize: 19,
          letterSpacing: 3,
          textTransform: 'uppercase',
          color: COLOR.inkFaint,
          opacity: meta,
        }}
      >
        Open source · MIT · github.com/pouyahaghshenas88-cell/peeky
      </div>
    </AbsoluteFill>
  );
};
