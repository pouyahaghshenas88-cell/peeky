import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Backdrop} from './components/Backdrop';
import {Caption} from './components/Caption';
import {keyed} from './components/ease';
import {IronIris, ReactorHUD, SpiderWipe, WebCorner} from './components/Themed';
import {Intro} from './scenes/Intro';
import {Outro} from './scenes/Outro';
import {COLOR, FONT} from './theme';
import {EASE_IN_OUT, HEIGHT, WIDTH, DURATION_FRAMES, f, FPS} from './timing';

/*
 * Peeky promo, 40 s, 1920x1080, 30 fps.
 *
 * Layer 1  Backdrop                  flat desk colour with a faint light
 * Layer 2  UI capture (full bleed)   the REAL ui/ of this repository, recorded frame-by-frame
 *                                    by promo/capture/capture.cjs (see README). Camera moves are
 *                                    scale + origin keyframes applied to this layer.
 * Layer 3  Overlays                  theme transitions, HUD and web drawings, captions
 * Layer 4  Audio                     music bed + one-shot sound design (promo/audio)
 *
 * All times are absolute seconds on the 40 s timeline.
 */

// Camera: [seconds, scale, origin-x, origin-y] in the 1920x1080 frame. The panel scenes (21-25 s) focus lower.
const CAM_T = [0, 4.0, 5.2, 8.2, 9.0, 12.0, 12.8, 16.4, 17.4, 20.2, 21.0, 24.8, 25.9, 29.4, 31.4, 34.6, 35.6, 40] as const;
const CAM_S = [1.0, 1.0, 1.15, 1.15, 1.25, 1.25, 1.3, 1.3, 1.2, 1.2, 1.2, 1.2, 1.0, 1.12, 1.22, 1.22, 1.0, 1.0] as const;
const CAM_X = [960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960, 960] as const;
// origins at the top edge keep the pill fully inside the frame while it zooms
const CAM_Y = [0, 0, 0, 0, 0, 0, 0, 0, 330, 330, 330, 330, 0, 0, 0, 0, 0, 0] as const;
const camKeys = (vals: readonly number[]) => CAM_T.map((t, i) => [t, vals[i]] as const);

const CAPTIONS: Array<{a: number; b: number; eyebrow: string; title: string; body?: string; accent?: string}> = [
  {a: 4.4, b: 8.7, eyebrow: '01 · Dynamic island', title: 'One small pill, always at the top.', body: 'Hover it to open the tray: time, date, battery, network and your tools.'},
  {a: 9.2, b: 12.5, eyebrow: '02 · Now playing', title: 'Your music, right on the pill.', body: 'Cover, title, artist and playback controls, with a theme that moves to the sound.'},
  {a: 12.8, b: 16.6, eyebrow: '03 · Notifications & codes', title: 'Login codes, copied in one click.', body: 'Verification codes are detected on the pill, with a copy button right beside them.'},
  {a: 17.4, b: 20.6, eyebrow: '04 · Clipboard history', title: 'Everything you copied, one tap away.', body: 'Pin what matters. Your clipboard history stays on your computer.'},
  {a: 21.2, b: 24.9, eyebrow: '05 · Phone transfer', title: 'Scan once. Send files to your phone.', body: 'Same Wi-Fi, nothing to install. Files and text travel both ways.'},
  {a: 26.3, b: 29.4, eyebrow: '06 · Built-in theme', title: 'Spider-Man', body: 'Red and blue silk, a hanging spider and a suit weave, all on the pill.', accent: '#7fb6ef'},
  {a: 30.9, b: 34.5, eyebrow: '07 · Built-in theme', title: 'Iron Man', body: 'Gold and red armour, with an arc reactor that wakes when you point at it.', accent: COLOR.ironGold},
];

export const Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;

  const scale = keyed(sec, camKeys(CAM_S), EASE_IN_OUT);
  const ox = keyed(sec, camKeys(CAM_X), EASE_IN_OUT);
  const oy = keyed(sec, camKeys(CAM_Y), EASE_IN_OUT);

  // the capture is hidden for the intro and fades out before the final card
  const captureOpacity = interpolate(frame, [f(2.8), f(3.6), f(36.2), f(37.0)], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // the sound bed: in with the intro, out at the end
  const musicVolume = (fr: number) =>
    interpolate(fr, [0, f(1.5), f(37.5), f(40)], [0, 0.9, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: COLOR.bg, fontFamily: FONT}}>
      <Backdrop />

      <OffthreadVideo
        src={staticFile('media/ui-capture.mp4')}
        muted
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: WIDTH,
          height: (WIDTH * 1200) / 2000,
          opacity: captureOpacity,
          transform: `scale(${scale})`,
          transformOrigin: `${ox}px ${oy}px`,
        }}
      />

      {/* soft edge darkening over the live interface, so the island reads as a light source */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)',
          opacity: captureOpacity,
        }}
      />

      {/* 00:00 - 00:04 */}
      <Sequence from={0} durationInFrames={f(4.0)}>
        <Intro />
      </Sequence>

      {/* 00:25 - 00:30 Spider-Man: the theme's red and blue cover the frame, the skin changes under them */}
      <Sequence from={f(25.0)} durationInFrames={f(26.8) - f(25.0)}>
        <SpiderWipe cover={f(25.5) - f(25.0)} reveal={f(25.95) - f(25.0)} end={f(26.6) - f(25.0)} />
      </Sequence>
      <Sequence from={f(26.2)} durationInFrames={f(29.8) - f(26.2)}>
        <WebCorner start={0} end={f(29.8) - f(26.2)} corner="tl" />
      </Sequence>
      <Sequence from={f(26.2)} durationInFrames={f(29.8) - f(26.2)}>
        <WebCorner start={0} end={f(29.8) - f(26.2)} corner="br" />
      </Sequence>

      {/* 00:29 - 00:31 Iron Man: visor iris closes, skin changes, iris opens */}
      <Sequence from={f(29.2)} durationInFrames={f(31.2) - f(29.2)}>
        <IronIris
          closeFrom={f(29.3) - f(29.2)}
          closeTo={f(30.1) - f(29.2)}
          openFrom={f(30.2) - f(29.2)}
          openTo={f(31.0) - f(29.2)}
          maxR={1300}
        />
      </Sequence>

      {/* 00:30 - 00:35 Iron Man HUD */}
      <Sequence from={f(30.6)} durationInFrames={f(34.8) - f(30.6)}>
        <ReactorHUD start={0} end={f(34.8) - f(30.6)} />
      </Sequence>

      {/* captions */}
      {CAPTIONS.map((c) => (
        <Sequence key={c.eyebrow} from={f(c.a)} durationInFrames={f(c.b) - f(c.a)}>
          <Caption
            eyebrow={c.eyebrow}
            title={c.title}
            body={c.body}
            accent={c.accent}
            start={0}
            end={f(c.b) - f(c.a)}
          />
        </Sequence>
      ))}

      {/* 00:35 - 00:40 */}
      <Sequence from={f(35.6)} durationInFrames={DURATION_FRAMES - f(35.6)}>
        <Outro />
      </Sequence>

      {/* audio */}
      <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
      <Audio src={staticFile('audio/sfx.wav')} volume={1} />
    </AbsoluteFill>
  );
};

export const PROMO_HEIGHT = HEIGHT;
