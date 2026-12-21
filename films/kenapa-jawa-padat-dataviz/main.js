// Halaman film "Kenapa Jawa Padat?" versi Data Storytelling — kontrak halaman Lemo.
import { DUR, CUES, EVENTS } from './timeline.mjs';
import { renderFilm, texts } from './film.js';

const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
cv.width = innerWidth; cv.height = innerHeight;
await Promise.all(['400 40px Newsreader', '500 40px Newsreader', '500 40px Caveat', '400 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"'].map(f => document.fonts.load(f)));
const img = new Image(); img.src = 'assets/logo.png';
await new Promise((res) => { img.onload = res; img.onerror = res; });
globalThis.LOGO = img;
window.DUR = DUR; window.EV = EVENTS; window.SRT = CUES;
window.TEXTS = texts;
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); renderFilm(g, t, Q); };
window.READY = true;
