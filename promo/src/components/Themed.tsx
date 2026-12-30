import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLOR} from '../theme';
import {EASE, EASE_IN_OUT, WIDTH, HEIGHT} from '../timing';
import {bezierEase} from './ease';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const prog = (frame: number, a: number, b: number, curve: readonly number[] = EASE) =>
  bezierEase(interpolate(frame, [a, b], [0, 1], clamp), curve);

// A spider-web drawing: radial silk, concentric rings with a slight sag. Pure SVG, drawn from the
// centre outwards with `draw` (0..1) so it can be animated.
export const WebArt: React.FC<{size: number; draw: number; stroke: string; opacity: number; spokes?: number; rings?: number}> = ({
  size,
  draw,
  stroke,
  opacity,
  spokes = 14,
  rings = 9,
}) => {
  const c = 200;
  const lines = Array.from({length: spokes}, (_, i) => {
    const a = (i / spokes) * Math.PI * 2 - Math.PI / 2;
    return {x: c + Math.cos(a) * 196, y: c + Math.sin(a) * 196};
  });
  const ringPaths = Array.from({length: rings}, (_, r) => {
    const rad = 22 + (r + 1) * (176 / rings);
    const pts = Array.from({length: spokes + 1}, (_, i) => {
      const a = (i / spokes) * Math.PI * 2 - Math.PI / 2;
      const sag = 1 + 0.018 * Math.sin(i * 1.7 + r);
      return `${i === 0 ? 'M' : 'L'}${(c + Math.cos(a) * rad * sag).toFixed(2)} ${(c + Math.sin(a) * rad * sag).toFixed(2)}`;
    });
    return {d: pts.join(' ') + 'Z', len: 2 * Math.PI * rad + 40};
  });
  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{opacity, overflow: 'visible'}}>
      {lines.map((l, i) => (
        <line
          key={i}
          x1={c}
          y1={c}
          x2={c + (l.x - c) * draw}
          y2={c + (l.y - c) * draw}
          stroke={stroke}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      ))}
      {ringPaths.map((r, i) => {
        const local = Math.min(1, Math.max(0, draw * rings - i));
        return (
          <path
            key={i}
            d={r.d}
            fill="none"
            stroke={stroke}
            strokeWidth={1}
            strokeLinejoin="round"
            strokeDasharray={r.len}
            strokeDashoffset={r.len * (1 - local)}
          />
        );
      })}
    </svg>
  );
};

// Spider-Man transition: the frame is covered by the theme's own red and blue (THEMES.spider.pal),
// two halves slide in from the sides, meet, and the new skin is revealed as they slide away.
// Frames are relative to the start of the transition.
export const SpiderWipe: React.FC<{cover: number; reveal: number; end: number}> = ({cover, reveal, end}) => {
  const frame = useCurrentFrame();
  const inP = prog(frame, 0, cover, EASE_IN_OUT);
  const outP = prog(frame, reveal, end, EASE_IN_OUT);
  const left = -(1 - inP) * 100 - outP * 100;
  const right = (1 - inP) * 100 + outP * 100;
  if (frame > end) return null;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: '50%', height: '100%', background: COLOR.spiderRed, transform: `translateX(${left}%)`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', right: -160, bottom: -160, opacity: 0.2}}>
          <WebArt size={620} draw={1} stroke="#ffffff" opacity={1} />
        </div>
      </div>
      <div style={{position: 'absolute', right: 0, top: 0, width: '50%', height: '100%', background: COLOR.spiderBlue, transform: `translateX(${right}%)`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -160, top: -160, opacity: 0.2}}>
          <WebArt size={620} draw={1} stroke="#ffffff" opacity={1} />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: WIDTH / 2 - 1,
          top: 0,
          width: 2,
          height: HEIGHT,
          background: 'rgba(255,255,255,0.7)',
          opacity: inP * (1 - outP),
        }}
      />
    </div>
  );
};

// Iron Man transition: a dark-red visor iris closes over the frame, the skin changes under it,
// then it opens again. A gold ring rides the edge of the iris.
export const IronIris: React.FC<{closeFrom: number; closeTo: number; openFrom: number; openTo: number; maxR: number}> = ({
  closeFrom,
  closeTo,
  openFrom,
  openTo,
  maxR,
}) => {
  const frame = useCurrentFrame();
  const closing = prog(frame, closeFrom, closeTo, EASE_IN_OUT);
  const opening = prog(frame, openFrom, openTo, EASE_IN_OUT);
  const r = frame < openFrom ? maxR * (1 - closing) : maxR * opening;
  if (frame < closeFrom - 2 || frame > openTo + 2) return null;
  const ringOpacity = frame < openFrom ? closing : 1 - opening;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 50%, #2a0a0b 0%, #120506 55%, #050405 100%)',
          WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 1.5}px)`,
          maskImage: `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 1.5}px)`,
        }}
      />
      <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={WIDTH / 2} cy={HEIGHT / 2} r={Math.max(0, r)} fill="none" stroke={COLOR.ironGold} strokeWidth={3} opacity={0.85 * ringOpacity} />
        <circle cx={WIDTH / 2} cy={HEIGHT / 2} r={Math.max(0, r - 14)} fill="none" stroke={COLOR.ironCyan} strokeWidth={1} strokeDasharray="2 14" opacity={0.5 * ringOpacity} />
      </svg>
    </div>
  );
};

// Iron Man HUD: a faint arc-reactor drawing at the right edge, slowly turning, with gold and cyan ticks.
export const ReactorHUD: React.FC<{start: number; end: number}> = ({start, end}) => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [start, start + 20], [0, 1], clamp);
  const b = interpolate(frame, [end - 20, end], [1, 0], clamp);
  const op = Math.min(a, b);
  const spin = (frame - start) * 1.1;
  const size = 520;
  const R = size / 2;
  const ticks = Array.from({length: 48}, (_, i) => {
    const ang = (i / 48) * Math.PI * 2;
    const r1 = R - 14, r2 = R - (i % 4 === 0 ? 30 : 22);
    return {x1: R + Math.cos(ang) * r1, y1: R + Math.sin(ang) * r1, x2: R + Math.cos(ang) * r2, y2: R + Math.sin(ang) * r2};
  });
  return (
    <div style={{position: 'absolute', right: 110, top: 300, width: size, height: size, opacity: op * 0.42, pointerEvents: 'none'}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={R} cy={R} r={R - 4} fill="none" stroke={COLOR.ironGold} strokeWidth={1.2} strokeDasharray="6 10" transform={`rotate(${spin * 0.4} ${R} ${R})`} />
        <circle cx={R} cy={R} r={R - 60} fill="none" stroke={COLOR.ironCyan} strokeWidth={1} strokeDasharray="120 30 40 60" transform={`rotate(${-spin} ${R} ${R})`} />
        <circle cx={R} cy={R} r={R - 110} fill="none" stroke={COLOR.ironGold} strokeWidth={2} strokeDasharray="200 20 90 30" transform={`rotate(${spin * 0.7} ${R} ${R})`} />
        {ticks.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={i % 4 === 0 ? COLOR.ironGold : COLOR.ironCyan} strokeWidth={i % 4 === 0 ? 2 : 1} />
        ))}
        <circle cx={R} cy={R} r={70} fill="none" stroke={COLOR.ironRed} strokeWidth={2} opacity={0.9} />
        <circle cx={R} cy={R} r={22} fill={COLOR.ironCyan} opacity={0.5 + 0.2 * Math.sin(frame / 6)} />
      </svg>
    </div>
  );
};

// Spider-Man corner web, drawn in during the theme scene.
export const WebCorner: React.FC<{start: number; end: number; corner: 'tl' | 'br'}> = ({start, end, corner}) => {
  const frame = useCurrentFrame();
  const a = prog(frame, start, start + 40);
  const b = interpolate(frame, [end - 18, end], [1, 0], clamp);
  const style: React.CSSProperties =
    corner === 'tl' ? {left: -150, top: -150} : {right: -150, bottom: -150};
  return (
    <div style={{position: 'absolute', ...style, opacity: Math.min(a, b), pointerEvents: 'none'}}>
      <WebArt size={560} draw={a} stroke="rgba(255,255,255,0.9)" opacity={0.13} />
    </div>
  );
};
