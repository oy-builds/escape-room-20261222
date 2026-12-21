// Close-up panels: the keypad, the safe's symbol dials, and clue inspections.
// Drawn over the dimmed room so the one-frame layout stays visible behind.

import { DIAL_FACES } from './state.js';
import { drawStar } from './render-room.js';

export const PANEL = { x: 390, y: 120, w: 500, h: 440 };
export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) {
  for (let col = 0; col < 3; col++) {
    const label = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '⏎'][r * 3 + col];
    KEYPAD_KEYS.push({ label, x: 520 + col * 84, y: 300 + r * 62, w: 72, h: 52 });
  }
}
export const DIAL_POSITIONS = [0, 1, 2].map((i) => ({ x: 520 + i * 120, y: 330, r: 52 }));

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(c, s, x, y, size, color, align = 'center', weight = '') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function drawPanel(c, state) {
  if (!state.panel) return;
  c.fillStyle = 'rgba(5,6,12,0.62)';
  c.fillRect(0, 56, 1280, 584);
  c.fillStyle = '#171d2e';
  rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); c.fill();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 3; rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); c.stroke();
  // Close button.
  c.fillStyle = '#6e2434'; c.beginPath(); c.arc(PANEL.x + PANEL.w - 30, PANEL.y + 30, 18, 0, Math.PI * 2); c.fill();
  text(c, '✕', PANEL.x + PANEL.w - 30, PANEL.y + 31, 17, '#fff', 'center', 'bold');
  const draw = {
    keypad: drawKeypadPanel,
    safe: drawSafePanel,
    clock: drawClockPanel,
    painting: drawPaintingPanel,
    books: drawBooksPanel,
    note: drawNotePanel,
    help: drawHelpPanel,
  }[state.panel];
  if (draw) draw(c, state);
}

function drawKeypadPanel(c, state) {
  text(c, '🔢  LOCK 2 · KEYPAD', 640, 168, 27, '#ffd678', 'center', 'bold');
  text(c, 'Four digits. “Time first, then count the red.”', 640, 202, 17, '#cfd8ff');
  c.fillStyle = '#0d2b33'; rr(c, 520, 226, 240, 54, 10); c.fill();
  c.strokeStyle = '#2e7d8f'; c.lineWidth = 2; rr(c, 520, 226, 240, 54, 10); c.stroke();
  const shown = state.locksOpen[1] ? 'OPEN ✓' : state.keypadEntry.padEnd(4, '·').split('').join(' ');
  text(c, shown, 640, 254, 32, state.locksOpen[1] ? '#8fe3a8' : '#7ee8fa', 'center', 'bold');
  for (const k of KEYPAD_KEYS) {
    c.fillStyle = k.label === '⏎' ? '#1f6e52' : k.label === '⌫' ? '#6e2434' : '#232b42';
    rr(c, k.x, k.y, k.w, k.h, 10); c.fill();
    c.strokeStyle = '#39424f'; c.lineWidth = 2; rr(c, k.x, k.y, k.w, k.h, 10); c.stroke();
    text(c, k.label, k.x + k.w / 2, k.y + k.h / 2 + 1, 24, '#fff', 'center', 'bold');
  }
}

export function drawSymbol(c, symbol, x, y, r) {
  if (symbol === 'moon') {
    c.fillStyle = '#f5eeda'; c.beginPath(); c.arc(x, y, r * 0.62, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1b212c'; c.beginPath(); c.arc(x + r * 0.34, y - r * 0.22, r * 0.52, 0, Math.PI * 2); c.fill();
  } else if (symbol === 'star') {
    drawStar(c, x, y, r * 0.66, '#ffe9a3');
  } else if (symbol === 'sun') {
    c.fillStyle = '#ffb347'; c.beginPath(); c.arc(x, y, r * 0.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#ffcf7a'; c.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
      c.lineTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82);
      c.stroke();
    }
  } else {
    text(c, '🗝', x, y, r * 1.1, '#fff');
  }
}

function drawSafePanel(c, state) {
  text(c, '🔐  WALL SAFE · THREE DIALS', 640, 168, 27, '#ffd678', 'center', 'bold');
  text(c, 'Click a dial to cycle it. The painting knows the order.', 640, 202, 17, '#cfd8ff');
  DIAL_POSITIONS.forEach((d, i) => {
    c.fillStyle = '#1b212c'; c.beginPath(); c.arc(d.x, d.y, d.r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c9a44a'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(201,164,74,0.4)'; c.lineWidth = 2;
    c.beginPath(); c.arc(d.x, d.y, d.r - 10, 0, Math.PI * 2); c.stroke();
    drawSymbol(c, DIAL_FACES[state.dials[i]], d.x, d.y, d.r);
    text(c, DIAL_FACES[state.dials[i]].toUpperCase(), d.x, d.y + d.r + 26, 16, '#ffd678', 'center', 'bold');
  });
  text(c, state.safeOpen ? '✓ The safe swings open!' : 'Moon … star … sun … ?', 640, 486, 19,
    state.safeOpen ? '#8fe3a8' : '#93a3bd', 'center', 'bold');
}

function drawClockPanel(c) {
  text(c, '🕰  THE STOPPED CLOCK', 640, 168, 27, '#ffd678', 'center', 'bold');
  c.fillStyle = '#f3e5c3'; c.beginPath(); c.arc(640, 330, 104, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 7; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    text(c, String(i === 0 ? 12 : i), 640 + Math.sin(a) * 82, 330 - Math.cos(a) * 82, 20, '#333', 'center', 'bold');
  }
  const hourA = ((7 + 38 / 60) / 12) * Math.PI * 2;
  const minA = (38 / 60) * Math.PI * 2;
  c.strokeStyle = '#222'; c.lineCap = 'round';
  c.lineWidth = 11; c.beginPath(); c.moveTo(640, 330); c.lineTo(640 + Math.sin(hourA) * 56, 330 - Math.cos(hourA) * 56); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.moveTo(640, 330); c.lineTo(640 + Math.sin(minA) * 82, 330 - Math.cos(minA) * 82); c.stroke();
  text(c, 'Stopped at 7:38 — “time first…”', 640, 492, 20, '#ffe9b8', 'center', 'bold');
}

function drawPaintingPanel(c) {
  text(c, '🖼  MOON · STAR · SUN', 640, 168, 27, '#ffd678', 'center', 'bold');
  const sky = c.createLinearGradient(0, 210, 0, 450);
  sky.addColorStop(0, '#101a3a'); sky.addColorStop(1, '#7a4a3a');
  c.fillStyle = sky; rr(c, 470, 210, 340, 240, 8); c.fill();
  drawSymbol(c, 'moon', 545, 300, 58);
  drawSymbol(c, 'star', 640, 300, 58);
  drawSymbol(c, 'sun', 735, 300, 58);
  text(c, 'MOON', 545, 392, 17, '#cfd8ff', 'center', 'bold');
  text(c, 'STAR', 640, 392, 17, '#ffe9a3', 'center', 'bold');
  text(c, 'SUN', 735, 392, 17, '#ffcf7a', 'center', 'bold');
  text(c, 'Left to right. A combination, in plain sight.', 640, 492, 19, '#ffe9b8', 'center', 'bold');
}

function drawBooksPanel(c) {
  text(c, '📚  THE BOOKSHELF', 640, 168, 27, '#ffd678', 'center', 'bold');
  const colors = ['#7a4a2b', '#2e5e4e', '#31456e', '#c22e2e', '#8a6d2f', '#3c3c5c', '#274156', '#5c4028'];
  colors.forEach((col, i) => {
    c.fillStyle = col;
    rr(c, 452 + i * 48, 250 + (i % 3) * 8, 40, 170 - (i % 3) * 8, 4); c.fill();
    c.fillStyle = 'rgba(255,235,190,0.6)';
    c.fillRect(458 + i * 48, 272 + (i % 3) * 8, 28, 4);
  });
  c.fillStyle = '#4a3018'; c.fillRect(440, 420, 400, 12);
  text(c, 'Dozens of books. Exactly ONE is red.', 640, 472, 20, '#ffe9b8', 'center', 'bold');
  text(c, '“…then count the red.”', 640, 504, 17, '#e8b4b4');
}

function drawNotePanel(c) {
  text(c, '✉  TORN NOTE', 640, 168, 27, '#ffd678', 'center', 'bold');
  c.fillStyle = '#e9dfc8'; rr(c, 480, 220, 320, 200, 6); c.fill();
  text(c, '“Time first,', 640, 282, 30, '#3a2c18', 'center');
  text(c, 'then count the red.”', 640, 328, 30, '#3a2c18', 'center');
  text(c, '— M., clockmaker', 640, 384, 19, '#6e5a38', 'center');
  text(c, 'Clock first. Then the bookshelf.', 640, 478, 18, '#cfd8ff');
}

function drawHelpPanel(c) {
  text(c, '?  HOW TO ESCAPE', 640, 168, 27, '#ffd678', 'center', 'bold');
  const lines = [
    'Click objects to inspect, open and collect.',
    'Hovering names everything you can touch.',
    'Items go to the inventory bar (bottom right).',
    'Click a lock and the right item is used for you.',
    'Keypad: mouse or number keys, ⏎ to confirm.',
    'Safe: click each dial to cycle its symbol.',
    'H = hint · Esc = close · R = restart.',
    'Open padlock, keypad and chain-wheel,',
    'then click the door and walk into dawn.',
  ];
  lines.forEach((line, i) => text(c, line, 640, 224 + i * 34, 19, i < 2 ? '#ffe9b8' : '#cfd8ff'));
}
