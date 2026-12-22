# The Keeper's Last Watch

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/dy0430/keepers-last-watch/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/dy0430/keepers-last-watch/reward.svg)

Entered in the make.fun bounty [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

A complete, original escape-room game in a single room: a lighthouse keeper's
watch room at night, three locks between you and the dawn.

![The watch room](screenshots/01-room.png)

## Play

Open `game/index.html` in any desktop browser. It is one self-contained file —
no network requests, no external assets, works fully offline.

- **Mouse / touch:** click objects in the room to examine them up close.
- **Inventory:** found items appear in the bar under the room. Select an item,
  then click where to use it (the door close-up also offers the same actions
  as buttons).
- **Keyboard:** number keys + Enter work on the keypad; Esc closes a close-up;
  Tab + Enter reaches every hotspot.
- **Hint** button gives a nudge matched to your current lock; **Reset** restarts.
  A timer, action counter and hint counter are scored on the win screen.

## The room

One frame holds everything the brief asks for: the room itself (arched window
onto the sea, a neighbouring light sweeping the water), **three locks** — a
keypad desk drawer, a three-sign dial safe, and the riveted iron door with its
gear mechanism — a **clue hidden in plain sight** (the circled tide time on
the wall), a **keypad** and **sign dials**, and an **inventory** of what you
have found. Wrong attempts buzz and explain themselves; nothing can soft-lock.

## Solution (spoilers)

1. **Keypad drawer.** The tide chart circles HIGH WATER **04:17** (the stopped
   clock agrees). Enter `0417` on the desk keypad → **brass key** + a note
   naming the safe's signs.
2. **Sign-dial safe.** The star chart's verse gives the order: **star, moon,
   wave**. Set the three dials and try the handle → **iron gear**.
3. **Iron door.** Fit the gear into the door mechanism, turn the brass key,
   then pull the red lever. Dawn, gulls, breakfast.

## Files

```
main.ts                  bundle checker — `node main.ts` (Node 22.18+, no deps)
game/index.html          the whole game (inline SVG scene, CSS, JS, WebAudio)
screenshots/             real renders of the game
  01-room.png            opening room, all three locks shut
  02-tide-chart.png      close-up of the clue in plain sight
  03-keypad.png          the desk keypad mid-entry
  04-escape.png          dawn — win screen with time/actions/hints
README.md                this file
LICENSE                  MIT
```

`node main.ts` verifies the bundle (required files, zero network references,
puzzle chain present) and prints a manifest.

## Licence

MIT — see `LICENSE`. Copyright (c) 2026 dy0430.
All art is hand-drawn inline SVG; all names, text and puzzles are original.
