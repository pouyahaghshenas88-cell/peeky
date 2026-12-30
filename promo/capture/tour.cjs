/* Deterministic capture of the REAL Peeky UI (ui/) for the 30-second product tour.
 * Same method as capture.cjs: Playwright page clock in 1/30 s steps, CSS animations re-timed to the
 * same virtual clock, one JPEG per frame of the island region.
 *
 * Events marked [demo] feed data that the native side would normally produce (Windows recorder,
 * OCR, monitor readings, vault entries, download and phone progress). The UI that renders them is the
 * real ui/ code; the values are sample data and the coverage report labels them that way.
 *
 * Usage: node capture/tour.cjs [outDir]
 */
const path = require('path');
const fs = require('fs');
const { chromium: pw } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium');

const OUT = process.argv[2] || '/home/user/build-tmp/tour-frames';
const FPS = 30;
const TOTAL = 30 * FPS;
const UI_URL = process.env.UI_URL || 'http://127.0.0.1:8765/index.html';
const GEN = path.join(__dirname, 'generated');
const beam = JSON.parse(fs.readFileSync(path.join(GEN, 'beam.json'), 'utf8'));
const cover = fs.readFileSync(path.join(GEN, 'cover.png')).toString('base64');
fs.mkdirSync(OUT, { recursive: true });

const base = {
  skin: 'black', iconSize: 'large', face: 'eyes', eyes: 'classic', visuals: true, musicReact: true,
  toured: true, dndHint: true, autoHide: true, newsSeen: '2.5', otpDetect: true, smartCopy: true,
  musicTheme: 'sky',
};
const clips = [
  { id: 'c1', kind: 'text', preview: 'https://peeky.app/docs/shortcuts', len: 31, pinned: true, ts: Date.now() - 60000 },
  { id: 'c2', kind: 'text', preview: 'Meeting moved to 15:30, room 4B', len: 33, pinned: false, ts: Date.now() - 240000 },
];
const files = [
  { path: 'C:/Demo/Photos/trip-01.jpg', name: 'trip-01.jpg' },
  { path: 'C:/Demo/Photos/trip-02.jpg', name: 'trip-02.jpg' },
  { path: 'C:/Demo/Docs/itinerary.pdf', name: 'itinerary.pdf' },
];
const vault = { locked: false, items: [
  { id: 'v1', site: 'github.com', user: 'demo.user' },
  { id: 'v2', site: 'mail.example', user: 'alex.demo' },
  { id: 'v3', site: 'bank.example', user: 'sample-account' },
] };

const E = (name, payload) => `window.__emit(${JSON.stringify(name)}, ${JSON.stringify(payload)});`;
const settings = (over) => `window.__emit('settings', Object.assign({}, window.__SETTINGS, ${JSON.stringify(over)}));`;
const click = (sel) => `document.querySelector(${JSON.stringify(sel)}).click();`;
const cursor = (y) => E('cursor', { x: 960, y });
const now = () => Date.now();

// ---- one ordered list of [seconds, js] or [seconds, async fn]
const ev = [];
const at = (t, js) => ev.push({ t, js });
const act = (t, fn) => ev.push({ t, fn });

// 0.0 intro: the track starts, the desk is quiet, the pill is at rest
act(0.9, async (page) => { await page.evaluate(() => window.__qazi.setStack(true, 'settings')); });
act(2.2, async (page) => { await page.evaluate(() => window.__qazi.setStack(false, 'settings')); });
at(0.0, E('helper', { t: 'thumb', key: 'demo-1', data: cover }));
at(0.0, E('helper', { t: 'media', active: true, playing: true, title: 'Midnight Drive', artist: 'Nova Lane', pos: 0, dur: 214000, key: 'demo-1', app: 'Spotify', kind: 'Audio' }));
// 2.4 media controls: the tray opens on hover
at(2.4, cursor(18));
at(3.2, cursor(420));
// 3.6 themes: liquid skins at rest, then the two built-in brand themes
at(3.6, settings({ skin: 'venom' }));
at(4.5, settings({ skin: 'snow' }));
at(5.4, settings({ skin: 'aurora' }));
at(6.1, settings({ skin: 'spider' }));
at(7.0, settings({ skin: 'jarvis' }));
at(7.9, settings({ skin: 'black', eyes: 'robot' }));
at(8.4, settings({ skin: 'black', eyes: 'cat' }));
at(8.9, settings({ skin: 'black', eyes: 'visor' }));
// 9.4 smart notifications: OTP arrives, copied with one click, reply button visible
at(9.4, E('helper', { t: 'notif', id: 'n1', app: 'Telegram', title: 'Login code', body: 'Your verification code is 482913. Do not share it.', aumid: 'telegram', ts: now() }));
act(10.0, async (page) => { await page.evaluate(click('#n-otp')); });
// 10.6 keyboard language correction (Ctrl+Alt+K) [demo: the native layout converter result]
at(10.6, E('layout', { title: 'Keyboard language', text: 'sghl → سلام', ok: true }));
// 11.4 global microphone mute (Ctrl+Alt+M) shows the red indicator
at(11.4, E('helper', { t: 'mic', has: true, mute: true }));
at(12.2, E('helper', { t: 'mic', has: true, mute: false }));
// 12.4 screenshot pin [demo: the pinned window itself is native and not captured]
at(12.4, E('pin-msg', { title: 'Pinned', text: 'Region pinned on top · zoom, opacity, copy, OCR, QR' }));
// 13.1 offline OCR (English and Persian) [demo]
at(13.1, E('ocr', { ok: true, text: 'سلام · Hello world' }));
// 13.8 offline QR scanner [demo]
at(13.8, E('qr', { ok: true, kind: 'url', text: 'https://peeky.app/docs' }));
// 14.5 built-in screen recorder [demo; Windows-only in the source]
at(14.5, E('rec', { state: 'on', ms: 0, shelf: [], kept: false }));
at(15.5, E('rec', { state: 'done', ms: 4200, size: 18400000, shelf: [], kept: false, path: '' }));
// 16.1 mini command bar (Ctrl+Alt+Space), then closed again
at(16.1, E('hotkey', 'cmd'));
at(17.0, E('hotkey', 'cmd'));
// 17.2 quick note (Ctrl+Alt+N): typed in the real input, then saved
at(17.2, E('hotkey', 'note'));
act(17.5, async (page) => { await page.evaluate(() => { const i = document.querySelector('#in-text'); if (i) i.focus(); }); });
const NOTE = 'Call Ali in 20m';
for (let i = 0; i < NOTE.length; i++) act(17.6 + i * 0.07, async (page) => { await page.keyboard.type(NOTE[i]); });
act(17.6 + NOTE.length * 0.07 + 0.2, async (page) => { await page.keyboard.press('Enter'); });
// 20.4 shutdown timer countdown on the pill, then cancelled (the 60-second warning is a separate state)
at(20.4, E('power', { active: true, action: 'shutdown', leftMs: 540000, endMs: now() + 540000, totalMs: 900000 }));
at(21.6, E('power', { active: false }));
// 21.8 file shelf: files dropped on the pill (held side by side)
at(21.8, E('shelf', files));
// 22.8 smart copy: a copied link is offered as an action [demo clip]
at(22.8, E('clip', { kind: 'text', text: 'https://peeky.app/docs', preview: 'https://peeky.app/docs' }));
// 23.4 download progress on the pill [demo]
at(23.4, E('downloading', { have: '18.2 MB', speed: '6.4 MB/s', name: 'Trip-photos.zip' }));
// 24.2 phone beam: QR, phone connects, file goes out with progress [demo phone]
at(24.2, cursor(18));
act(24.4, async (page) => { await page.evaluate(() => window.__qazi.setStack(true, 'beam')); });
at(24.8, E('beam', { t: 'peer' }));
for (let i = 0; i <= 12; i++) at(25.0 + i * 0.1, E('beam', { t: 'progress', dir: 'out', name: 'Trip-photos.zip', p: i / 12 }));
at(26.2, E('beam', { t: 'done', dir: 'out', name: 'Trip-photos.zip', ok: true }));
act(26.6, async (page) => { await page.evaluate(() => window.__qazi.setStack(false, 'beam')); });
// 26.8 system monitor [demo readings]
act(26.8, async (page) => { await page.evaluate(() => window.__qazi.setStack(true, 'mon')); });
for (let i = 0; i < 6; i++) at(27.0 + i * 0.25, E('mon', {
  cpu: 0.34 + 0.05 * Math.sin(i), mem: 0.62, memUsed: 9.9, memTotal: 16, disk: 0.58, diskTotal: 512, diskUsed: 297, diskName: 'C:',
  down: 2.4e6 + i * 1e5, up: 0.3e6, gpu: 0.27, gpuTemp: 58,
}));
act(28.6, async (page) => { await page.evaluate(() => window.__qazi.setStack(false, 'mon')); });
// 28.8 password vault: search and entries [demo, fictional sites and users]
act(28.8, async (page) => { await page.evaluate(() => window.__qazi.setStack(true, 'vault')); });
at(28.9, E('vault', vault));
act(29.6, async (page) => { await page.evaluate(() => window.__qazi.setStack(false, 'vault')); });

ev.sort((a, b) => a.t - b.t);

(async () => {
  const browser = await pw.launch({ executablePath: await sparticuz.executablePath(), args: sparticuz.args, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.clock.install({ time: new Date('2026-12-30T09:41:00') });
  await page.route('**/bridge.js', (r) => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, 'mock-bridge.js'), 'utf8') }));
  await page.addInitScript(({ s, clips, beam, cover, files, vault }) => {
    window.__SETTINGS = s; window.__CLIPS = clips; window.__BEAM = beam; window.__COVER = cover; window.__SHELF = files; window.__VAULT = vault;
    document.addEventListener('DOMContentLoaded', () => {
      const st = document.createElement('style');
      st.textContent = 'html,body{background:#0b0b0e !important}';
      document.head.appendChild(st);
    });
  }, { s: base, clips, beam, cover, files, vault });
  await page.goto(UI_URL);
  await page.waitForFunction(() => window.__handlers && window.__handlers.settings);
  await page.clock.runFor(200);

  const SYNC = `(T) => { for (const a of document.getAnimations()) { if (a.__v === undefined) a.__v = T - (a.currentTime || 0); a.pause(); a.currentTime = Math.max(0, T - a.__v); } }`;
  let ei = 0, lastMs = 0;
  const started = Date.now();
  for (let f = 0; f < TOTAL; f++) {
    const t = f / FPS;
    while (ei < ev.length && ev[ei].t <= t + 1e-6) {
      const e = ev[ei++];
      if (e.fn) await e.fn(page);
      else await page.evaluate(e.js);
    }
    // continuous data while a sample-data view is open
    if (t >= 0.0 && t < 9.0) {
      const levels = Array.from({ length: 24 }, (_, i) => 0.25 + 0.55 * Math.abs(Math.sin(t * 5.1 + i * 0.6) * Math.cos(t * 2.3 + i * 0.37)));
      await page.evaluate((l) => window.__emit('levels', l), levels);
    }
    const ms = Math.round((f + 1) * 1000 / FPS);
    await page.clock.runFor(ms - lastMs);
    lastMs = ms;
    await page.evaluate(`(${SYNC})(${(f + 1) * 1000 / FPS})`);
    await page.screenshot({ path: path.join(OUT, `frame_${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 94, clip: { x: 460, y: 0, width: 1000, height: 600 } });
    if (f % 90 === 0) console.log(`frame ${f}/${TOTAL} t=${t.toFixed(2)}s elapsed=${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
  await browser.close();
  console.log('done', TOTAL, 'frames');
})().catch((e) => { console.error('ERR', e); process.exit(1); });
