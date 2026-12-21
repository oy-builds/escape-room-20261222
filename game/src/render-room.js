// The one-frame room: wall, floor, furniture, the three-lock door and HUD.
// Everything is drawn with canvas paths each frame — no image assets.

import { ITEMS, LOCK_NAMES, formatTime, objectiveFor } from './state.js';

export const HOTSPOTS = [
  { id: 'books', label: 'Bookshelf — count the red', x: 46, y: 116, w: 196, h: 340 },
  { id: 'clock', label: 'Stopped clock', x: 306, y: 104, w: 104, h: 210 },
  { id: 'painting', label: 'Painting: moon, star, sun', x: 458, y: 102, w: 206, h: 168 },
  { id: 'safe', label: 'Wall safe — three symbol dials', x: 702, y: 150, w: 164, h: 186 },
  { id: 'vent', label: 'Wall vent', x: 268, y: 398, w: 88, h: 72 },
  { id: 'drawer', label: 'Desk drawer', x: 470, y: 438, w: 190, h: 62 },
  { id: 'desk', label: 'Clockmaker’s desk', x: 386, y: 378, w: 330, h: 62 },
  { id: 'rug', label: 'Worn rug', x: 400, y: 548, w: 420, h: 78 },
  { id: 'padlock', label: 'Lock 1 · brass padlock', x: 1006, y: 250, w: 74, h: 92 },
  { id: 'keypad', label: 'Lock 2 · keypad', x: 1104, y: 238, w: 78, h: 112 },
  { id: 'wheel', label: 'Lock 3 · chain-wheel', x: 1028, y: 392, w: 118, h: 118 },
  { id: 'door', label: 'The door — three locks', x: 986, y: 92, w: 228, h: 472 },
  { id: 'plant', label: 'A very patient plant', x: 884, y: 420, w: 84, h: 140 },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function fill(c, style, x, y, w, h, r = 0) {
  c.fillStyle = style;
  if (r) { rr(c, x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h);
}
function text(c, s, x, y, size, color, align = 'left', weight = '') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function drawScene(c, state, now) {
  drawRoom(c, state, now);
  drawHud(c, state);
  drawInventory(c, state);
  if (state.won) drawEscape(c, state, now);
}

function drawRoom(c, state, now) {
  // Wall with panel moulding and a moonlit gradient.
  const wall = c.createLinearGradient(0, 56, 0, 480);
  wall.addColorStop(0, '#2c3550'); wall.addColorStop(0.6, '#232b42'); wall.addColorStop(1, '#1a2136');
  fill(c, wall, 0, 56, 1280, 424);
  c.strokeStyle = 'rgba(190,205,255,0.10)'; c.lineWidth = 2;
  for (let x = 30; x < 1280; x += 170) c.strokeRect(x, 84, 138, 330);
  fill(c, '#141a2c', 0, 452, 1280, 28); // skirting

  // Floorboards in perspective.
  const floor = c.createLinearGradient(0, 480, 0, 640);
  floor.addColorStop(0, '#4a3421'); floor.addColorStop(1, '#2e1f13');
  fill(c, floor, 0, 480, 1280, 160);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    c.beginPath(); c.moveTo(640 + i * 70, 480); c.lineTo(640 + i * 150, 640); c.stroke();
  }
  for (const y of [512, 552, 600]) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }

  drawBookshelf(c, state);
  drawClock(c, now);
  drawPainting(c);
  drawSafe(c, state);
  drawVent(c, state);
  drawDesk(c, state, now);
  drawRug(c, state);
  drawPlant(c);
  drawDoor(c, state, now);

  // Hover highlight + label.
  const hot = HOTSPOTS.find((h) => h.id === state.hover);
  if (hot && !state.panel && !state.won) {
    c.strokeStyle = 'rgba(255,214,120,0.95)'; c.lineWidth = 3;
    rr(c, hot.x - 4, hot.y - 4, hot.w + 8, hot.h + 8, 10); c.stroke();
    const w = c.measureText(hot.label).width + 34;
    fill(c, 'rgba(10,12,22,0.92)', Math.min(hot.x, 1280 - w - 8), Math.max(62, hot.y - 38), w, 30, 8);
    text(c, hot.label, Math.min(hot.x, 1280 - w - 8) + 14, Math.max(62, hot.y - 38) + 16, 17, '#ffd678');
  }
}

const BOOK_COLORS = ['#7a4a2b', '#2e5e4e', '#31456e', '#6e2f3a', '#8a6d2f', '#3c3c5c', '#5c4028', '#274156'];

function drawBookshelf(c, state) {
  fill(c, '#3a2716', 40, 108, 208, 362, 6);
  fill(c, '#2a1c0f', 52, 120, 184, 338);
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let shelf = 0; shelf < 4; shelf++) {
    const yBase = 196 + shelf * 82;
    let x = 60;
    while (x < 218) {
      const w = 13 + rand() * 12, h = 52 + rand() * 18;
      // Exactly one red book in the whole case — the keypad clue.
      const isRed = shelf === 1 && x > 120 && x < 140;
      fill(c, isRed ? '#c22e2e' : BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)], x, yBase - h, w, h, 2);
      fill(c, 'rgba(255,235,190,0.55)', x + 3, yBase - h + 8, w - 6, 3);
      x += w + 3;
    }
    fill(c, '#4a3018', 52, yBase, 184, 9);
  }
  text(c, 'ONE RED BOOK', 144, 486, 13, '#e8b4b4', 'center', 'bold');
}

function drawClock(c, now) {
  fill(c, '#4a2f16', 302, 100, 112, 222, 10);
  fill(c, '#5d3b1c', 312, 110, 92, 202, 8);
  c.fillStyle = '#f3e5c3'; c.beginPath(); c.arc(358, 162, 42, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.fillStyle = '#333';
    c.beginPath(); c.arc(358 + Math.sin(a) * 34, 162 - Math.cos(a) * 34, i % 3 ? 2 : 3.5, 0, Math.PI * 2); c.fill();
  }
  // Stopped at 7:38 — the first three keypad digits, in plain sight.
  const hourA = ((7 + 38 / 60) / 12) * Math.PI * 2;
  const minA = (38 / 60) * Math.PI * 2;
  c.strokeStyle = '#222'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(358, 162); c.lineTo(358 + Math.sin(hourA) * 24, 162 - Math.cos(hourA) * 24); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(358, 162); c.lineTo(358 + Math.sin(minA) * 35, 162 - Math.cos(minA) * 35); c.stroke();
  // Pendulum, frozen mid-swing behind glass.
  fill(c, 'rgba(180,210,255,0.10)', 330, 216, 56, 88, 6);
  c.strokeStyle = '#c9a44a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(358, 220); c.lineTo(344, 282); c.stroke();
  c.fillStyle = '#e6c25a'; c.beginPath(); c.arc(342, 288, 13, 0, Math.PI * 2); c.fill();
  text(c, '7:38', 358, 336, 16, '#ffd678', 'center', 'bold');
}

function drawPainting(c) {
  fill(c, '#8a6d2f', 452, 96, 218, 180, 4);
  const sky = c.createLinearGradient(0, 106, 0, 266);
  sky.addColorStop(0, '#101a3a'); sky.addColorStop(0.75, '#3a2c50'); sky.addColorStop(1, '#7a4a3a');
  fill(c, sky, 462, 106, 198, 160);
  // Moon, star, sun — left to right: the safe combination.
  c.fillStyle = '#f5eeda'; c.beginPath(); c.arc(505, 150, 21, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#16224a'; c.beginPath(); c.arc(517, 143, 18, 0, Math.PI * 2); c.fill();
  drawStar(c, 562, 148, 20, '#ffe9a3');
  c.fillStyle = '#ffb347'; c.beginPath(); c.arc(618, 150, 19, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#ffcf7a'; c.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    c.beginPath();
    c.moveTo(618 + Math.cos(a) * 24, 150 + Math.sin(a) * 24);
    c.lineTo(618 + Math.cos(a) * 32, 150 + Math.sin(a) * 32);
    c.stroke();
  }
  c.fillStyle = '#141c30';
  c.beginPath(); c.moveTo(462, 266); c.lineTo(530, 216); c.lineTo(585, 248); c.lineTo(630, 222); c.lineTo(660, 266); c.closePath(); c.fill();
  text(c, 'MOON · STAR · SUN', 561, 290, 14, '#cfd8ff', 'center', 'bold');
}

export function drawStar(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}

function drawSafe(c, state) {
  fill(c, '#39424f', 698, 146, 172, 194, 10);
  fill(c, state.safeOpen ? '#141a20' : '#2b333f', 710, 158, 148, 170, 8);
  c.strokeStyle = '#59657a'; c.lineWidth = 3; rr(c, 710, 158, 148, 170, 8); c.stroke();
  if (state.safeOpen) {
    text(c, 'SAFE OPEN', 784, 196, 17, '#8fe3a8', 'center', 'bold');
    if (!state.inventory.includes('ironWheel') && !state.wheelFitted) text(c, '☸', 784, 262, 64, '#c8d2e0', 'center');
    else text(c, 'empty', 784, 262, 18, '#7d8aa0', 'center');
  } else {
    for (let i = 0; i < 3; i++) {
      const x = 742 + i * 42;
      c.fillStyle = '#1b212c'; c.beginPath(); c.arc(x, 226, 19, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#c9a44a'; c.lineWidth = 3; c.stroke();
      text(c, '?', x, 227, 20, '#ffd678', 'center', 'bold');
    }
    text(c, 'WALL SAFE', 784, 182, 16, '#cfd8ff', 'center', 'bold');
    text(c, 'click: 3 symbol dials', 784, 286, 15, '#93a3bd', 'center');
  }
}

function drawVent(c, state) {
  fill(c, '#232a38', 264, 394, 96, 80, 6);
  if (state.ventOpen) {
    fill(c, '#05070c', 272, 402, 80, 64);
    if (!state.inventory.includes('silverKey') && !state.locksOpen[0]) text(c, '🔑', 312, 436, 30, '#fff', 'center');
    text(c, 'VENT OPEN', 312, 486, 12, '#8fe3a8', 'center', 'bold');
  } else {
    c.strokeStyle = '#4d5a70'; c.lineWidth = 5;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(276, 410 + i * 13); c.lineTo(348, 410 + i * 13); c.stroke(); }
    for (const [x, y] of [[274, 404], [350, 404], [274, 464], [350, 464]]) {
      c.fillStyle = '#aeb9cc'; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    }
  }
}

function drawDesk(c, state, now) {
  // Lamp glow first, so the desk sits in warm light.
  const glow = c.createRadialGradient(660, 330, 10, 660, 330, 230);
  glow.addColorStop(0, 'rgba(255,190,90,0.34)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  fill(c, glow, 420, 110, 480, 440);
  fill(c, '#5d3b1c', 380, 428, 340, 18, 4); // desktop
  fill(c, '#4a2f16', 392, 446, 316, 96);
  // Drawer front.
  fill(c, state.drawerOpen ? '#241708' : '#64401f', 466, 434, 198, 66, 5);
  c.strokeStyle = '#c9a44a'; c.lineWidth = 2; rr(c, 466, 434, 198, 66, 5); c.stroke();
  if (state.drawerOpen) {
    text(c, state.inventory.includes('screwdriver') ? 'drawer empty' : '🪛  ✉', 565, 468, 26, '#ffd678', 'center');
  } else {
    c.fillStyle = '#e6c25a'; c.beginPath(); c.arc(565, 467, 9, 0, Math.PI * 2); c.fill();
    fill(c, '#333', 562, 464, 6, 12);
    text(c, 'LOCKED DRAWER', 565, 520, 13, '#e8c98a', 'center', 'bold');
  }
  fill(c, '#3a2716', 396, 542, 18, 46); fill(c, '#3a2716', 686, 542, 18, 46);
  // Papers, gears and the lamp on top.
  fill(c, '#e9dfc8', 420, 404, 74, 26, 2);
  c.strokeStyle = '#8a7a55'; c.lineWidth = 1;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(428, 412 + i * 6); c.lineTo(486, 412 + i * 6); c.stroke(); }
  for (const [x, y, r] of [[530, 416, 15], [560, 420, 10]]) {
    c.strokeStyle = '#c9a44a'; c.lineWidth = 5;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  }
  c.strokeStyle = '#222'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(660, 428); c.lineTo(660, 356); c.stroke();
  c.fillStyle = '#1f6e52';
  c.beginPath(); c.moveTo(626, 360); c.lineTo(694, 360); c.lineTo(678, 322); c.lineTo(642, 322); c.closePath(); c.fill();
  const flicker = 0.9 + Math.sin(now / 90) * 0.04;
  c.fillStyle = `rgba(255,214,120,${flicker})`;
  c.beginPath(); c.ellipse(660, 364, 30, 8, 0, 0, Math.PI * 2); c.fill();
}

function drawRug(c, state) {
  c.fillStyle = '#6e2434';
  c.beginPath();
  c.moveTo(420, 552); c.lineTo(800, 552); c.lineTo(846, 628); c.lineTo(376, 628); c.closePath(); c.fill();
  c.strokeStyle = '#c9a44a'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = 'rgba(255,214,120,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(452, 566); c.lineTo(772, 566); c.lineTo(804, 616); c.lineTo(420, 616); c.closePath(); c.stroke();
  if (state.rugLifted) {
    c.fillStyle = '#8a3044';
    c.beginPath(); c.moveTo(376, 628); c.lineTo(470, 628); c.lineTo(452, 566); c.lineTo(420, 552); c.closePath(); c.fill();
    text(c, state.inventory.includes('brassKey') ? 'rug searched' : '🗝 brass key!', 610, 592, 22, '#ffd678', 'center', 'bold');
  } else {
    text(c, 'the rug’s corner curls…', 610, 592, 18, 'rgba(255,230,190,0.85)', 'center');
  }
}

function drawPlant(c) {
  c.fillStyle = '#8a4a2b';
  c.beginPath(); c.moveTo(896, 512); c.lineTo(952, 512); c.lineTo(942, 566); c.lineTo(906, 566); c.closePath(); c.fill();
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 5; c.lineCap = 'round';
  for (const [dx, dy] of [[-34, -72], [-12, -92], [14, -88], [36, -64], [0, -104]]) {
    c.beginPath(); c.moveTo(924, 514); c.quadraticCurveTo(924 + dx * 0.4, 514 + dy * 0.6, 924 + dx, 514 + dy); c.stroke();
    c.fillStyle = '#35a065';
    c.beginPath(); c.ellipse(924 + dx, 514 + dy, 15, 8, dx / 40, 0, Math.PI * 2); c.fill();
  }
}

function drawDoor(c, state, now) {
  const open = state.won;
  fill(c, '#241708', 980, 84, 240, 488, 8);
  if (open) {
    const dawn = c.createLinearGradient(0, 92, 0, 564);
    dawn.addColorStop(0, '#ffd9a0'); dawn.addColorStop(0.6, '#ff9e7a'); dawn.addColorStop(1, '#5c4a7a');
    fill(c, dawn, 992, 92, 216, 472);
    c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(1100, 300, 44, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3a2c50';
    c.beginPath(); c.moveTo(992, 564); c.lineTo(992, 470); c.lineTo(1060, 430); c.lineTo(1130, 472); c.lineTo(1208, 440); c.lineTo(1208, 564); c.closePath(); c.fill();
    text(c, 'OUT!', 1100, 170, 44, '#fff', 'center', 'bold');
    return;
  }
  const wood = c.createLinearGradient(992, 0, 1208, 0);
  wood.addColorStop(0, '#5d3b1c'); wood.addColorStop(0.5, '#6e4722'); wood.addColorStop(1, '#4a2f16');
  fill(c, wood, 992, 92, 216, 472);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 3;
  for (const x of [1046, 1100, 1154]) { c.beginPath(); c.moveTo(x, 92); c.lineTo(x, 564); c.stroke(); }
  c.strokeRect(1010, 112, 180, 120); c.strokeRect(1010, 520 - 160, 180, 0.1);
  text(c, 'THREE LOCKS', 1100, 122, 19, '#ffd678', 'center', 'bold');

  // Lock 1: brass padlock on a hasp.
  fill(c, '#39424f', 1018, 246, 52, 18);
  c.strokeStyle = state.locksOpen[0] ? '#8fe3a8' : '#c8d2e0'; c.lineWidth = 8;
  c.beginPath(); c.arc(1044, 282, 20, Math.PI, state.locksOpen[0] ? Math.PI * 1.75 : Math.PI * 2); c.stroke();
  fill(c, state.locksOpen[0] ? '#7a9a5a' : '#c9a44a', 1014, 282, 60, 52, 8);
  c.fillStyle = '#222'; c.beginPath(); c.arc(1044, 304, 7, 0, Math.PI * 2); c.fill();
  fill(c, '#222', 1041, 304, 6, 14);
  lockTag(c, 1044, 352, LOCK_NAMES[0], state.locksOpen[0]);

  // Lock 2: keypad.
  fill(c, '#1b212c', 1108, 242, 72, 104, 8);
  c.strokeStyle = state.locksOpen[1] ? '#8fe3a8' : '#59657a'; c.lineWidth = 3; rr(c, 1108, 242, 72, 104, 8); c.stroke();
  fill(c, state.locksOpen[1] ? '#173d24' : '#0d2b33', 1118, 252, 52, 24, 4);
  text(c, state.locksOpen[1] ? 'OPEN' : (state.keypadEntry.padEnd(4, '·')), 1144, 265, 16, state.locksOpen[1] ? '#8fe3a8' : '#7ee8fa', 'center', 'bold');
  c.fillStyle = '#c8d2e0';
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    c.beginPath(); c.arc(1128 + col * 16, 292 + r * 17, 5, 0, Math.PI * 2); c.fill();
  }
  lockTag(c, 1144, 362, LOCK_NAMES[1], state.locksOpen[1]);

  // Lock 3: chain + wheel hub.
  c.strokeStyle = '#59657a'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(992, 452); c.lineTo(1208, 452); c.stroke();
  c.strokeStyle = '#8a97ad'; c.lineWidth = 3; c.setLineDash([10, 8]);
  c.beginPath(); c.moveTo(992, 452); c.lineTo(1208, 452); c.stroke(); c.setLineDash([]);
  const cx = 1087, cy = 452;
  if (state.wheelFitted) {
    const rot = state.wheelTurns * (Math.PI / 2) + (state.shake ? Math.sin(now / 30) * 0.05 : 0);
    c.strokeStyle = state.locksOpen[2] ? '#8fe3a8' : '#c8d2e0'; c.lineWidth = 9;
    c.beginPath(); c.arc(cx, cy, 46, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      const a = rot + (i * Math.PI) / 2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46); c.stroke();
    }
    c.fillStyle = '#39424f'; c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fill();
    text(c, `${state.wheelTurns}/3 turns`, cx, cy + 72, 15, '#cfd8ff', 'center', 'bold');
  } else {
    c.fillStyle = '#39424f'; c.beginPath(); c.arc(cx, cy, 22, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c9a44a'; c.lineWidth = 3; c.stroke();
    text(c, 'hub', cx, cy, 14, '#ffd678', 'center', 'bold');
    text(c, 'wheel missing', cx, cy + 44, 15, '#e8b4b4', 'center');
  }
  lockTag(c, 1150, 540, LOCK_NAMES[2], state.locksOpen[2]);
}

function lockTag(c, x, y, label, open) {
  c.font = 'bold 13.5px Georgia, serif';
  const w = c.measureText(`${open ? '✓' : '🔒'} ${label}`).width + 26;
  fill(c, open ? 'rgba(23,61,36,0.95)' : 'rgba(10,12,22,0.88)', x - w / 2, y - 13, w, 26, 13);
  text(c, `${open ? '✓' : '🔒'} ${label}`, x, y + 1, 13.5, open ? '#8fe3a8' : '#ffd678', 'center', 'bold');
}

function drawHud(c, state) {
  fill(c, '#0b0e16', 0, 0, 1280, 56);
  text(c, '🕰  THE CLOCKMAKER’S VAULT', 18, 29, 21, '#ffd678', 'left', 'bold');
  const open = state.locksOpen.filter(Boolean).length;
  text(c, `Locks ${open}/3`, 560, 29, 19, open === 3 ? '#8fe3a8' : '#cfd8ff', 'center', 'bold');
  text(c, `⏱ ${formatTime(state.elapsed)}`, 700, 29, 19, '#cfd8ff', 'center');
  text(c, `Moves ${state.moves}`, 820, 29, 17, '#93a3bd', 'center');
  // Hint + help buttons (hit-tested in main.js).
  fill(c, '#232b42', 1052, 10, 104, 36, 9);
  text(c, '💡 Hint (H)', 1104, 29, 16, '#ffd678', 'center', 'bold');
  fill(c, '#232b42', 1166, 10, 96, 36, 9);
  text(c, '? Help', 1214, 29, 16, '#cfd8ff', 'center', 'bold');
  // Objective ribbon.
  fill(c, 'rgba(10,12,22,0.82)', 300, 60, 680, 30, 15);
  text(c, `🎯 ${objectiveFor(state)}`, 640, 76, 16.5, '#ffe9b8', 'center');
}

function drawInventory(c, state) {
  fill(c, '#0b0e16', 0, 640, 1280, 80);
  text(c, 'INVENTORY', 18, 664, 14, '#93a3bd', 'left', 'bold');
  text(c, state.message, 18, 694, 17.5, '#f3e5c3');
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 800 + i * 76, y = 650;
    const id = state.inventory[i];
    fill(c, state.selected === id && id ? '#3d3418' : '#171d2e', x, y, 66, 60, 10);
    c.strokeStyle = state.selected === id && id ? '#ffd678' : '#39424f';
    c.lineWidth = state.selected === id && id ? 3 : 2;
    rr(c, x, y, 66, 60, 10); c.stroke();
    if (id) {
      text(c, ITEMS[id].glyph, x + 33, y + 24, 26, '#fff', 'center');
      text(c, ITEMS[id].name.split(' ')[0], x + 33, y + 49, 11.5, '#cfd8ff', 'center', 'bold');
    } else {
      text(c, '·', x + 33, y + 30, 22, '#39424f', 'center');
    }
  }
}

function drawEscape(c, state, now) {
  fill(c, 'rgba(8,8,18,0.45)', 0, 56, 1280, 584);
  fill(c, 'rgba(12,14,26,0.94)', 340, 170, 600, 300, 18);
  c.strokeStyle = '#ffd678'; c.lineWidth = 3; rr(c, 340, 170, 600, 300, 18); c.stroke();
  text(c, '🌅  YOU ESCAPED!', 640, 228, 42, '#ffd678', 'center', 'bold');
  text(c, 'Padlock, keypad and chain-wheel — all three,', 640, 282, 20, '#f3e5c3', 'center');
  text(c, 'and every clue was hiding in plain sight.', 640, 310, 20, '#f3e5c3', 'center');
  const score = Math.max(100, 3000 - Math.floor(state.elapsed) * 3 - state.hintsUsed * 150 - state.moves * 5);
  text(c, `Time ${formatTime(state.elapsed)}   ·   Moves ${state.moves}   ·   Hints ${state.hintsUsed}`, 640, 356, 19, '#cfd8ff', 'center');
  text(c, `Score ${score}`, 640, 396, 30, '#8fe3a8', 'center', 'bold');
  text(c, 'Click anywhere to play again', 640, 438, 16, '#93a3bd', 'center');
}
