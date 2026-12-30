// Builds the demo data the UI needs: a QR matrix in the same format the Rust beam server sends
// ({ n, cells } with '1' for dark modules), and an original abstract cover image for the music view.
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const url = 'http://192.168.1.24:8765/?k=peeky-demo';
const q = QRCode.create(url, { errorCorrectionLevel: 'M' });
const n = q.modules.size;
let cells = '';
for (let i = 0; i < n * n; i++) cells += q.modules.data[i] ? '1' : '0';
const out = path.join(__dirname, 'generated');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'beam.json'), JSON.stringify({ ok: true, url, id: 1, qr: { n, cells } }));
// cover art: original gradient + soft rings (generated here, not from any album)
const py = `
import numpy as np, zlib, struct
W=H=600
y,x=np.mgrid[0:H,0:W]/np.array([H,W]).reshape(2,1,1)
cx,cy=0.35,0.3
r=np.sqrt((x-cx)**2+(y-cy)**2)
c1=np.array([215,25,32])/255.; c2=np.array([18,97,181])/255.; c3=np.array([12,12,16])/255.
t=np.clip(x*0.9+y*0.4,0,1)[...,None]
img=c1*(1-t)+c2*t
rings=0.5+0.5*np.cos(r*70)
img=img*(0.82+0.18*rings[...,None])
vig=np.clip(1.15-r*0.9,0,1)[...,None]
img=np.clip(img*vig+c3*(1-vig)*0.5,0,1)
px=(img*255).astype(np.uint8)
raw=b''.join(b'\\x00'+px[i].tobytes() for i in range(H))
def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
png=b'\\x89PNG\\r\\n\\x1a\\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
open('${out}/cover.png','wb').write(png)
`;
execFileSync('/home/user/tools/venv/bin/python', ['-c', py]);
console.log('n', n, 'cells', cells.length);
