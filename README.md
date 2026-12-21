[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/oy-builds/escape-room-20261222/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/oy-builds/escape-room-20261222/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

# The Clockmaker's Vault

A complete one-room escape game that plays offline in a desktop browser.
You are locked in a clockmaker's workshop at midnight. One room, one frame,
three locks on the door — a brass padlock, a four-digit keypad, and a
chain-wheel — and every clue is hidden in plain sight: a stopped clock,
coloured book spines, and a painting of moon, star and sun.

## How to play

- Click objects to inspect, open and collect. Hovering names each hotspot.
- Found items land in the inventory bar at the bottom; click a selected
  item, then the thing it fits — or just click the lock and the game uses
  the right item for you.
- Type the keypad code with mouse or number keys. Click the safe dials to
  cycle their symbols.
- `H` asks for a hint (hints cost time on your final score), `Esc` closes
  a close-up, `R` restarts the room.
- Open all three locks, then click the door to walk out.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server. No network
requests, no build step, no dependencies: hand-drawn canvas art and
WebAudio sounds generated in code.

Hand in / verify the dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page and its styles
- `game/src/state.js` — items, locks, objectives and the room state
- `game/src/render-room.js` — the one-frame room, drawn every frame
- `game/src/render-panels.js` — keypad, safe-dial and clue close-ups
- `game/src/audio.js` — generated clicks, clunks and chimes
- `game/src/main.js` — input, puzzle logic, timer and win condition
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored make.fun library
- `screenshots/` — three real renders: the room, the keypad, the escape

MIT licensed; see `LICENSE`.
