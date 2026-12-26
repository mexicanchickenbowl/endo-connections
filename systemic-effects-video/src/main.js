import { Board } from './engine.js';
import { sceneCRP } from './scene-crp.js';

const q = new URLSearchParams(location.search);
const theme = q.get('theme') || 'whiteboard';
const mode = q.get('mode') || 'full';
const format = q.get('format') || 'landscape';   // landscape 1920x1080 | portrait 1080x1920
const cut = q.get('cut') || 'full';               // full | reel (under 3 minutes)
const voice = q.get('voice') || '';               // '' (default narrator) | jack

async function loadFonts() {
  const faces = ['40px "Patrick Hand"', '40px "Caveat Brush"', '700 40px "Caveat"', '40px "Kalam"', '700 40px "Kalam"',
    '40px "Gochi Hand"', '40px "Architects Daughter"', '40px "Permanent Marker"',
    '400 40px "Source Serif 4"', '600 40px "Source Serif 4"', '700 40px "Source Serif 4"',
    '400 40px Inter', '500 40px Inter', '700 40px Inter', '800 40px Inter'];
  await Promise.all(faces.map((f) => document.fonts.load(f).catch(() => null)));
  await document.fonts.ready;
}

async function main() {
  await loadFonts();
  const svg = document.getElementById('stage');
  const size = format === 'portrait' ? { w: 1080, h: 1920 } : { w: 1920, h: 1080 };
  svg.setAttribute('viewBox', `0 0 ${size.w} ${size.h}`);
  svg.setAttribute('width', size.w); svg.setAttribute('height', size.h);
  svg.style.width = size.w + 'px'; svg.style.height = size.h + 'px';
  const b = new Board(svg, theme, size);
  if (mode === 'sample') {
    b.scene('crp', 0, 16, (bb) => {
      sceneCRP(bb);
      const names = { whiteboard: 'STYLE A · WHITEBOARD DATA-EXPLAINER', editorial: 'STYLE B · EDITORIAL DATA STORY', dark: 'STYLE C · DARK CINEMATIC' };
      const tag = bb.text(1820, 64, names[theme] || theme, { kind: 'note', size: 24, anchor: 'end', fill: bb.T.ink2, weight: 700, spacing: 2 });
      bb.fade(tag, 0, 0.01);
    }, { last: true });
  } else {
    const { buildFull } = await import(format === 'portrait' ? './full-portrait.js' : './full.js');
    await buildFull(b, { timings: `timings${cut === 'full' ? '' : '-' + cut}${voice ? '-' + voice : ''}.json`, cut, captions: q.get('captions') !== '0' });
  }
  b.finalize();
  window.board = b;
  window.DURATION = b.duration;
  window.seek = (t) => b.seek(t);
  b.seek(q.has('t') ? parseFloat(q.get('t')) : 0);
  window.READY = true;
}
main().catch((e) => { console.error(e); window.ERROR = String(e && e.stack || e); });
