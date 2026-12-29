// Confirm that the signed installer is accepted by the public key compiled into the Windows updater.
import { createPublicKey, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) throw new Error('usage: node verify-sign.mjs <installer>');
const updater = readFileSync('src-tauri/src/update.rs', 'utf8');
const match = updater.match(/const KEY:\s*\[u8;\s*32\]\s*=\s*\[([^\]]+)\]/);
if (!match) throw new Error('updater public key not found');
const bytes = match[1].split(',').map(x => x.trim()).filter(Boolean).map(Number);
if (bytes.length !== 32 || bytes.some(x => !Number.isInteger(x) || x < 0 || x > 255)) throw new Error('invalid updater public key');
const spki = Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), Buffer.from(bytes)]);
const publicKey = createPublicKey({ key: spki, format: 'der', type: 'spki' });
const signature = Buffer.from(readFileSync(file + '.sig', 'utf8').trim(), 'base64');
if (!verify(null, readFileSync(file), publicKey, signature)) throw new Error('installer signature does not match the updater key');
console.log('Installer signature matches the updater public key.');
