/* Nätverk för läget "Egen mobil". PeerJS laddas bara när läget används,
   så Storbild och Turordning fungerar helt utan internet. */
'use strict';

const PEER_PREFIX = 'tomtens-julquiz-';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

const NET = {
  async load() {
    if (window.Peer) return;
    const urls = [
      'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
      'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
    ];
    for (const u of urls) {
      try { await loadScript(u); if (window.Peer) return; } catch (e) { /* prova nästa */ }
    }
    throw new Error('PeerJS kunde inte laddas');
  },
  async loadQR() {
    if (window.qrcode) return;
    const urls = [
      'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
      'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'
    ];
    for (const u of urls) {
      try { await loadScript(u); if (window.qrcode) return; } catch (e) { /* prova nästa */ }
    }
  },
  qrSVG(text) {
    if (!window.qrcode) return '';
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(text); qr.make();
      return qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
    } catch (e) { return ''; }
  },
  makeCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let s = '';
    for (let i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)];
    return s;
  }
};
