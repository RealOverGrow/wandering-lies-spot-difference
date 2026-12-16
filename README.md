# wandering-lies-spot-difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/RealOverGrow/wandering-lies-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/RealOverGrow/wandering-lies-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

## Every wrong click moves a difference — 12 places, 24 props, 6 lies, 2,073,600 seeded puzzles

A spot-the-difference game with one rule: **guess wrong, and one unfound difference
wanders onto a different prop.** Careful looking beats frantic clicking, because
every miss rearranges the puzzle you were memorising.

Each round paints one of 12 places (harbour, night market, greenhouse, bakery,
platform, library, beach, clock workshop, orchard, observatory, snow village,
desert camp) twice on canvas — 20 code-drawn props from 24 kinds (lanterns, keys,
teapots, anchors…) — and hides 7 lies in the right-hand picture. A lie can
**vanish, change colour, resize, flip, gain or lose its sash, or slide sideways**
(6 lie kinds). The generator is seeded: 12 places × 24 prop kinds × 6 lie kinds ×
1,200 seeds = **2,073,600 seeded puzzles**, asserted in code, and any puzzle is
shareable as `?place=3&seed=42`.

## How to play

The game auto-starts into a round — no title screen. Click either picture where
you think a difference hides (or move the brass reticle with arrow keys, Tab to
switch picture, Enter to mark). Found lies are ringed and ticked in the pips.
A wrong click costs 40 points and your streak — and moves one unfound lie.
Three hints per round (−75 each) circle a hiding lie. You have 2:30 per place;
finishing banks a time bonus and unlocks the next of the 12 places. Progress,
best score and sound preference persist in `localStorage`. Sound is synthesized
with WebAudio; there are no external assets, fonts or network calls.

## Run it

```sh
# play in a browser (any static server, or open the file directly)
python3 -m http.server 8000 --directory game
# then visit http://localhost:8000/?place=1&seed=42

# produce the make.fun hand-in (game/ + screenshots/ + dossier.json)
MAKEFUN_OUTPUT_DIR=/tmp/wandering-out node main.ts
```

## Files

- `game/index.html`, `game/style.css`, `game/game.js` — the whole game, self-contained.
- `screenshots/` — 4 renders of mid-gameplay in different places.
- `main.ts` — gate assertions + dossier hand-in (Node 22, standard library only).
- `vendor/makefun-game.ts` — make.fun's kit library, used to build the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
