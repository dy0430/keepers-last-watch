[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/dy0430/keepers-last-watch/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/dy0430/keepers-last-watch/reward.svg)

Entered in the make.fun bounty [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

# The Clockmaker's Last Minute

A single-room escape-room game built entirely offline with HTML/CSS/JS.

## How to Play

1. **Examine the room** — Click (or focus via keyboard) the hotspot buttons on the poster, clock, drawer, safe, door, and lever to reveal clues.
2. **Solve the three puzzle chains** in order:
   - **Poster / Clock**: The stopped clock reads 3:25 — this is the 4-digit keypad code.
   - **Keypad**: Enter `0325` to open the drawer and find the Brass Key.
   - **Safe**: Click the safe to open the dial panel. Each dial cycles through symbols ☀ (sun) → ☾ (moon) → ★ (star) → ⚙ (gear). A note says the combination is "sun, star, moon". Set dial 1 to sun, dial 2 to star, dial 3 to moon, then press Check to open the safe and find the Iron Gear.
   - **Door**: Install the Iron Gear in the door gear slot (select it from inventory). Then select the Brass Key from inventory and click the door to unlock it. Pull the red lever to escape.
3. **Inventory**: Click items to toggle `.selected`. Selected items are ready to use. You can carry Key, Note, and Oil.
4. **Hint button**: Gives progressive hints based on game state (up to 5 hints). Each hint costs one from your hint budget.
5. **Reset button**: Reloads the game.
6. **Timer**: Counts up from 10:00 in mm:ss format. Stops when you win.

## Puzzle Solution (Spoiler)

The full solution chain:

1. Read the poster: *"THE LAST TRAIN LEAVES 3:25"* → keypad code is **0325**.
2. Enter `0325` in the keypad → drawer opens, you get the **Brass Key**.
3. Click the safe → note appears: *"The order is sun, star, moon"*.
4. Open the dial panel. Cycle each dial to the correct symbol:
   - Dial 1: ☀ (sun)
   - Dial 2: ★ (star)
   - Dial 3: ☾ (moon)
   Press **Check**. The safe opens, you get the **Iron Gear**.
5. Open your inventory and click the **Brass Key** to select it. Click the door — the gear is installed and the door unlocks.
6. Click the **red lever** — the door opens and you escape!

## File Layout

```
makefun-rebuild/
├─ game/
│  ├─ index.html   — game screen with all DOM, SVG clock, UI elements
│  ├─ style.css    — brass/wood palette, animations, responsive design
│  └─ game.js      — full puzzle logic, timer, inventory, WebAudio beeps
├─ vendor/
│  └─ makefun-game.ts  — provided library (do not modify)
├─ main.ts         — this script: copies game/ and screenshots/, builds dossier
├─ screenshots/    — optional screenshots (recursively copied to output/screenshots)
├─ README.md       — this file
└─ LICENSE         — MIT license
```

## How to Run

**Play the game directly**:
1. Open `game/index.html` in any modern web browser (works offline, no network needed).
2. Use keyboard mouse to click hotspots and solve puzzles.

**Run the build dossier script**:
```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```
This will:
- Create `/output` (or the directory you set via `MAKEFUN_OUTPUT_DIR`)
- Copy `game/` → `/output/game`
- Copy `screenshots/` → `/output/screenshots` (recursive, skipping hidden files)
- Run `buildDossier(outputDir, caps)` from `./vendor/makefun-game.ts` with the specified caps
- Write `/output/dossier.json`
- Log a short summary line like: `Dossier built: /output/dossier.json (hash: abcd1234)`

If an error occurs, the script prints the message and sets `process.exitCode = 1`.