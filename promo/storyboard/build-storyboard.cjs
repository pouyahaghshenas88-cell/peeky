/* Builds Storyboard.pdf: scene table + stills taken from the final MP4 (out/stills/*.jpg).
 * Usage: node storyboard/build-storyboard.cjs   (after rendering and extracting stills, see README) */
const path = require('path');
const fs = require('fs');
const { chromium: pw } = require('playwright-core');
const sparticuz = require('@sparticuz/chromium');

const root = path.join(__dirname, '..');
const stills = path.join(root, 'out', 'stills');
const scenes = [
  { t: '00:00–00:04', name: 'Premium introduction', still: '01.jpg',
    visual: 'Dark desk, the real app icon resolves from a soft blur, the name "Peeky" rises out of a mask, the tagline follows. The capture of the real pill fades in at 2.8 s.',
    caption: 'The dynamic island for your desktop', real: 'App icon from src-tauri/icons/icon.png', sound: 'Soft swell, bell chime on the logo' },
  { t: '00:04–00:09', name: 'Dynamic island', still: '02.jpg',
    visual: 'Live recording of ui/: hover opens the tray (time, date, battery, network, tools). Camera pushes in on the pill.',
    caption: '01 · One small pill, always at the top.', real: 'Tray with clock, date, network, tool buttons (app code)', sound: 'Whoosh, soft tick on expand' },
  { t: '00:09–00:17', name: 'Media and notifications', still: '03.jpg',
    visual: 'Now-playing view with cover, title, artist, bars and controls. A Telegram login notification drops onto the pill with the detected code 482913 and its copy chip; the chip is clicked.',
    caption: '02 · Your music, right on the pill. / 03 · Login codes, copied in one click.', real: 'Now-playing view, OTP detection (extractOtp), copy chip (app code). Track and message are demo data.', sound: 'Track tick, two-tone notification, copy tick' },
  { t: '00:17–00:25', name: 'Clipboard and phone transfer', still: '04.jpg',
    visual: 'Clipboard history panel with a pinned link and recent copies. Then the phone-transfer card: a QR code, "Phone connected", and a file sent with live progress to 100%.',
    caption: '04 · Everything you copied, one tap away. / 05 · Scan once. Send files to your phone.', real: 'Clipboard panel and Beam card with QR (app code). Phone connection and file are demo events; the QR encodes a placeholder address.', sound: 'Swish, phone connected chime, done' },
  { t: '00:25–00:30', name: 'Spider-Man theme', still: '05.jpg',
    visual: 'Red and blue halves (the theme\'s own colours) slide in, cover the frame and slide away, revealing the Spider-Man skin: suit weave, silk threads and the hanging spider on the pill. Web drawings in the corners.',
    caption: '06 · Spider-Man: red and blue silk, a hanging spider and a suit weave.', real: 'The spider skin: THEMES.spider in ui/app.js. Wipe and corner webs are concept overlays.', sound: 'Whoosh into the wipe, bell on reveal' },
  { t: '00:30–00:35', name: 'Iron Man theme', still: '06.jpg',
    visual: 'A dark-red visor iris closes over the frame, the skin changes under it, and the iris opens on the Iron Man skin: gold and red armour, the arc reactor visor and the HUD.',
    caption: '07 · Iron Man: gold and red armour, with an arc reactor that wakes when you point at it.', real: 'The jarvis skin: THEMES.jarvis in ui/app.js. Iris and HUD are concept overlays.', sound: 'Metal hit, three-note chord on reveal' },
  { t: '00:35–00:40', name: 'Final product reveal', still: '07.jpg',
    visual: 'The primary black pill returns in the live recording, fades out, and the brand card resolves: icon, "Peeky", tagline and the repository line.',
    caption: 'A tiny dynamic island for Windows, macOS and Linux', real: 'Black skin and idle pill from ui/', sound: 'Final chord and a soft tick' },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rows = scenes.map((s) => {
  const img = path.join(stills, s.still);
  const src = fs.existsSync(img) ? 'data:image/jpeg;base64,' + fs.readFileSync(img).toString('base64') : '';
  return `<section class="scene">
  <div class="thumb">${src ? `<img src="${src}">` : '<div class="missing">still missing</div>'}</div>
  <div class="info">
    <div class="time">${esc(s.t)}</div>
    <h2>${esc(s.name)}</h2>
    <p><b>Visual.</b> ${esc(s.visual)}</p>
    <p><b>On screen.</b> “${esc(s.caption)}”</p>
    <p><b>Real vs. staged.</b> ${esc(s.real)}</p>
    <p><b>Sound.</b> ${esc(s.sound)}</p>
  </div></section>`;
}).join('\n');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: 1920px 1080px; margin: 0; }
body { margin: 0; font-family: Inter, "Segoe UI", system-ui, sans-serif; color: #111; background: #fff; }
.cover { width: 1920px; height: 1080px; background: #0b0b0e; color: #f5f6f8; display: flex; flex-direction: column; justify-content: center; padding: 0 140px; box-sizing: border-box; page-break-after: always; }
.cover h1 { font-size: 110px; margin: 0; letter-spacing: -3px; }
.cover p { font-size: 30px; color: rgba(245,246,248,.7); margin: 18px 0 0; }
.cover .meta { margin-top: 70px; font-size: 22px; color: rgba(245,246,248,.5); line-height: 1.7; }
.scene { width: 1920px; height: 1080px; box-sizing: border-box; padding: 90px 110px; display: flex; gap: 70px; align-items: center; page-break-after: always; }
.thumb { width: 1000px; height: 562px; background: #0b0b0e; border-radius: 14px; overflow: hidden; flex: none; box-shadow: 0 20px 50px rgba(0,0,0,.25); }
.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.missing { color: #888; padding: 40px; }
.info { flex: 1; }
.time { font-size: 20px; letter-spacing: 3px; color: #5b6472; font-weight: 600; text-transform: uppercase; }
h2 { font-size: 58px; margin: 10px 0 26px; letter-spacing: -1.5px; }
p { font-size: 22px; line-height: 1.45; margin: 0 0 16px; }
b { color: #111; }
</style></head><body>
<div class="cover"><h1>Peeky</h1><p>Promo storyboard · 40 seconds · 1920×1080 · 30 fps</p>
<div class="meta">Every interface frame is recorded from the real ui/ of the repository.<br>
Spider-Man and Iron Man are built-in themes (THEMES.spider, THEMES.jarvis) in the source.<br>
Concept overlays are labelled in the table below.</div></div>
${rows}
</body></html>`;

(async () => {
  const out = path.join(root, 'out', 'Storyboard.pdf');
  const htmlPath = path.join(root, 'out', 'storyboard.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(htmlPath, html);
  const browser = await pw.launch({ executablePath: await sparticuz.executablePath(), args: sparticuz.args, headless: true });
  const page = await browser.newPage();
  await page.goto('file://' + htmlPath, { waitUntil: 'load' });
  await page.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log('wrote', out);
})().catch((e) => { console.error('ERR', e); process.exit(1); });
