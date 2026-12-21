// Halaman film "Kenapa Jawa Padat?" — kontrak halaman Lemo: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS(t)
import { textures } from './engine.js';
import { DUR, CUES, EVENTS, T } from './timeline.mjs';
import { renderFilm, texts } from './film.js';

const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
cv.width = innerWidth; cv.height = innerHeight;
await Promise.all(['700 80px Oleo', '400 80px Oleo', '80px Slab', '400 40px Jost', '500 40px Jost', '600 40px Jost', '700 40px Jost'].map(f => document.fonts.load(f)));
const img = new Image(); img.src = 'assets/logo.png';
await new Promise((res) => { img.onload = res; img.onerror = res; });
globalThis.LOGO = img;
textures();
window.DUR = DUR; window.EV = EVENTS; window.SRT = CUES;
window.TEXTS = texts;
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0);
  renderFilm(g, t, Q);
};
window.READY = true;
