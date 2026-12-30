/* Deterministic capture of the REAL Peeky UI (ui/) with a scripted demo timeline.
 * - Page clock (Playwright) drives all JS timers / requestAnimationFrame in 1/30 s steps.
 * - CSS transitions and animations are re-timed to the same virtual clock before each frame.
 * - Every frame is a JPEG of the island region, written to OUT_DIR/frame_NNNNN.jpg.
 * Usage: node capture.cjs [outDir] [seconds]
 */
const path = require('path');
const fs = require('fs');
const { chromium: pw } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium');

const OUT = process.argv[2] || '/home/user/build-tmp/frames';
const SECONDS = Number(process.argv[3] || 40);
const FPS = 30;
const UI_URL = process.env.UI_URL || 'http://127.0.0.1:8765/index.html';
const GEN = path.join(__dirname, 'generated');
const beam = JSON.parse(fs.readFileSync(path.join(GEN, 'beam.json'), 'utf8'));
const cover = fs.readFileSync(path.join(GEN, 'cover.png')).toString('base64');
fs.mkdirSync(OUT, { recursive: true });

const baseSettings = {
  skin: 'black', iconSize: 'large', face: 'eyes', visuals: true, musicReact: true,
  toured: true, dndHint: true, autoHide: true, newsSeen: '2.5', otpDetect: true, smartCopy: true,
  musicTheme: 'sky',
};
const clips = [
  { id: 'c1', kind: 'text', preview: 'https://peeky.app/docs/shortcuts', len: 31, pinned: true, ts: Date.now() - 60000 },
  { id: 'c2', kind: 'text', preview: 'Meeting moved to 15:30, room 4B', len: 33, pinned: false, ts: Date.now() - 240000 },
  { id: 'c3', kind: 'text', preview: 'sk_live_•••• (vault)', len: 20, pinned: false, ts: Date.now() - 480000 },
  { id: 'c4', kind: 'text', preview: 'Trip-photos-2026 folder', len: 24, pinned: false, ts: Date.now() - 900000 },
];

// ---- scripted timeline: events fire at the first frame whose time is >= at (seconds)
const S = (fn) => fn; // helper for readability
const setSkin = (skin) => `window.__emit('settings', Object.assign({}, window.__SETTINGS, { skin: ${JSON.stringify(skin)} }));`;
const timeline = [
  { at: 0.0, js: `window.__emit('settings', window.__SETTINGS);` },
  { at: 4.0, js: `window.__emit('cursor', { x: 960, y: 18 });` },       // hover: the tools tray opens
  { at: 6.0, js: `window.__emit('cursor', { x: 960, y: 420 });
                  window.__emit('helper', { t: 'thumb', key: 'demo-1', data: window.__COVER });
                  window.__emit('helper', { t: 'media', active: true, playing: true, title: 'Midnight Drive', artist: 'Nova Lane', pos: 0, dur: 214000, key: 'demo-1', app: 'Spotify', kind: 'Audio' });` },
  { at: 10.6, js: `window.__emit('cursor', { x: 960, y: 18 });` },
  { at: 12.6, js: `window.__emit('cursor', { x: 960, y: 420 });
                  window.__emit('helper', { t: 'notif', id: 'n1', app: 'Telegram', title: 'Login code', body: 'Your verification code is 482913. Do not share it.', aumid: 'telegram', ts: Date.now() });` },
  { at: 12.95, js: `document.querySelector('#n-otp') && document.querySelector('#n-otp').click();` },
  { at: 16.8, js: `window.__emit('cursor', { x: 960, y: 18 });` },
  { at: 17.0, js: `window.__emit('clips', window.__CLIPS); document.querySelector('[data-act="clips"]').click();` },
  { at: 20.4, js: `document.querySelector('[data-act="clips"]').click();` },
  { at: 20.8, js: `window.__emit('cursor', { x: 960, y: 18 });` },
  { at: 20.9, js: `document.querySelector('[data-act="beam"]').click();` },
  { at: 21.4, js: `window.__emit('cursor', { x: 960, y: 420 });` },
  { at: 22.6, js: `window.__emit('beam', { t: 'peer' });` },
  { at: 23.1, js: `window.__beamJob = true;` },
  { at: 25.3, js: `window.__emit('beam', { t: 'done', dir: 'out', name: 'Trip-photos-2026.zip', ok: true }); document.querySelector('[data-act="beam"]').click();` },
  { at: 25.9, js: setSkin('spider') },
  { at: 26.6, js: `window.__emit('cursor', { x: 960, y: 18 });` },
  { at: 29.6, js: `window.__emit('cursor', { x: 960, y: 420 });` },
  { at: 30.2, js: setSkin('jarvis') },
  { at: 30.9, js: `window.__emit('cursor', { x: 960, y: 18 });` },
  { at: 34.6, js: `window.__emit('cursor', { x: 960, y: 420 });` },
  { at: 35.2, js: setSkin('black') },
  { at: 36.0, js: `window.__emit('cursor', { x: 960, y: 18 });` },
  { at: 39.0, js: `window.__emit('cursor', { x: 960, y: 420 });` },
];

(async () => {
  const browser = await pw.launch({ executablePath: await sparticuz.executablePath(), args: sparticuz.args, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.clock.install({ time: new Date('2026-12-30T09:41:00') });
  await page.route('**/bridge.js', (r) => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, 'mock-bridge.js'), 'utf8') }));
  await page.addInitScript(({ s, clips, beam, cover }) => {
    window.__SETTINGS = s; window.__CLIPS = clips; window.__BEAM = beam; window.__COVER = cover;
    document.addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style');
      st.textContent = 'html,body{background:#0b0b0e !important}';
      document.head.appendChild(st);
    });
  }, { s: baseSettings, clips, beam, cover });
  await page.goto(UI_URL);
  await page.waitForFunction(() => window.__handlers && window.__handlers.settings);
  await page.clock.runFor(200);

  // re-time CSS transitions/animations to the virtual clock (they run on the real clock otherwise)
  const SYNC = `(T) => {
    for (const a of document.getAnimations()) {
      if (a.__v === undefined) a.__v = T - (a.currentTime || 0);
      a.pause(); a.currentTime = Math.max(0, T - a.__v);
    }
  }`;

  const total = Math.round(SECONDS * FPS);
  let ti = 0, lastMs = 0;
  const started = Date.now();
  for (let f = 0; f < total; f++) {
    const t = f / FPS;
    while (ti < timeline.length && timeline[ti].at <= t + 1e-6) {
      await page.evaluate(timeline[ti].js);
      ti++;
    }
    // live data that changes per frame
    if (t >= 6.0 && t < 35) {
      const levels = Array.from({ length: 24 }, (_, i) => 0.25 + 0.55 * Math.abs(Math.sin(t * 5.1 + i * 0.6) * Math.cos(t * 2.3 + i * 0.37)));
      await page.evaluate((l) => window.__emit('levels', l), levels);
    }
    if (t >= 23.1 && t < 25.3) {
      const p = Math.min(1, (t - 23.1) / 2.0);
      await page.evaluate((p) => window.__emit('beam', { t: 'progress', dir: 'out', name: 'Trip-photos-2026.zip', p }), p);
    }
    const ms = Math.round((f + 1) * 1000 / FPS);
    await page.clock.runFor(ms - lastMs); lastMs = ms;
    await page.evaluate(`(${SYNC})(${(f + 1) * 1000 / FPS})`);
    const name = path.join(OUT, `frame_${String(f).padStart(5, '0')}.jpg`);
    await page.screenshot({ path: name, type: 'jpeg', quality: 94, clip: { x: 460, y: 0, width: 1000, height: 600 } });
    if (f % 60 === 0) console.log(`frame ${f}/${total} t=${t.toFixed(2)}s elapsed=${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
  await browser.close();
  console.log('done', total, 'frames');
})().catch((e) => { console.error('ERR', e); process.exit(1); });
