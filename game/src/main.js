// Input and puzzle logic for The Clockmaker's Vault.
// Chain: rug → brass key → drawer → screwdriver + note → vent → silver key
// → padlock (1); clock 7:38 + one red book → keypad 7381 (2); painting
// moon/star/sun → safe dials → iron wheel → chain-wheel ×3 (3) → door.

import { DIAL_FACES, ITEMS, KEYPAD_CODE, SAFE_SYMBOLS, createState, hintFor } from './state.js';
import { HOTSPOTS, drawScene } from './render-room.js';
import { DIAL_POSITIONS, KEYPAD_KEYS, PANEL, drawPanel } from './render-panels.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const shot = new URLSearchParams(location.search).get('shot') ?? '';
let state = createState(shot);

function say(message) {
  state.message = message;
  status.textContent = message;
}
function give(item) {
  if (!state.inventory.includes(item)) {
    state.inventory.push(item);
    sfx.pickup();
    say(`Picked up: ${ITEMS[item].name}. ${ITEMS[item].blurb}`);
  }
}
function has(item) { return state.inventory.includes(item); }

function frame(now) {
  if (!state.won && !shot) state.elapsed = (now - state.startedAt) / 1000;
  ctx.save();
  if (state.shake > now) ctx.translate(Math.sin(now / 18) * 4, 0);
  drawScene(ctx, state, now);
  drawPanel(ctx, state);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  const hot = HOTSPOTS.find((h) => inside(p, h));
  state.hover = hot ? hot.id : null;
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toGame(event);
  if (state.won) { state = createState(''); say(state.message); return; }
  if (inside(p, { x: 1052, y: 10, w: 104, h: 36 })) return useHint();
  if (inside(p, { x: 1166, y: 10, w: 96, h: 36 })) { state.panel = 'help'; sfx.click(); return; }
  // Inventory slots select / inspect items.
  for (let i = 0; i < state.inventory.length; i++) {
    if (inside(p, { x: 800 + i * 76, y: 650, w: 66, h: 60 })) {
      const id = state.inventory[i];
      state.selected = state.selected === id ? null : id;
      if (id === 'note') state.panel = 'note';
      say(`${ITEMS[id].name}: ${ITEMS[id].blurb}`);
      sfx.click();
      return;
    }
  }
  if (state.panel) return panelClick(p);
  const hot = HOTSPOTS.find((h) => inside(p, h));
  if (hot) interact(hot.id);
});

function useHint() {
  state.hintsUsed++;
  say(hintFor(state));
  sfx.click();
}

function interact(id) {
  state.moves++;
  switch (id) {
    case 'rug':
      if (!state.rugLifted) { state.rugLifted = true; sfx.creak(); give('brassKey'); }
      else say('Nothing else under the rug but dust and a coin from 1897.');
      break;
    case 'drawer':
    case 'desk':
      if (!state.drawerOpen) {
        if (has('brassKey')) {
          state.drawerOpen = true; sfx.unlock();
          give('screwdriver');
          state.inventory.push('note');
          say('Drawer open: a screwdriver and a torn note — “Time first, then count the red.”');
        } else { sfx.denied(); say('Locked drawer. A small brass keyhole.'); }
      } else if (!has('screwdriver')) give('screwdriver');
      else say('The drawer holds clock gears and the smell of machine oil.');
      break;
    case 'vent':
      if (!state.ventOpen) {
        if (has('screwdriver')) { state.ventOpen = true; sfx.unlock(); give('silverKey'); }
        else { sfx.denied(); say('Four screws hold the vent. You need a screwdriver.'); }
      } else if (!has('silverKey')) give('silverKey');
      else say('The vent is empty now. It still smells of secrets.');
      break;
    case 'padlock':
      if (state.locksOpen[0]) say('Lock 1 is open. Two to go.');
      else if (has('silverKey')) {
        state.locksOpen[0] = true; sfx.unlock();
        say('✓ Lock 1 open — the silver key turns with a satisfying clunk.');
      } else { sfx.denied(); state.shake = performance.now() + 250; say('A heavy brass padlock. It wants a silver key.'); }
      break;
    case 'keypad':
      state.panel = 'keypad'; sfx.click();
      break;
    case 'safe':
      if (state.safeOpen && !has('ironWheel') && !state.wheelFitted) give('ironWheel');
      else { state.panel = 'safe'; sfx.click(); }
      break;
    case 'wheel':
      if (state.locksOpen[2]) say('Lock 3 is open. The chain hangs slack.');
      else if (!state.wheelFitted) {
        if (has('ironWheel')) {
          state.wheelFitted = true; sfx.unlock();
          say('The iron wheel seats on the hub. Now turn it — three clicks of the chain.');
        } else { sfx.denied(); say('An empty hub where a wheel should be. The safe, perhaps?'); }
      } else {
        state.wheelTurns++;
        sfx.dial();
        if (state.wheelTurns >= 3) {
          state.locksOpen[2] = true; sfx.unlock();
          say('✓ Lock 3 open — the chain rattles down.');
        } else say(`The chain groans… ${state.wheelTurns} of 3 turns.`);
      }
      break;
    case 'door':
      if (state.locksOpen.every(Boolean)) {
        state.won = true; sfx.win();
        say('Dawn over the rooftops. You are out.');
      } else {
        const left = state.locksOpen.filter((o) => !o).length;
        sfx.denied(); state.shake = performance.now() + 250;
        say(`The door holds fast. ${left} lock${left > 1 ? 's' : ''} still closed.`);
      }
      break;
    case 'clock': state.panel = 'clock'; sfx.click(); break;
    case 'painting': state.panel = 'painting'; sfx.click(); break;
    case 'books': state.panel = 'books'; sfx.click(); break;
    case 'plant': say('The plant has seen things. It says nothing.'); sfx.click(); break;
    default: break;
  }
}

function panelClick(p) {
  const close = { x: PANEL.x + PANEL.w - 48, y: PANEL.y + 12, w: 36, h: 36 };
  if (inside(p, close) || !inside(p, PANEL)) { state.panel = null; sfx.click(); return; }
  if (state.panel === 'keypad') {
    const key = KEYPAD_KEYS.find((k) => inside(p, k));
    if (key) pressKey(key.label);
  }
  if (state.panel === 'safe' && !state.safeOpen) {
    DIAL_POSITIONS.forEach((d, i) => {
      if (Math.hypot(p.x - d.x, p.y - d.y) <= d.r + 6) {
        state.dials[i] = (state.dials[i] + 1) % DIAL_FACES.length;
        state.moves++;
        sfx.dial();
        const faces = state.dials.map((v) => DIAL_FACES[v]);
        if (faces.join() === SAFE_SYMBOLS.join()) {
          state.safeOpen = true;
          sfx.unlock();
          give('ironWheel');
          say('✓ Moon, star, sun — the safe opens. Inside: an iron wheel.');
        } else say(`Dials: ${faces.join(' · ')}. The painting knows…`);
      }
    });
  }
}

function pressKey(label) {
  if (state.locksOpen[1]) return;
  state.moves++;
  if (label === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.key(); return; }
  if (label === '⏎') return submitCode();
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += label;
    sfx.key();
    if (state.keypadEntry.length === 4) submitCode();
  }
}

function submitCode() {
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locksOpen[1] = true;
    state.panel = null;
    sfx.unlock();
    say('✓ Lock 2 open — 7:38 and one red book. 7381.');
  } else if (state.keypadEntry.length === 4) {
    sfx.denied();
    state.shake = performance.now() + 300;
    say(`✗ ${state.keypadEntry} — wrong. “Time first, then count the red.”`);
    state.keypadEntry = '';
  }
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') state.panel = null;
  else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'r' || event.key === 'R') { state = createState(''); say(state.message); }
  else if (state.panel === 'keypad' && /^[0-9]$/.test(event.key)) pressKey(event.key);
  else if (state.panel === 'keypad' && event.key === 'Backspace') pressKey('⌫');
  else if (state.panel === 'keypad' && event.key === 'Enter') pressKey('⏎');
});

// Deterministic screenshot states: ?shot=cover | keypad | win
if (shot) say(state.message);
