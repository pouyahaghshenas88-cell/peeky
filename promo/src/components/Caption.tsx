import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLOR, FONT} from '../theme';
import {EASE} from '../timing';
import {bezierEase} from './ease';

// Lower caption: an eyebrow label, a headline and one supporting line.
// It enters with a soft rise and mask reveal, holds, and leaves with a quicker fade.
// `start` / `end` are frames relative to the enclosing Sequence.
export const Caption: React.FC<{
  eyebrow: string;
  title: string;
  body?: string;
  start: number;
  end: number;
  accent?: string;
  align?: 'left' | 'center';
  bottom?: number;
}> = ({eyebrow, title, body, start, end, accent = COLOR.inkDim, align = 'center', bottom = 118}) => {
  const frame = useCurrentFrame();
  const inP = bezierEase(interpolate(frame, [start, start + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), EASE);
  const outP = interpolate(frame, [end - 12, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const alpha = Math.min(inP, outP);
  const rise = (1 - inP) * 22 - (1 - outP) * 10;
  const reveal = interpolate(inP, [0, 1], [100, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        textAlign: align,
        padding: '0 160px',
        opacity: alpha,
        transform: `translateY(${rise}px)`,
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          fontSize: 17,
          letterSpacing: 4.2,
          textTransform: 'uppercase',
          color: accent,
          fontWeight: 600,
          clipPath: `inset(0 ${reveal}% 0 0)`,
          marginBottom: 14,
        }}
      >
        {eyebrow}
      </div>
      <div
        style={{
          fontSize: 50,
          lineHeight: 1.1,
          fontWeight: 600,
          letterSpacing: -1.2,
          color: COLOR.ink,
          textShadow: '0 6px 40px rgba(0,0,0,0.55)',
        }}
      >
        {title}
      </div>
      {body ? (
        <div
          style={{
            marginTop: 14,
            fontSize: 22,
            fontWeight: 400,
            lineHeight: 1.45,
            color: COLOR.inkDim,
            maxWidth: 980,
          }}
        >
          {body}
        </div>
      ) : null}
    </div>
  );
};
