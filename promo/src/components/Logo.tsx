import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {COLOR, FONT} from '../theme';
import {EASE} from '../timing';
import {bezierEase} from './ease';

// The real app icon (src-tauri/icons/icon.png) with the wordmark "Peeky".
// Reveal: the icon resolves from a soft blur and scale, then the letters rise out of a mask.
export const Logo: React.FC<{start: number; size?: number; wordSize?: number; showWord?: boolean}> = ({
  start,
  size = 150,
  wordSize = 120,
  showWord = true,
}) => {
  const frame = useCurrentFrame();
  const p = bezierEase(interpolate(frame, [start, start + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), EASE);
  const word = bezierEase(interpolate(frame, [start + 14, start + 44], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), EASE);
  const letters = 'Peeky'.split('');

  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 34, fontFamily: FONT}}>
      <div style={{position: 'relative', width: size, height: size}}>
        <div
          style={{
            position: 'absolute',
            inset: -size * 0.25,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.16), rgba(255,255,255,0) 62%)',
            opacity: p,
          }}
        />
        <Img
          src={staticFile('brand/icon.png')}
          style={{
            width: size,
            height: size,
            borderRadius: size * 0.22,
            opacity: p,
            transform: `scale(${0.82 + 0.18 * p})`,
            filter: `blur(${(1 - p) * 14}px)`,
            boxShadow: '0 30px 70px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.1)',
          }}
        />
      </div>
      {showWord ? (
        <div style={{display: 'flex', overflow: 'hidden', paddingBottom: 14}}>
          {letters.map((ch, i) => {
            const q = bezierEase(
              interpolate(word, [i * 0.1, Math.min(1, i * 0.1 + 0.55)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
              EASE,
            );
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontSize: wordSize,
                  fontWeight: 600,
                  letterSpacing: -wordSize * 0.035,
                  color: COLOR.ink,
                  transform: `translateY(${(1 - q) * 110}%)`,
                  opacity: q,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
