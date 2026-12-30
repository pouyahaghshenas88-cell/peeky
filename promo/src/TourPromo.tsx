import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Backdrop} from './components/Backdrop';
import {keyed} from './components/ease';
import {COLOR, FONT} from './theme';
import {EASE, EASE_IN_OUT, FPS, f} from './timing';

/*
 * 30-second full product tour. Every label below maps to an event in capture/tour.cjs, which drives the
 * real ui/ code. Items marked demo are staged with sample data that the native backend would normally
 * supply (screen recording, OCR, QR, phone transfer, monitor readings, vault entries, downloads).
 */

// Camera: [start, end, scale, origin-x, origin-y] in the 1920x1080 frame.
// The capture is 2000x1200 (1000x600 CSS px at 2x). Pill-only moments are zoomed; panels are shown at 1x.
type Cam = [number, number, number, number, number];
const PILL: [number, number] = [960, 60];
const CAMS: Cam[] = [
  [0.0, 0.9, 1.15, PILL[0], PILL[1]],
  [0.9, 2.2, 1.0, 960, 0],        // settings
  [2.3, 3.5, 1.3, PILL[0], PILL[1]],
  [3.6, 5.9, 1.25, PILL[0], 60],
  [5.9, 8.9, 1.25, PILL[0], 60],
  [8.9, 9.3, 1.1, PILL[0], PILL[1]],
  [9.4, 12.3, 1.3, PILL[0], PILL[1]],
  [12.4, 13.0, 1.2, PILL[0], PILL[1]],
  [13.1, 14.4, 1.3, PILL[0], PILL[1]],
  [14.5, 15.9, 1.3, PILL[0], PILL[1]],
  [16.1, 17.1, 1.1, PILL[0], PILL[1]],
  [17.2, 20.3, 1.2, PILL[0], PILL[1]],
  [20.4, 21.7, 1.3, PILL[0], PILL[1]],
  [21.8, 22.7, 1.1, PILL[0], PILL[1]],
  [22.8, 23.3, 1.3, PILL[0], PILL[1]],
  [23.4, 24.1, 1.3, PILL[0], PILL[1]],
  [24.2, 26.7, 1.0, 960, 0],      // phone beam panel
  [26.8, 28.7, 1.0, 960, 0],      // system monitor panel
  [28.8, 30.0, 1.0, 960, 0],      // password vault panel
];

// Strictly increasing keys: each camera segment holds its value for 0.25 s, then eases toward the next one.
const camKeys = (pick: (c: Cam) => number) => {
  const keys: Array<readonly [number, number]> = [];
  CAMS.forEach((c) => {
    keys.push([c[0], pick(c)]);
    keys.push([c[0] + 0.25, pick(c)]);
  });
  return keys;
};

type Label = {a: number; b: number; eyebrow: string; title: string; demo?: boolean};
const LABELS: Label[] = [
  {a: 0.0, b: 0.9, eyebrow: 'Media', title: 'Now playing, with controls'},
  {a: 0.9, b: 2.2, eyebrow: 'Settings', title: 'Look, eyes and behaviour in one place'},
  {a: 2.3, b: 3.5, eyebrow: 'Toolbar', title: 'Time, battery, network and your tools'},
  {a: 3.6, b: 5.9, eyebrow: 'Themes', title: 'Liquid skins, one tap each'},
  {a: 5.9, b: 6.9, eyebrow: 'Themes · Spider-Man', title: 'Red and blue web on the pill'},
  {a: 6.9, b: 7.9, eyebrow: 'Themes · Iron Man', title: 'Gold and red armour'},
  {a: 7.9, b: 8.9, eyebrow: 'Eyes', title: 'Robot, cat and visor styles'},
  {a: 9.4, b: 10.5, eyebrow: 'Notifications', title: 'Login codes detected, copied in one click'},
  {a: 10.6, b: 11.3, eyebrow: 'Keyboard', title: 'Fix the wrong keyboard language'},
  {a: 11.4, b: 12.3, eyebrow: 'Microphone & status', title: 'Global mute, shown as a status dot'},
  {a: 12.4, b: 13.0, eyebrow: 'Screenshot pin', title: 'Pin a region above your work'},
  {a: 13.1, b: 13.7, eyebrow: 'OCR', title: 'Copy text from the screen', demo: true},
  {a: 13.8, b: 14.4, eyebrow: 'QR code', title: 'Scan a code into a link', demo: true},
  {a: 14.5, b: 15.9, eyebrow: 'Screen recording', title: 'Record the screen (Windows only)', demo: true},
  {a: 16.1, b: 17.1, eyebrow: 'Mini command bar', title: 'Search, calculate, run an action'},
  {a: 17.2, b: 20.3, eyebrow: 'Notes & reminders', title: 'Type a note, set a reminder'},
  {a: 20.4, b: 21.7, eyebrow: 'Timers & power', title: 'Shutdown timer on the pill'},
  {a: 21.8, b: 22.7, eyebrow: 'File shelf', title: 'Drop files on the pill, they wait there'},
  {a: 22.8, b: 23.3, eyebrow: 'Smart copy', title: 'Links and codes get one action'},
  {a: 23.4, b: 24.1, eyebrow: 'Downloads', title: 'Progress and speed on the pill', demo: true},
  {a: 24.2, b: 26.7, eyebrow: 'Phone beam', title: 'Scan once, send files to your phone', demo: true},
  {a: 26.8, b: 28.7, eyebrow: 'System monitor', title: 'CPU, memory, disk, network, GPU', demo: true},
  {a: 28.8, b: 30.0, eyebrow: 'Password manager', title: 'Local vault with fictional entries', demo: true},
];

const Overlay: React.FC<{label: Label; index: number}> = ({label, index}) => {
  const frame = useCurrentFrame();   // relative to the label's Sequence
  const dur = label.b - label.a;
  const local = frame / FPS;
  const inP = interpolate(local, [0, 0.22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const outP = interpolate(local, [dur - 0.18, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const o = Math.min(inP, outP);
  const rise = (1 - inP) * 14;
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        bottom: 96,
        opacity: o,
        transform: `translateY(${rise}px)`,
        fontFamily: FONT,
        color: COLOR.ink,
        maxWidth: 1000,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10}}>
        <div style={{fontSize: 20, letterSpacing: 2, textTransform: 'uppercase', color: COLOR.inkDim}}>
          {String(index + 1).padStart(2, '0')} / {LABELS.length} · {label.eyebrow}
        </div>
        {label.demo ? (
          <div
            style={{
              fontSize: 17,
              letterSpacing: 1.5,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'rgba(232,190,98,0.16)',
              border: `1px solid ${COLOR.ironGold}`,
              color: COLOR.ironGold,
              textTransform: 'uppercase',
            }}
          >
            Demo data
          </div>
        ) : null}
      </div>
      <div style={{fontSize: 58, fontWeight: 650, lineHeight: 1.08, letterSpacing: -0.5}}>{label.title}</div>
    </div>
  );
};

export const TourPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;

  const scale = keyed(sec, camKeys((c) => c[2]), EASE_IN_OUT);
  const ox = keyed(sec, camKeys((c) => c[3]), EASE_IN_OUT);
  const oy = keyed(sec, camKeys((c) => c[4]), EASE_IN_OUT);

  // the sound bed: in with the first frame, out at the end
  const musicVolume = interpolate(frame, [0, f(0.6), f(29.4), f(30)], [0, 0.85, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{background: COLOR.bg, fontFamily: FONT, overflow: 'hidden'}}>
      <Backdrop />

      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1920,
            height: 1152,
            transform: `scale(${scale})`,
            transformOrigin: `${ox}px ${oy}px`,
          }}
        >
          <OffthreadVideo src={staticFile('media/tour-capture.mp4')} style={{width: 1920, height: 1152}} />
        </div>
      </AbsoluteFill>

      {LABELS.map((l, i) => (
        <Sequence key={i} from={f(l.a)} durationInFrames={f(l.b) - f(l.a)}>
          <Overlay label={l} index={i} />
        </Sequence>
      ))}

      <Audio src={staticFile('audio/tour-music.wav')} volume={musicVolume} />
      <Audio src={staticFile('audio/tour-sfx.wav')} volume={0.9} />
    </AbsoluteFill>
  );
};
