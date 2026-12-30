/* Demo bridge for capturing the real Peeky UI (ui/) in a browser.
 * Replaces ui/bridge.js (which needs the Tauri host). Every window.qazi.onX(cb) registers
 * a listener that the capture script can fire with window.__emit('x-name', payload).
 * Commands the UI sends to the native side are accepted and answered with neutral values. */
(() => {
  'use strict';
  const handlers = {};
  window.__handlers = handlers;
  window.__emit = (name, payload) => (handlers[name] || []).forEach((cb) => cb(payload));
  const kebab = (s) => s.replace(/[A-Z]/g, (c, i) => (i ? '-' : '') + c.toLowerCase());
  const answers = {
    getSettings: () => window.__SETTINGS,
    beamStart: () => window.__BEAM,
    powerStatus: () => ({ active: false }),
    pinsCount: () => 0,
    speedo: () => ({ ok: false }),
    clipsGet: () => window.__CLIPS || [],
    shelfGet: () => window.__SHELF || [],
    notesGet: () => [],
    vaultList: () => ({ items: [] }),
    recDevices: () => null,
    setTyping: () => ({}),
    powerSchedule: () => ({ active: false }),
    powerCancel: () => ({ active: false }),
    pathsFor: (files) => Promise.resolve([...files].map(() => '')),
    reply: () => false,
    layoutConvert: (t) => t,
  };
  window.qazi = new Proxy({}, {
    get(target, name) {
      if (typeof name !== 'string') return undefined;
      if (name.startsWith('on') && name.length > 2) {
        const ev = kebab(name.slice(2));
        return (cb) => { (handlers[ev] ||= []).push(cb); };
      }
      if (name in answers) return (...a) => { const v = answers[name](...a); return v && v.then ? v : Promise.resolve(v); };
      return (...a) => Promise.resolve(undefined);
    },
  });
  // the Tauri-only bridge pieces are not needed: the page talks to window.qazi only
  window.__TAURI__ = undefined;
})();
