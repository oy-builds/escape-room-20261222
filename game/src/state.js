// Room state for The Clockmaker's Vault: items, locks, clues and objectives.
// The whole game is one room in a single frame; this module is its memory.

export const KEYPAD_CODE = '7381'; // stopped clock 7:38 + one red book
export const SAFE_SYMBOLS = ['moon', 'star', 'sun']; // the painting's order
export const DIAL_FACES = ['sun', 'moon', 'star', 'key'];

export const ITEMS = {
  brassKey: { name: 'Brass key', glyph: '🗝', blurb: 'Warm from under the rug. Fits something small.' },
  screwdriver: { name: 'Screwdriver', glyph: '🪛', blurb: 'Flat head. The vent screws look loose.' },
  silverKey: { name: 'Silver key', glyph: '🔑', blurb: 'Hidden in the vent. Padlock-sized.' },
  ironWheel: { name: 'Iron wheel', glyph: '☸', blurb: 'Heavy. It belongs on the door hub.' },
  note: { name: 'Torn note', glyph: '✉', blurb: '"Time first, then count the red." — M.' },
};

export const LOCK_NAMES = ['1 · Brass padlock', '2 · Keypad', '3 · Chain-wheel'];

export function createState(shot = '') {
  const state = {
    startedAt: performance.now(),
    elapsed: 0,
    moves: 0,
    hintsUsed: 0,
    inventory: [],
    selected: null,
    locksOpen: [false, false, false],
    rugLifted: false,
    drawerOpen: false,
    ventOpen: false,
    safeOpen: false,
    wheelFitted: false,
    wheelTurns: 0,
    keypadEntry: '',
    dials: [0, 2, 3], // sun / star / key — deliberately wrong
    panel: null, // 'keypad' | 'safe' | 'clock' | 'painting' | 'books' | 'note' | 'help'
    message: 'Locked in the clockmaker’s workshop. Three locks on the door — search the room.',
    messageAt: 0,
    hover: null,
    won: false,
    shake: 0,
    flash: 0,
  };
  if (shot === 'keypad') {
    state.inventory = ['brassKey', 'screwdriver', 'silverKey', 'note'];
    state.rugLifted = state.drawerOpen = state.ventOpen = true;
    state.locksOpen[0] = true;
    state.keypadEntry = '738';
    state.panel = 'keypad';
    state.message = 'The clock stopped at 7:38. One red book…';
    state.elapsed = 214;
  }
  if (shot === 'win') {
    state.inventory = ['brassKey', 'screwdriver', 'silverKey', 'note', 'ironWheel'];
    state.rugLifted = state.drawerOpen = state.ventOpen = state.safeOpen = true;
    state.wheelFitted = true;
    state.wheelTurns = 3;
    state.locksOpen = [true, true, true];
    state.won = true;
    state.elapsed = 342;
    state.moves = 27;
    state.message = 'Dawn over the rooftops. You are out.';
  }
  if (shot === 'cover') {
    state.inventory = ['brassKey', 'note'];
    state.rugLifted = true;
    state.elapsed = 96;
    state.message = 'A brass key under the rug. The painting watches: moon, star, sun.';
  }
  return state;
}

export function objectiveFor(state) {
  if (state.won) return 'Escaped — click anywhere to play again';
  const open = state.locksOpen.filter(Boolean).length;
  if (open === 3) return 'All three locks open — click the door!';
  if (!state.rugLifted) return 'Search the room: rug, desk, shelves, painting…';
  if (!state.drawerOpen) return 'The brass key must fit the desk drawer';
  if (!state.ventOpen) return 'A screwdriver, and somewhere with screws…';
  if (!state.locksOpen[0]) return 'Silver key → brass padlock (lock 1)';
  if (!state.locksOpen[1]) return 'Keypad (lock 2): the note says time first, then count the red';
  if (!state.safeOpen) return 'Safe dials: the painting shows the order in plain sight';
  if (!state.wheelFitted) return 'Fit the iron wheel on the door hub (lock 3)';
  return 'Turn the chain-wheel three times';
}

export function hintFor(state) {
  if (!state.rugLifted) return 'Hint: the rug’s corner curls up. Click it.';
  if (!state.drawerOpen) return 'Hint: brass key, desk drawer, click.';
  if (!state.ventOpen) return 'Hint: screwdriver on the wall vent, low on the left.';
  if (!state.locksOpen[0]) return 'Hint: the silver key opens the padlock.';
  if (!state.locksOpen[1]) return 'Hint: clock 7:38, then one red book → 7 3 8 1.';
  if (!state.safeOpen) return 'Hint: painting order — moon, star, sun. Click each dial.';
  if (!state.wheelFitted) return 'Hint: iron wheel onto the round hub on the door.';
  if (!state.locksOpen[2]) return 'Hint: click the fitted wheel three times.';
  return 'Hint: the door. Click it. Freedom.';
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
